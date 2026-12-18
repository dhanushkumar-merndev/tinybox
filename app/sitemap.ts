import type { MetadataRoute } from "next";
import { products } from "@/lib/catalogue";
import { site } from "@/lib/site";

const staticPaths = ["/", "/shop", "/reviews", "/about", "/contact", "/terms", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...staticPaths, ...products.map((p) => `/shop/${p.slug}`)];
  return paths.map((path) => ({ url: new URL(path, site.url).toString() }));
}
