/** @type {import('next').NextConfig} */
const nextConfig = {
  // o pacote shared é TypeScript puro, o Next precisa compilá-lo
  transpilePackages: ["@weather/shared"],
};

export default nextConfig;
