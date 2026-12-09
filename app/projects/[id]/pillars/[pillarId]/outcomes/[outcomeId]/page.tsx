import Link from "next/link";
import { notFound } from "next/navigation";
import {
  fetchProject,
  fetchProjectOutcomeDetail,
} from "@/app/actions/projects";
import { OutcomeStatementDetail } from "@/components/outcome-statement-detail";

export const dynamic = "force-dynamic";

type OutcomePageProps = {
  params: Promise<{ id: string; pillarId: string; outcomeId: string }>;
};

export default async function ProjectOutcomePage({ params }: OutcomePageProps) {
  const { id, pillarId, outcomeId } = await params;
  const [project, detail] = await Promise.all([
    fetchProject(id),
    fetchProjectOutcomeDetail(id, pillarId, outcomeId),
  ]);

  if (!project || !detail) notFound();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-2 py-2 sm:px-4">
      <Link
        href={`/projects/${project.id}/pillars/${detail.pillar.id}`}
        className="w-fit text-sm text-muted underline-offset-2 hover:text-accent hover:underline"
      >
        Back to {detail.pillar.name}
      </Link>

      <OutcomeStatementDetail
        projectId={project.id}
        projectName={project.name}
        pillarName={detail.pillar.name}
        environmentName={project.environmentName}
        outcome={detail.outcome}
      />
    </div>
  );
}
