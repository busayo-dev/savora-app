import type { NextConfig } from 'next';
const config: NextConfig = { images: { loader: 'custom', loaderFile: './src/lib/cloudinary-loader.ts' } };
export default config;
