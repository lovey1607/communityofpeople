import type { NextConfig } from "next";

// Baseline security headers on every response. (No full CSP yet: Next's inline
// bootstrap scripts and framer-motion styles would need nonces — tracked in REVIEW.md.)
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), payment=(), usb=(), geolocation=(self)" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];


// Old and alternative city spellings. Both forms used to serve the same page at
// 200, which splits a city's search signal across two URLs; these send the
// alternatives to the canonical slug for good. Derived from CITY_SLUGS — keep in
// step when a new alias is added there.
const CITY_ALIASES: [string, string][] = [
  ["abu dhabi", "abu-dhabi"],
  ["bangalore", "bengaluru"],
  ["bay-area", "san-francisco"],
  ["bombay", "mumbai"],
  ["buenos aires", "buenos-aires"],
  ["calcutta", "kolkata"],
  ["calicut", "kozhikode"],
  ["cape town", "cape-town"],
  ["cdmx", "mexico-city"],
  ["dc", "washington-dc"],
  ["delhi-ncr", "gurgaon"],
  ["gurugram", "gurgaon"],
  ["hcmc", "ho-chi-minh-city"],
  ["hk", "hong-kong"],
  ["ho chi minh city", "ho-chi-minh-city"],
  ["hong kong", "hong-kong"],
  ["kl", "kuala-lumpur"],
  ["kuala lumpur", "kuala-lumpur"],
  ["la", "los-angeles"],
  ["lisboa", "lisbon"],
  ["los angeles", "los-angeles"],
  ["madras", "chennai"],
  ["mexico city", "mexico-city"],
  ["milano", "milan"],
  ["muenchen", "munich"],
  ["munchen", "munich"],
  ["mysore", "mysuru"],
  ["new york", "new-york"],
  ["new-york-city", "new-york"],
  ["nyc", "new-york"],
  ["praha", "prague"],
  ["saigon", "ho-chi-minh-city"],
  ["san diego", "san-diego"],
  ["san francisco", "san-francisco"],
  ["são paulo", "sao-paulo"],
  ["sf", "san-francisco"],
  ["tel aviv", "tel-aviv"],
  ["tel-aviv-yafo", "tel-aviv"],
  ["trivandrum", "thiruvananthapuram"],
  ["vizag", "visakhapatnam"],
  ["washington", "washington-dc"],
  ["washington dc", "washington-dc"],
  ["wien", "vienna"],
  ["zuerich", "zurich"],
];

const nextConfig: NextConfig = {
  // Silence Turbopack/webpack conflict warning
  turbopack: {},
  // Disable strict mode for React Three Fiber compatibility
  reactStrictMode: false,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return CITY_ALIASES.flatMap(([from, to]) => [
      { source: `/communities/${from}`, destination: `/communities/${to}`, permanent: true },
      { source: `/communities/${from}/:category`, destination: `/communities/${to}/:category`, permanent: true },
    ]);
  },
};

export default nextConfig;
