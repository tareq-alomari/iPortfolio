import type { NextConfig } from "next"

// Uploaded images are served by the API host. Derive the allowed image host
// from the same public API URL the app uses, so a custom domain (e.g.
// https://tareq.mixstoneksa.com/api) works without editing this file.
function apiImagePattern() {
  try {
    const u = new URL(
      process.env.NEXT_PUBLIC_API_URL || "https://tareq-api.onrender.com/api"
    )
    return {
      protocol: (u.protocol === "http:" ? "http" : "https") as "http" | "https",
      hostname: u.hostname,
      ...(u.port ? { port: u.port } : {}),
      pathname: "/uploads/**",
    }
  } catch {
    return { protocol: "https" as const, hostname: "tareq-api.onrender.com", pathname: "/uploads/**" }
  }
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "http", hostname: "localhost", port: "5000" },
      apiImagePattern(),
    ],
  },
}

export default nextConfig
