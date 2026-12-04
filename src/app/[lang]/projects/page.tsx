import { ProjectsClient } from "@/app/[lang]/projects/projectsClient";
import { projectRepository } from "@/data/projectRepository";

export default async function ProjectsPage() {
  const projects = await projectRepository.getAll();

  return <ProjectsClient projects={projects} />;
}
