import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Locale messages: src/i18n/request.ts (next-intl).
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
};

export default withNextIntl(nextConfig);
