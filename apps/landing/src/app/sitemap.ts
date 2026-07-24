import type { MetadataRoute } from "next";
import { publicSiteUrl } from "@/config/site";

export const dynamic = "force-static";

const routes = ["", "/nosotros", "/contacto", "/privacidad", "/terminos"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route, index) => ({
    url: `${publicSiteUrl}${route}`,
    changeFrequency: index === 0 ? "weekly" : "monthly",
    priority: index === 0 ? 1 : 0.7,
  }));
}
