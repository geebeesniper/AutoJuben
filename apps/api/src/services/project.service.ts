import type { User } from '../auth/sessions.js';
import type { MembershipAuthorizer,ProjectReader,ProjectWriter,ProjectAudit } from '../models/project.model.js';
import { projectView } from '../models/view-models.js';
import { assert } from '../utils/errors.js';
const manageRoles=['owner','admin'];
const editRoles=['owner','admin','editor'];
/** Application service owns authorization, validation and project use cases, not SQL. */
export class ProjectService {
  constructor(private readonly repository: ProjectReader & ProjectWriter,
    private readonly authorize: MembershipAuthorizer, private readonly audit: ProjectAudit) {}
  async list(user:User|null,orgId:string) {
    await this.authorize(user,orgId);
    return (await this.repository.listProjects(orgId)).map(projectView);
  }
  async create(user:User|null,orgId:string,name:unknown,description:unknown) {
    assert(user,'请先登录',401);
    await this.authorize(user,orgId,editRoles);
    const cleaned=String(name).trim();assert(cleaned.length>=1&&cleaned.length<=160,'项目名称需要 1–160 字符');
    const row=await this.repository.insertProject(orgId,cleaned,String(description??'').slice(0,2000),user.id);
    await this.audit.appendAudit(orgId,user.id,'project.created',{projectId:row.id});return projectView(row);
  }
  async update(user:User|null,orgId:string,id:string,name:unknown,description:unknown) {
    assert(user,'请先登录',401);
    await this.authorize(user,orgId,editRoles);
    assert(String(name).trim().length>=1&&String(name).length<=160,'项目名称无效');
    const row=await this.repository.modifyProject(orgId,id,String(name).trim(),String(description??'').slice(0,2000));
    assert(row,'项目不存在',404);await this.audit.appendAudit(orgId,user.id,'project.updated',{projectId:id});return projectView(row);
  }
  async remove(user:User|null,orgId:string,id:string) {
    assert(user,'请先登录',401);
    await this.authorize(user,orgId,manageRoles);
    const result=await this.repository.removeProject(orgId,id);
    if(result)await this.audit.appendAudit(orgId,user.id,'project.deleted',{projectId:id});
    return result;
  }
}
