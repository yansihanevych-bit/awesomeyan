import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: { globalNotFound: true },
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [
      { source: "/niche-radar", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/uk/niche-radar", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  async redirects() {
    return [
      // EN lives at the root (same as the current site), so /en/* is folded back
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
      // old anchors / renamed pages
      { source: "/:lang(uk)?/services/performance-advertising", destination: "/:lang?/services/google-ads", permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/en" },
        {
          source: "/:path((?!uk(?:/|$)|en(?:/|$)|api/|_next/|favicon|icon|apple-icon|robots\\.txt|sitemap\\.xml|og/|media/).*)",
          destination: "/en/:path",
        },
      ],
    };
  },
};

export default nextConfig;
