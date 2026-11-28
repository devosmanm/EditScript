import { apiDelete, apiGet, apiPatch, apiPost } from '../../../lib/api-client';
import type {
  AnalysisReport,
  Project,
  ProjectSummary,
  RevisionDetail,
  RevisionSummary,
} from '../types';

const base = (workspaceId: string) => `/api/v1/workspaces/${workspaceId}/documentation`;

export const fetchProjects = (workspaceId: string) => apiGet<ProjectSummary[]>(base(workspaceId));

export const fetchProject = (workspaceId: string, id: string) =>
  apiGet<Project>(`${base(workspaceId)}/${id}`);

export const fetchRevision = (workspaceId: string, id: string, version: number) =>
  apiGet<RevisionDetail>(`${base(workspaceId)}/${id}/revisions/${version}`);

/** Checks a document and returns a report. Saves nothing. */
export const checkDocument = (workspaceId: string, content: string) =>
  apiPost<AnalysisReport>(`${base(workspaceId)}/check`, { content });

/** The server checks the document again: the earlier report is only a preview. */
export const createProject = (
  workspaceId: string,
  input: { name: string; description?: string; content?: string },
) => apiPost<Project>(base(workspaceId), input);

export const updateProject = (
  workspaceId: string,
  id: string,
  changes: { name?: string; description?: string | null },
) => apiPatch<Project>(`${base(workspaceId)}/${id}`, changes);

export const deleteProject = (workspaceId: string, id: string) =>
  apiDelete(`${base(workspaceId)}/${id}`);

export const importRevision = (workspaceId: string, id: string, content: string) =>
  apiPost<RevisionSummary>(`${base(workspaceId)}/${id}/revisions`, { content });

/** A plain link: the browser downloads the file, because the server marks it as an attachment. */
export const exportUrl = (
  workspaceId: string,
  id: string,
  format: 'json' | 'yaml',
  version: number,
) => `${base(workspaceId)}/${id}/export?format=${format}&version=${version}`;
