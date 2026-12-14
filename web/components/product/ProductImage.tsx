"use client";

import type { ComponentPropsWithoutRef } from "react";
import { placeholderImg } from "@/lib/domain/products/types";

type ProductImageProps = Omit<ComponentPropsWithoutRef<"img">, "src" | "onError"> & {
  src?: string;
  alt: string;
  thumbnail?: boolean;
};

const vendusThumbnail = /^(https:\/\/www\.vendus\.(?:pt|co\.ao)\/foto\/[a-f\d]+)_(?:m|xs)(\.(?:png|jpe?g|webp)(?:[?#].*)?)$/i;

export function ProductImage({ src, thumbnail = false, ...props }: ProductImageProps) {
  const fallback = placeholderImg();
  const source = src || fallback;
  // Vendus originals use the same filename without the resize suffix.
  const original = thumbnail ? source : source.replace(vendusThumbnail, "$1$2");

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      src={original}
      decoding="async"
      onError={({ currentTarget }) => {
        const failed = currentTarget.getAttribute("src");
        if (failed === original && original !== source) currentTarget.src = source;
        else if (failed !== fallback) currentTarget.src = fallback;
      }}
    />
  );
}
