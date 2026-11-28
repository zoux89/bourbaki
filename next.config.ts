import type { NextConfig } from "next";

// Umami is served first-party from /stats (see src/components/layout/Analytics.tsx).
// The defaults point at Umami Cloud; set both variables for a self-hosted instance,
// e.g. https://umami.example.com/script.js and https://umami.example.com/api/send.
const umamiEnabled = Boolean(process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID);
const umamiScriptUrl =
  process.env.UMAMI_SCRIPT_URL || "https://cloud.umami.is/script.js";
const umamiCollectUrl =
  process.env.UMAMI_COLLECT_URL || "https://gateway.umami.is/api/send";

const nextConfig: NextConfig = {
  poweredByHeader: false,

  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },

  async rewrites() {
    if (!umamiEnabled) return [];
    return [
      { source: "/stats/script.js", destination: umamiScriptUrl },
      { source: "/stats/api/send", destination: umamiCollectUrl },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
