// Every <Image> in the app is served by Cloudinary: automatic format and quality, resized to the width asked for.
export default function cloudinaryLoader({ src, width }: { src: string; width: number }) {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!cloud) return `/dev-images/${src}.jpg`; // local preview without Cloudinary: put copies in public/dev-images/
  return `https://res.cloudinary.com/${cloud}/image/upload/f_auto,q_auto,c_limit,w_${width}/${src}`;
}
