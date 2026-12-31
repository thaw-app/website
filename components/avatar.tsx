import Image from 'next/image';
import type { ComponentProps } from 'react';
import type { Picture } from '@/lib/faces';

/**
 * One person's picture, square. From a sheet, the image is as tall as the square and is moved
 * along to their place in it, so everyone on a page shares the one file.
 */
export function Avatar({
  picture: { src, place },
  size,
  style,
  ...props
}: { picture: Picture; size: number } & Omit<
  ComponentProps<typeof Image>,
  'src' | 'alt' | 'width' | 'height'
>) {
  if (!place) {
    return <Image {...props} src={src} alt="" width={size} height={size} style={style} />;
  }
  const along = place.of > 1 ? (place.at / (place.of - 1)) * 100 : 0;
  return (
    <Image
      {...props}
      src={src}
      alt=""
      width={size}
      height={size}
      // Already the size it is needed at, and one address for every page that shows it.
      unoptimized
      style={{ ...style, objectFit: 'cover', objectPosition: `${along}% 0` }}
    />
  );
}
