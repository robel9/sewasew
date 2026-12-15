import Image from "next/image";
import { DETAILS, PHOTOS, type DetailKey, type PhotoKey } from "@/lib/photos";

// A photo that fills its (positioned) parent, cropped around the photo's focus point.
// `detail` shows a close-up cut from one of the photos instead.
export default function Photo({
  name,
  detail,
  sizes,
  priority = false,
  focus,
  alt,
}: {
  name?: PhotoKey;
  detail?: DetailKey;
  sizes: string;
  priority?: boolean;
  focus?: string;
  alt?: string;
}) {
  const d = detail ? DETAILS[detail] : undefined;
  const p = PHOTOS[d ? d.name : name!];
  const f = focus ?? d?.focus ?? p.focus;
  return (
    <Image
      src={p.src}
      alt={alt ?? d?.alt ?? p.alt}
      fill
      sizes={sizes}
      priority={priority}
      placeholder="blur"
      className="photo"
      style={{ objectFit: "cover", objectPosition: f, ...(d ? { transform: `scale(${d.zoom})`, transformOrigin: f } : {}) }}
    />
  );
}
