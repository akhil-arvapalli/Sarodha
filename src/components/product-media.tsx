import { ProductImage } from "@/components/product-image";
import { ProductPlate } from "@/components/product-plate";
import type { Product } from "@/lib/types";

/**
 * A product photo, or a flat tone block with the product name when the
 * studio has not photographed it yet. Photos always fill the frame: the
 * frames are rounded and a letterboxed photo inside one reads as a mistake.
 */

export function ProductMedia({
  product,
  sizes,
  priority = false,
  className = "",
}: {
  product: Pick<Product, "id" | "name" | "image_url">;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (product.image_url) {
    return (
      <div className={`relative h-full w-full ${className}`}>
        <ProductImage
          src={product.image_url}
          alt={product.name}
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
    );
  }

  return <ProductPlate name={product.name} id={product.id} className={className} />;
}
