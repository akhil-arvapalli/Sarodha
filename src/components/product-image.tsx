import Image from "next/image";

/**
 * Product imagery.
 *
 * The local Supabase stack serves product photos from 127.0.0.1, which
 * Next's image optimizer refuses to fetch (SSRF guard on private IPs).
 * Rather than weakening the optimizer globally, local origins bypass it and
 * are served as-is; everything else still goes through the optimizer.
 */

function shouldBypassOptimizer(src: string): boolean {
  return (
    src.startsWith("data:") ||
    src.startsWith("http://localhost") ||
    src.startsWith("http://127.0.0.1") ||
    src.startsWith("https://localhost") ||
    src.startsWith("https://127.0.0.1")
  );
}

export function ProductImage({
  src,
  alt,
  fill = true,
  sizes,
  priority = false,
  className = "",
  width,
  height,
}: {
  src: string;
  alt: string;
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
  className?: string;
  width?: number;
  height?: number;
}) {
  const unoptimized = shouldBypassOptimizer(src);

  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        unoptimized={unoptimized}
        className={className}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      sizes={sizes}
      unoptimized={unoptimized}
      className={className}
    />
  );
}
