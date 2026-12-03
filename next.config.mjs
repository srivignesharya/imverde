/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // keeps server actions / route handlers predictable in the sandbox preview
    serverComponentsExternalPackages: ["@supabase/supabase-js"],
  },
};

export default nextConfig;
