import type { NextConfig } from "next";
import { GLOBALFAN_TIENDA } from "./src/lib/globalfan";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  // La tienda propia se reemplazó por Globalfan: URLs viejas indexadas van ahí.
  async redirects() {
    return [
      { source: "/tienda", destination: GLOBALFAN_TIENDA, permanent: true },
      { source: "/tienda/:path*", destination: GLOBALFAN_TIENDA, permanent: true },
      { source: "/pago/:path*", destination: "/", permanent: false },
    ];
  },
};

export default nextConfig;
