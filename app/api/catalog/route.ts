import { NextResponse } from "next/server";
import { listCatalog } from "@/lib/queries/catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  const entries = await listCatalog();
  return NextResponse.json({ entries });
}
