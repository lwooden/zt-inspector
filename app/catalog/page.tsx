import { fetchCatalog } from "@/app/actions/catalog";
import type { CatalogEntry } from "@/lib/queries/catalog";

export const dynamic = "force-dynamic";

function groupByPillar(entries: CatalogEntry[]) {
  const groups: { pillar: string; entries: CatalogEntry[] }[] = [];
  for (const entry of entries) {
    const current = groups[groups.length - 1];
    if (!current || current.pillar !== entry.pillar) {
      groups.push({ pillar: entry.pillar, entries: [entry] });
    } else {
      current.entries.push(entry);
    }
  }
  return groups;
}

export default async function CatalogPage() {
  const entries = await fetchCatalog();
  const groups = groupByPillar(entries);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Catalog</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
          Zero Trust capabilities and the descriptions analysts use to interpret the source
          catalog.
        </p>
      </div>

      {groups.length === 0 ? (
        <p className="border border-border bg-surface px-4 py-3 text-sm text-muted">
          No capabilities yet.
        </p>
      ) : (
        groups.map((group) => (
          <section key={group.pillar} className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              {group.pillar}
            </h2>
            <ul className="flex flex-col gap-3">
              {group.entries.map((entry) => (
                <li
                  key={entry.id}
                  className="border border-border bg-surface px-6 py-6"
                >
                  <h3 className="text-base font-medium text-foreground">
                    {entry.code} — {entry.capability}
                  </h3>
                  <div className="mt-6 flex flex-col gap-6">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                        Capability description
                      </p>
                      <p className="mt-2 whitespace-pre-wrap text-base leading-7 text-foreground">
                        {entry.definition.trim() === ""
                          ? "No description yet"
                          : entry.definition}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                        Post-adjudication description
                      </p>
                      <p className="mt-2 whitespace-pre-wrap text-base leading-7 text-foreground">
                        {entry.postAdjudicationDesc.trim() === ""
                          ? "No description yet"
                          : entry.postAdjudicationDesc}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
