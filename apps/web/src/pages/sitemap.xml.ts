import type { APIRoute } from "astro";
import { featureCopy, intentions, locales } from "../lib/site";
import { getCollection } from "astro:content";
import { shareVariants } from "../lib/shareLanding";

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error("Configure Astro.site before building the sitemap");
  const base = site;
  const help = await getCollection("help");
  // Legal pages come from the same collection as [legal].astro, so account-deletion (and any new legal page) is listed.
  const legal = await getCollection("legal");
  const paths = [
    ...locales.flatMap(locale => [
      `/${locale}`,
      `/${locale}/help`,
      `/${locale}/compare`,
      ...featureCopy[locale].map(item => `/${locale}/features/${item.slug}`),
      ...intentions[locale].map(item => `/${locale}/for/${item.slug}`),
      // robots.txt allows share pages and none is noindex, so each variant page (own title, description and preview
      // image) is listed. The bare /share address is left out: it only re-reads the variant from the link.
      ...shareVariants.map(variant => `/${locale}/share/${variant}`)
    ]),
    ...legal.map(item => `/${item.data.locale}/${item.data.slug}`),
    ...help.map(item => `/${item.data.locale}/help/${item.data.slug}`)
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(path => `<url><loc>${new URL(path, base)}</loc></url>`).join("")}</urlset>`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
