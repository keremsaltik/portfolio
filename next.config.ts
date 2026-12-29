import type { NextConfig } from "next";
import { IMAGE_HOST } from "./src/lib/site";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: IMAGE_HOST, pathname: "/storage/v1/object/public/**" }],
  },
  // SEO etiketleri akıtılmasın, her ziyaretçiye sayfanın <head> kısmında gelsin
  htmlLimitedBots: /.*/,
};

export default nextConfig;
