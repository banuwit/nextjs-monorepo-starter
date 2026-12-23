"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  CalendarDaysIcon,
  ChartGanttIcon,
  FolderKanbanIcon,
  LayoutGridIcon,
} from "lucide-react";

import { AppBody } from "@/components/app-body";
import { DataGridPaginationSimple } from "@/components/data-grid/data-grid-pagination-simple";
import { ComboboxFilter } from "@/components/filter/combobox-filter";
import { ResetFiltersButton } from "@/components/filter/reset-filters-button";
import { SearchFilter } from "@/components/filter/search-filter";
import { PageHeading } from "@/components/page-heading";
import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { initialProjects } from "@/mocks/project.mock";

import type { TaskPageProject } from "../types/project";
import {
  matchesProjectFilter,
  projectFilterOptions,
} from "../utils/project-list-filters";
import { projectStatuses } from "../utils/project-status";
import { ProjectCards } from "./project-cards";

const Loading = () => (
  <p role="status" className="min-h-96 text-sm text-muted-foreground">
    Loading…
  </p>
);
const ProjectCalendar = dynamic(
  () => import("./project-calendar").then((module) => module.ProjectCalendar),
  { ssr: false, loading: Loading },
);
const ProjectGantt = dynamic(
  () => import("./project-gantt").then((module) => module.ProjectGantt),
  { ssr: false, loading: Loading },
);

const PAGE_SIZE = 10;
const projects: TaskPageProject[] = initialProjects;

const filterFields = [
  { key: "status", placeholder: "Status", options: projectStatuses },
  {
    key: "client",
    placeholder: "Client",
    options: projectFilterOptions(
      projects.map((project) => project.client),
      "No client",
    ),
  },
  {
    key: "owner",
    placeholder: "Owner",
    options: projectFilterOptions(
      projects.map((project) => project.owner),
      "No owner",
    ),
  },
] as const;

type Filters = Record<(typeof filterFields)[number]["key"], string | null>;
const NO_FILTERS: Filters = { status: null, client: null, owner: null };

/** Task landing page: pick a project, then its tasks open at `/task/<id>`. */
export function TaskPage() {
  const [view, setView] = useState("cards");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(NO_FILTERS);
  // Remounts the search box, which keeps its own text, on reset.
  const [searchKey, setSearchKey] = useState(0);
  const [page, setPage] = useState(1);

  const search = query.trim().toLowerCase();
  const rows = projects.filter(
    (project) =>
      filterFields.every(({ key }) =>
        matchesProjectFilter(project[key], filters[key]),
      ) &&
      [project.name, project.client].some((value) =>
        value.toLowerCase().includes(search),
      ),
  );
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const from = (currentPage - 1) * PAGE_SIZE;
  const pageRows = rows.slice(from, from + PAGE_SIZE);

  return (
    <AppBody>
      <PageHeading title="Task" currentPage="Task" />
      <Card className="shrink-0 gap-0 py-0">
        <div className="flex flex-wrap items-center gap-2 p-(--card-spacing)">
          <SearchFilter
            key={searchKey}
            placeholder="Search projects…"
            defaultValue={query}
            onValueChange={(value) => {
              setQuery(value);
              setPage(1);
            }}
          />
          {filterFields.map(({ key, placeholder, options }) => (
            <ComboboxFilter
              key={key}
              trigger="popup"
              placeholder={placeholder}
              searchPlaceholder={`Search ${placeholder.toLowerCase()}…`}
              options={options}
              value={filters[key]}
              onValueChange={(value) => {
                setFilters((current) => ({ ...current, [key]: value }));
                setPage(1);
              }}
            />
          ))}
          {query || filterFields.some(({ key }) => filters[key]) ? (
            <ResetFiltersButton
              onClick={() => {
                setFilters(NO_FILTERS);
                setQuery("");
                setSearchKey((current) => current + 1);
                setPage(1);
              }}
            />
          ) : null}
          <Tabs className="ms-auto" value={view} onValueChange={setView}>
            <TabsList aria-label="Project view">
              <TabsTrigger value="cards" className="px-3">
                <LayoutGridIcon data-icon="inline-start" />
                Cards
              </TabsTrigger>
              <TabsTrigger value="calendar" className="px-3">
                <CalendarDaysIcon data-icon="inline-start" />
                Calendar
              </TabsTrigger>
              <TabsTrigger value="gantt" className="px-3">
                <ChartGanttIcon data-icon="inline-start" />
                Gantt
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </Card>
      {rows.length === 0 ? (
        <Card>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FolderKanbanIcon />
              </EmptyMedia>
              <EmptyTitle>No projects found</EmptyTitle>
              <EmptyDescription>
                Try a different search or filter.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </Card>
      ) : view === "cards" ? (
        <>
          <ProjectCards projects={pageRows} />
          <DataGridPaginationSimple
            server={{
              total: rows.length,
              from: from + 1,
              to: from + pageRows.length,
              currentPage,
              lastPage: pageCount,
              canPrev: currentPage > 1,
              canNext: currentPage < pageCount,
              onPrev: () => setPage(currentPage - 1),
              onNext: () => setPage(currentPage + 1),
            }}
          />
        </>
      ) : (
        <Card className="min-w-0 gap-0 py-0">
          <div className="min-w-0 p-(--card-spacing)">
            {view === "calendar" ? (
              <ProjectCalendar projects={rows} />
            ) : (
              <ProjectGantt projects={rows} />
            )}
          </div>
        </Card>
      )}
    </AppBody>
  );
}
