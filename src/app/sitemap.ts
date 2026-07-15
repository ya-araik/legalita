import type { MetadataRoute } from "next";
import { PRIVACY_PATH, SITE_URL } from "@/lib/constants";

const LAST_SIGNIFICANT_CHANGE = new Date("2026-07-15T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, lastModified: LAST_SIGNIFICANT_CHANGE },
    { url: `${SITE_URL}${PRIVACY_PATH}`, lastModified: LAST_SIGNIFICANT_CHANGE },
  ];
}
