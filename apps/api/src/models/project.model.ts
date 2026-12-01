import type { User } from '../auth/sessions.js';
export interface ProjectRow {
  id: string; org_id: string; name: string; description: string; created_at: Date | string; job_count?: number;
}
export interface ProjectReader {
  listProjects(orgId: string): Promise<ProjectRow[]>;
}
export interface ProjectWriter {
  insertProject(orgId: string, name: string, description: string, userId: string): Promise<ProjectRow>;
  modifyProject(orgId: string, id: string, name: string, description: string): Promise<ProjectRow | undefined>;
  removeProject(orgId: string, id: string): Promise<boolean>;
}
export interface ProjectAudit {
  appendAudit(orgId: string, userId: string, action: string, detail?: unknown): Promise<void>;
}
export type MembershipAuthorizer = (user: User | null, orgId: string, roles?: string[]) => Promise<string>;
