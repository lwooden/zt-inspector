import { asc, eq, ilike, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { capabilities, pillars } from "@/db/schema";

export type CatalogEntry = {
  id: number;
  pillar: string;
  code: string;
  capability: string;
  definition: string;
  postAdjudicationDesc: string;
};

function catalogSelect() {
  return {
    id: capabilities.id,
    pillar: pillars.name,
    code: capabilities.code,
    capability: capabilities.name,
    definition: capabilities.definition,
    postAdjudicationDesc: capabilities.postAdjudicationDesc,
  };
}

export async function listCatalog(query?: string): Promise<CatalogEntry[]> {
  const trimmed = query?.trim() ?? "";
  const pattern = trimmed === "" ? null : `%${trimmed}%`;
  const filter: SQL | undefined = pattern
    ? or(
        ilike(pillars.name, pattern),
        ilike(capabilities.code, pattern),
        ilike(capabilities.name, pattern),
        ilike(capabilities.definition, pattern),
        ilike(capabilities.postAdjudicationDesc, pattern),
      )
    : undefined;

  return db
    .select(catalogSelect())
    .from(capabilities)
    .innerJoin(pillars, eq(capabilities.pillarId, pillars.id))
    .where(filter)
    .orderBy(asc(pillars.sortOrder), asc(capabilities.code));
}
