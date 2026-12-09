/** @type {import('next').NextConfig} */
const nextConfig = {
  // Vercel handles output tracing natively and will error if standalone is used with Next.js 16
  output: process.env.VERCEL ? undefined : "standalone",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
  // Allow Cloudflare tunnel and any other reverse-proxy origins to reach the dev server
  // Next.js 15+ rejects Host headers that don't match localhost by default
  allowedDevOrigins: [
    "*.trycloudflare.com",
    "trycloudflare.com",
    "*.ngrok.io",
    "*.ngrok-free.app",
    "*.loca.lt",
  ],
  async rewrites() {
    const apiUrl = (
      process.env.INTERNAL_API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://127.0.0.1:8000"
    ).replace(/\/+$/, "");
    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiUrl}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
