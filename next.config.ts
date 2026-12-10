import type { NextConfig } from "next";
import { GLOBALFAN_TIENDA } from "./src/lib/globalfan";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  poweredByHeader: false,
  // Cabeceras de seguridad: nadie puede meter el sitio en un iframe (clickjacking),
  // el navegador no adivina tipos de archivo y no se filtra la URL completa a otros sitios.
  async headers() {
    const seguridad = [
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    ];
    return [
      { source: "/:path*", headers: seguridad },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "no-store" }] },
    ];
  },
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
