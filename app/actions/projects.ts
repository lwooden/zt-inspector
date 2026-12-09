"use server";

import { revalidatePath } from "next/cache";
import { apiFetch, ApiError } from "@/lib/api";
import type { ImplementationStatus } from "@/db/schema";
import type { ProjectCapabilityProgress } from "@/lib/queries/projects";
import type {
  Project,
  ProjectOutcomeDetail,
  ProjectPillarDetail,
  ProjectPosture,
} from "@/lib/types/projects";
import type { VerificationRole } from "@/lib/verification";

function revalidateProject(projectId: number | string) {
  revalidatePath(`/projects/${projectId}`, "layout");
  revalidatePath("/projects");
  revalidatePath("/metrics");
}

export type CreateProjectInput = {
  name: string;
  governmentItpm: string;
  divisionOwner: string;
  environmentId: number;
};

export type UpdateProjectInput = CreateProjectInput;

export type UpsertStatementInput = {
  status: ImplementationStatus;
  statement: string | null;
  gap: string | null;
  risk: string | null;
  currentPercentage: number;
  targetPercentage: number;
  targetImplementationDate: string | null;
};

export type ImplementationStatementRow = {
  id: number;
  projectId: number | null;
  environmentId: number | null;
  measurableOutcomeId: number;
  status: ImplementationStatus;
  statement: string | null;
  gap: string | null;
  risk: string | null;
  currentPercentage: number;
  targetPercentage: number;
  targetImplementationDate: string | null;
  verifiedByProjectManagerAt: Date | string | null;
  verifiedByProductManagerAt: Date | string | null;
  verifiedByZtLeadAt: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
};

export type CreateProjectResult =
  | { ok: true; project: Project }
  | { ok: false; error: string };

export type UpdateProjectResult = CreateProjectResult;

export type DeleteProjectResult = { ok: true } | { ok: false; error: string };

export type UpsertStatementResult =
  | { ok: true; statement: ImplementationStatementRow }
  | { ok: false; error: string };

export async function fetchProjects(): Promise<Project[]> {
  const data = await apiFetch<{ projects: Project[] }>("/api/projects");
  return data.projects;
}

export async function fetchProject(id: number | string): Promise<Project | null> {
  try {
    return await apiFetch<Project>(`/api/projects/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function fetchProjectPosture(
  id: number | string,
): Promise<ProjectPosture | null> {
  try {
    return await apiFetch<ProjectPosture>(`/api/projects/${id}/posture`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function fetchProjectCapabilityProgress(
  id: number | string,
): Promise<ProjectCapabilityProgress | null> {
  try {
    return await apiFetch<ProjectCapabilityProgress>(
      `/api/projects/${id}/capability-progress`,
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function fetchProjectPillarDetail(
  projectId: number | string,
  pillarId: number | string,
): Promise<ProjectPillarDetail | null> {
  try {
    return await apiFetch<ProjectPillarDetail>(
      `/api/projects/${projectId}/pillars/${pillarId}`,
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function fetchProjectOutcomeDetail(
  projectId: number | string,
  pillarId: number | string,
  outcomeId: number | string,
): Promise<ProjectOutcomeDetail | null> {
  try {
    return await apiFetch<ProjectOutcomeDetail>(
      `/api/projects/${projectId}/pillars/${pillarId}/outcomes/${outcomeId}`,
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function createProject(
  input: CreateProjectInput,
): Promise<CreateProjectResult> {
  try {
    const project = await apiFetch<Project>("/api/projects", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    return { ok: true, project };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: "Failed to create project" };
  }
}

export async function updateProject(
  id: number | string,
  input: UpdateProjectInput,
): Promise<UpdateProjectResult> {
  try {
    const project = await apiFetch<Project>(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    return { ok: true, project };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: "Failed to update project" };
  }
}

export async function deleteProject(
  id: number | string,
): Promise<DeleteProjectResult> {
  try {
    await apiFetch<null>(`/api/projects/${id}`, { method: "DELETE" });
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: "Failed to delete project" };
  }
}

export async function upsertStatement(
  projectId: number | string,
  measurableOutcomeId: number | string,
  input: UpsertStatementInput,
): Promise<UpsertStatementResult> {
  try {
    const statement = await apiFetch<ImplementationStatementRow>(
      `/api/projects/${projectId}/statements/${measurableOutcomeId}`,
      {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      },
    );
    return { ok: true, statement };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: "Failed to update statement" };
  }
}

export async function revertStatement(
  projectId: number | string,
  measurableOutcomeId: number | string,
): Promise<DeleteProjectResult> {
  try {
    await apiFetch<null>(
      `/api/projects/${projectId}/statements/${measurableOutcomeId}`,
      { method: "DELETE" },
    );
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: "Failed to revert statement" };
  }
}

export async function verifyStatement(
  projectId: number | string,
  measurableOutcomeId: number | string,
  role: VerificationRole,
): Promise<UpsertStatementResult> {
  try {
    const statement = await apiFetch<ImplementationStatementRow>(
      `/api/projects/${projectId}/statements/${measurableOutcomeId}/verify`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role }),
      },
    );
    revalidateProject(projectId);
    return { ok: true, statement };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: "Failed to verify statement" };
  }
}

export async function unverifyStatement(
  projectId: number | string,
  measurableOutcomeId: number | string,
  role: VerificationRole,
): Promise<UpsertStatementResult> {
  try {
    const statement = await apiFetch<ImplementationStatementRow>(
      `/api/projects/${projectId}/statements/${measurableOutcomeId}/verify`,
      {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role }),
      },
    );
    revalidateProject(projectId);
    return { ok: true, statement };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: "Failed to clear verification" };
  }
}
