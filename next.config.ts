import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: { globalNotFound: true },
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    return [
      // EN lives at the root (same as the current site), so /en/* is folded back
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
      // old anchors / tools that are not part of the new sitemap
      { source: "/:lang(uk)?/utm-generator", destination: "/:lang?", permanent: false },
      { source: "/:lang(uk)?/google-ads-generator", destination: "/:lang?", permanent: false },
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
