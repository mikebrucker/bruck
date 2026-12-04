import { z } from "zod";

const projectSchema = z.object({
  name: z.string(),
  description: z.string().nullable(),
  html_url: z.url(),
  language: z.string().nullable(),
  topics: z.array(z.string()).default([]),
  // not z.url(): GitHub sends "" when unset
  homepage: z.string().nullable(),
  stargazers_count: z.number(),
  forks_count: z.number(),
  created_at: z.string(),
  // last code push; updated_at also changes on stars and settings edits. null on never-pushed repos
  pushed_at: z.string().nullable(),
  license: z.object({ name: z.string() }).nullable(),
  size: z.number(),
  archived: z.boolean(),
  fork: z.boolean(),
  is_template: z.boolean(),
  has_pages: z.boolean(),
});

export type Project = z.infer<typeof projectSchema>;

export class ProjectRepository {
  /** null when GitHub is unreachable, rate limited (60 req/h unauthenticated) or changed shape */
  async getAll(): Promise<Array<Project> | null> {
    const response = await fetch(
      "https://api.github.com/users/mikebrucker/repos?sort=pushed&per_page=100",
      {
        headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2026-03-10" },
        next: { revalidate: 3600 },
      },
    ).catch(() => null);
    if (!response?.ok) {
      return null;
    }
    const json: unknown = await response.json();
    const parsed = z.array(projectSchema).safeParse(json);
    return parsed.success ? parsed.data : null;
  }
}

export const projectRepository = new ProjectRepository();
