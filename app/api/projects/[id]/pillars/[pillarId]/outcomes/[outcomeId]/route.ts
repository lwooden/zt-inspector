import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { getProjectOutcomeDetail } from "@/lib/queries/projects";
import { idSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

type Context = {
  params: Promise<{ id: string; pillarId: string; outcomeId: string }>;
};

export async function GET(_request: Request, context: Context) {
  const {
    id: rawId,
    pillarId: rawPillarId,
    outcomeId: rawOutcomeId,
  } = await context.params;
  const idParsed = idSchema.safeParse(rawId);
  const pillarParsed = idSchema.safeParse(rawPillarId);
  const outcomeParsed = idSchema.safeParse(rawOutcomeId);
  if (!idParsed.success) return jsonError("Project not found", 404);
  if (!pillarParsed.success) return jsonError("Pillar not found", 404);
  if (!outcomeParsed.success) return jsonError("Measurable outcome not found", 404);

  const detail = await getProjectOutcomeDetail(
    idParsed.data,
    pillarParsed.data,
    outcomeParsed.data,
  );
  if (!detail) return jsonError("Project, pillar, or outcome not found", 404);
  return NextResponse.json(detail);
}
