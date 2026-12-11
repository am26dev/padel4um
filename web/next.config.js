const institutionalSite = "https://react.padel4all.ao";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      ["/sobre", "/sobre-nos"],
      ["/clube", "/clube"],
      ["/servicos", "/servicos/venda-e-instalacao"],
      ["/parceiros", "/sobre-nos"],
      ["/reservas", "/portfolio/hotel-forum"],
      ["/aulas", "/contacto"],
    ].map(([source, path]) => ({
      source,
      destination: institutionalSite + path,
      permanent: false,
    }));
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              // Next.js inline scripts + scripts do Supabase
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              // Estilos inline do Next.js
              "style-src 'self' 'unsafe-inline'",
              // Imagens: próprio domínio + Supabase Storage + fotos de produto da Vendus + data URIs
              "img-src 'self' data: blob: https://*.supabase.co https://www.vendus.pt https://www.vendus.co.ao",
              // Fontes
              "font-src 'self' data:",
              // API calls: Supabase + Vendus
              "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://www.vendus.pt",
              // Frames
              "frame-src 'none'",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
