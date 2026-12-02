const WIDTHS = [480, 960, 1440];
const propsCache = new Map();

/**
 * Build responsive Cloudinary delivery URLs for display-only images.
 * Non-Cloudinary URLs are returned unchanged so local fallbacks keep working.
 */
export const getResponsiveCloudinaryImageProps = (src, sizes = '100vw') => {
  if (typeof src !== 'string' || !src) return { src };

  const cacheKey = `${src}\n${sizes}`;
  const cachedProps = propsCache.get(cacheKey);
  if (cachedProps) return cachedProps;

  let props = { src };
  try {
    const url = new URL(src);
    const uploadPath = '/image/upload/';
    const uploadIndex = url.pathname.indexOf(uploadPath);

    if (url.hostname === 'res.cloudinary.com' && uploadIndex !== -1) {
      const prefix = url.pathname.slice(0, uploadIndex + uploadPath.length);
      const suffix = url.pathname.slice(uploadIndex + uploadPath.length);
      const createVariant = (width) =>
        `${url.origin}${prefix}f_auto,q_auto,c_limit,w_${width}/${suffix}${url.search}${url.hash}`;

      props = {
        src: createVariant(960),
        srcSet: WIDTHS.map((width) => `${createVariant(width)} ${width}w`).join(', '),
        sizes,
      };
    }
  } catch {
    // Keep the original URL if it is not a valid absolute URL.
  }

  // Gallery cards re-render on hover; reuse computed candidates between renders.
  if (propsCache.size > 200) propsCache.clear();
  propsCache.set(cacheKey, props);
  return props;
};
