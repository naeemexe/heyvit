/** @type {import('next').NextConfig} */
const nextConfig = {
    eslint: {
        // Disable ESLint during production builds (Vercel)
        ignoreDuringBuilds: true,
    },
    typescript: {
        // Skip type errors during production builds
        ignoreBuildErrors: true,
    },
};

export default nextConfig;
