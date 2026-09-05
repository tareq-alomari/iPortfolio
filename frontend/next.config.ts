import type { NextConfig } from "next"

// Backend /uploads images break whenever the API host changes (staging,
// custom domain) unless the host is allow-listed here. Derive it from the
// same env var the app uses to build image URLs (lib/api.ts: resolveImage).
function apiImagePattern() {
  try {
    const u = new URL(
      process.env.NEXT_PUBLIC_API_URL || "https://tareq-api.onrender.com/api"
    )
    const protocol = u.protocol.replace(":", "") === "http" ? "http" as const : "https" as const
    return {
      protocol,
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
