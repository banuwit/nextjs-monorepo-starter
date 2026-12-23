import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Kanban } from "@/features/task/components/kanban";
import { initialProjects } from "@/mocks/project.mock";

type Props = { params: Promise<{ projectId: string }> };

async function findProject(params: Props["params"]) {
  const { projectId } = await params;
  return initialProjects.find((project) => project.id === projectId);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await findProject(params);
  return {
    title: `${project?.name ?? "Task"} | Dashboard`,
    description:
      "Plan the tasks of a project in a table, a board, a Gantt chart, or a calendar.",
  };
}

export default async function Page({ params }: Props) {
  const project = await findProject(params);
  if (!project) notFound();
  return <Kanban key={project.id} project={project.id} />;
}
