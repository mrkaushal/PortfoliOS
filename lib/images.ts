/**
 * Remote hosts whose images next/image may resize and convert (to AVIF/WebP).
 * Used by next.config.ts (images.remotePatterns) and by components that show
 * images from feeds: an image from any other host is shown as-is.
 */
export const OPTIMIZED_IMAGE_HOSTS = ['avatars.githubusercontent.com', 'kaushalpatel.com'];

/** True for /public paths and images on an allowed host. */
export const canOptimizeImage = (src: string): boolean => {
  if (src.startsWith('/')) return true;
  try {
    const { protocol, hostname } = new URL(src);
    return protocol === 'https:' && OPTIMIZED_IMAGE_HOSTS.includes(hostname);
  } catch {
    return false;
  }
};
