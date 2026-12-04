"use client";

import {
  ArchiveIcon,
  GitForkIcon,
  GithubIcon,
  GlobeIcon,
  LayoutTemplateIcon,
  StarIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { HomeCard } from "@mikebrucker/brucks/blucks";
import { Chip, Note, Tooltip } from "@mikebrucker/brucks/ui";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import type { Project } from "@/data/projectRepository";
import type en from "@/i18n/locales/en.json";

type ProjectsClientProps = {
  projects: Array<Project> | null;
};

type StatKey = keyof typeof en.projects.stats;
type ValueKey = Exclude<StatKey, "archived" | "fork" | "template" | "pages">;

// UTC so server and client render the same date
const formatDate = (iso: string, language: string) =>
  new Date(iso).toLocaleDateString(language, { dateStyle: "medium", timeZone: "UTC" });

const formatSize = (kb: number) => (kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);

const statIcons: Partial<Record<ValueKey, IconSvgElement>> = {
  stars: StarIcon,
  forks: GitForkIcon,
};

// text colors picked for contrast on each brand background
const languageClassNames: Partial<Record<string, string>> = {
  TypeScript: "bg-typescript text-white font-bold text-base",
  JavaScript: "bg-javascript text-black font-bold text-base",
  Java: "bg-java-orange text-java-blue font-bold text-base",
};

const statClassNames: Partial<Record<ValueKey, string>> = {
  stars: "border border-amber-400 text-amber-400 text-base",
  forks: "border border-indigo-400 text-indigo-400 text-base",
};

const toUrl = (homepage: string) =>
  /^https?:\/\//i.test(homepage) ? homepage : `https://${homepage}`;

const projectStats = (project: Project, language: string) =>
  (
    [
      ["stars", project.stargazers_count || null],
      ["forks", project.forks_count || null],
      ["created", formatDate(project.created_at, language)],
      ["updated", project.pushed_at ? formatDate(project.pushed_at, language) : null],
      ["license", project.license?.name ?? null],
      ["size", project.size ? formatSize(project.size) : null],
    ] satisfies Array<[ValueKey, string | number | null]>
  ).filter(([, value]) => value !== null);

const projectFlags = (project: Project) =>
  (
    [
      ["archived", ArchiveIcon, project.archived],
      ["fork", GitForkIcon, project.fork],
      ["template", LayoutTemplateIcon, project.is_template],
      ["pages", GlobeIcon, project.has_pages],
    ] as const
  ).filter(([, , isSet]) => isSet);

const projectRank = ({ topics }: Project) =>
  (topics.includes("old") ? 1 : 0) + (topics.includes("learning") ? 2 : 0);

export function ProjectsClient({ projects }: ProjectsClientProps) {
  const { t, i18n } = useTranslation();
  const renderStat = ([key, value]: [ValueKey, string | number | null]) => (
    <Chip
      key={key}
      prefix={
        key === "license" || key === "size" ? undefined : `${t(($) => $.projects.stats[key])}:`
      }
      // label stays for screen readers when the icon replaces it
      prefixClassName={statIcons[key] ? "sr-only" : "mr-1"}
      icon={statIcons[key]}
      slot="end"
      className={statClassNames[key]}
      text={String(value)}
    />
  );

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-4">
      <h1 className="font-metal-mania font-semibold tracking-widest text-foreground text-xl sm:text-2xl transition-[font-size] duration-500">
        {t(($) => $.projects.title)}
      </h1>
      {projects ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {projects
            .filter((project) => project.topics.length > 0)
            .toSorted((a, b) => projectRank(a) - projectRank(b))
            .map((project) => (
              <HomeCard
                key={project.name}
                asChild
                title={project.name}
                description={project.description ?? undefined}
                icon={GithubIcon}
                size="compact"
                className="relative"
                titleBadge={
                  <div className="flex gap-1.5">
                    {projectStats(project, i18n.language)
                      .filter(([key]) => statIcons[key])
                      .map(renderStat)}
                  </div>
                }
                badge={
                  project.language ? (
                    <Chip
                      text={project.language}
                      className={languageClassNames[project.language]}
                    />
                  ) : null
                }
                media={
                  <div className="flex flex-col gap-2 mt-auto">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {project.homepage ? (
                        <a
                          href={toUrl(project.homepage)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="theme-glow relative z-10 flex rounded-secondary outline-none"
                        >
                          <Chip
                            prefix={`${t(($) => $.projects.stats.homepage)}:`}
                            prefixClassName="mr-1"
                            text={project.homepage}
                            className="bg-transparent"
                          />
                        </a>
                      ) : null}
                      {projectStats(project, i18n.language)
                        .filter(([key]) => !statIcons[key])
                        .map(renderStat)}
                      {projectFlags(project).map(([key, icon]) => {
                        const label = t(($) => $.projects.stats[key]);
                        return (
                          <Tooltip
                            key={key}
                            trigger={
                              <span role="img" aria-label={label} className="relative z-10 flex">
                                <Chip icon={icon} />
                              </span>
                            }
                          >
                            {label}
                          </Tooltip>
                        );
                      })}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {project.topics.map((topic) => (
                        <Chip key={topic} text={topic} />
                      ))}
                    </div>
                    {/* stretched link instead of a link card: a website <a> can't nest inside another <a> */}
                    <Link
                      href={project.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={project.name}
                      className="absolute inset-0 rounded-primary outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    />
                  </div>
                }
              >
                <div />
              </HomeCard>
            ))}
        </div>
      ) : (
        <Note text={t(($) => $.projects.error)} />
      )}
    </div>
  );
}
