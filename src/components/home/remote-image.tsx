import Image, { type ImageProps } from "next/image";
import { IMAGE_HOST } from "@/lib/site";

// Panele başka bir adresten görsel girilirse next/image hata verip sayfayı düşürmesin:
// o görsel küçültülmeden, olduğu gibi gösterilir.
export function RemoteImage({ alt, ...props }: ImageProps & { src: string }) {
  const known = props.src.startsWith("/") || (URL.canParse(props.src) && new URL(props.src).hostname === IMAGE_HOST);
  return <Image {...props} alt={alt} unoptimized={!known} />;
}
