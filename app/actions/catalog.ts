"use server";

import { apiFetch } from "@/lib/api";
import type { CatalogEntry } from "@/lib/queries/catalog";

export async function fetchCatalog(): Promise<CatalogEntry[]> {
  const data = await apiFetch<{ entries: CatalogEntry[] }>("/api/catalog");
  return data.entries;
}
