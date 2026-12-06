"use client";

import { useEffect, useRef } from "react";

const FRAG = `
precision mediump float;
uniform vec2 r; uniform float t; uniform vec2 m;
vec3 c1=vec3(0.239,0.353,0.996); // volt
vec3 c2=vec3(0.561,0.357,1.0);   // violet
vec3 c3=vec3(0.18,0.949,0.71);   // mint
vec3 c4=vec3(1.0,0.18,0.533);    // rose
float blob(vec2 p, vec2 c, float s){ return exp(-dot(p-c,p-c)/s); }
void main(){
  vec2 uv=gl_FragCoord.xy/r; vec2 p=uv; p.x*=r.x/r.y;
  float a=r.x/r.y;
  vec2 mm=vec2(m.x*a,m.y);
  float tt=t*0.12;
  // flowing warp
  p+=0.06*vec2(sin(p.y*3.0+tt*2.0),cos(p.x*2.5-tt*1.7));
  vec2 b1=vec2(a*0.72+0.18*sin(tt*1.1),0.62+0.12*cos(tt*1.3));
  vec2 b2=vec2(a*0.55+0.22*cos(tt*0.9),0.38+0.14*sin(tt*1.2));
  vec2 b3=vec2(a*0.9+0.12*sin(tt*1.7),0.3+0.16*cos(tt*0.8));
  vec2 b4=mix(vec2(a*0.8,0.8),mm,0.65);
  vec3 col=vec3(0.0);
  col+=c1*blob(p,b2,0.09);
  col+=c2*blob(p,b1,0.07);
  col+=c3*blob(p,b3,0.035)*0.85;
  col+=c4*blob(p,b4,0.025)*0.55;
  col+=c2*blob(p,mm,0.012)*0.6;
  // soft bands
  float bands=0.5+0.5*sin((p.x+p.y)*6.0+tt*3.0);
  col*=0.85+0.15*bands;
  col=col/(1.0+col);
  // grain
  float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+t)*43758.5453);
  col+=(n-0.5)*0.035;
  gl_FragColor=vec4(col,1.0);
}`;
const VERT = `attribute vec2 p; void main(){ gl_Position=vec4(p,0.0,1.0); }`;

/** Live mesh-gradient background that follows the cursor. Falls back to CSS gradients. */
export default function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, "r");
    const uT = gl.getUniformLocation(pr, "t");
    const uM = gl.getUniformLocation(pr, "m");
    cv.style.opacity = "1";

    const scale = window.innerWidth < 768 ? 0.35 : 0.5; // render at reduced res — it's a blur anyway
    const resize = () => {
      cv.width = Math.max(2, Math.floor(cv.clientWidth * scale));
      cv.height = Math.max(2, Math.floor(cv.clientHeight * scale));
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(uR, cv.width, cv.height);
    };
    resize();
    window.addEventListener("resize", resize);

    let mx = 0.75,
      my = 0.6,
      tx = mx,
      ty = my;
    const onMove = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      tx = (e.clientX - b.left) / b.width;
      ty = 1 - (e.clientY - b.top) / b.height;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);
    let raf = 0;
    const start = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      mx += (tx - mx) * 0.04;
      my += (ty - my) * 0.04;
      gl.uniform1f(uT, reduced ? 8 : (now - start) / 1000);
      gl.uniform2f(uM, mx, my);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (reduced) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <div className="hero__bg" aria-hidden="true">
      <div className="hero__fallback" />
      <canvas ref={ref} style={{ position: "absolute", inset: 0, opacity: 0, transition: "opacity 1.2s" }} />
    </div>
  );
}
