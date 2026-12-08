# AutoJuben / 金铲子 — GS-One AI Video Studio SaaS

**源码版本：v0.6.7 | 发布状态：Preview 候选，尚未正式上线 | 最近已核验代码版本：v0.6.7（2026-12-08 Pacific Time）**

基于 TypeScript、React、GraphQL、REST、JSON Command、Vercel 与 Supabase PostgreSQL 的多租户 AI 视频创作及企业级管理平台。当前版本已连接真实数据库，并对项目、客服、会话、管理界面进行了原处重构。原 EXE 和 seedancecreat 的功能迁移仍在进行，不代表已完成原系统所有业务。

当前 v0.6.7 保留品牌 favicon，并加入官方火山方舟视频适配及 Gemini 模型查询。访问地址为本次实际核验的 Preview 快照。

## 1. 访问入口 / Access

| 入口 | 地址 | 核验状态 |
|---|---|---|
| Customer 前台 | [打开前台](https://autojuben-saas-ptg8qr7fw-groundcmd.vercel.app/app) | HTTP 200；真实登录待验收 |
| Admin 后台 | [打开后台](https://autojuben-saas-ptg8qr7fw-groundcmd.vercel.app/admin) | HTTP 200；管理员账号待验收 |
| Database Health | [检查连接](https://autojuben-saas-ptg8qr7fw-groundcmd.vercel.app/healthz) | HTTP 200；SELECT 1 通过；v0.6.7 |
| Vercel | [部署管理](https://vercel.com/groundcmd/autojuben-saas) | Preview 已 READY |
| Supabase | [数据库项目](https://supabase.com/dashboard/project/vfyknsuhjgfkfkgzzpez) | PostgreSQL 已连接 |
| GitHub | [当前开发分支](https://github.com/geebeesniper/AutoJuben/tree/fix/admin-login-capabilities-20261118) | 源码及文档 |

以上访问地址为 2026-12-08 实际核验的 v0.6.7 Preview 快照，不是永久 Production 地址。新部署须重新核验并更新入口。旧 /preview/frontend、/preview/customer 跳转 /app；旧 /preview/backend、/preview/admin 跳转 /admin。两个入口共用受控服务器 API，管理员权限独立由服务器判定。禁止将数据库密码当作用户密码；真实 Customer/Admin 登录凭证尚未交付。不得在 README 存储任何密码或密钥。

API 使用同一站点的 `POST /graphql`、`/api/v1/*`、`POST /api/json`。GraphQL 及 REST/JSON 已有契约，REST/JSON 是授权操作的子集，并非所有 GraphQL 字段均已开放。API 需相应会话或作用域授权；不能用页面 HTTP 200 证明所有 API 已联调。

## v0.6.7 官方火山方舟 / Gemini 接入

后台 API Integration 新增独立 Volcengine Ark 设置。保存中国区方舟 API Key 和 Seedance 2.0/2.5 模型 ID 或相应 Endpoint ID → Test Ark API（只 GET 任务列表，不创建视频）→ 勾选选择方舟 → Save。实际视频需关闭 MOCK、启用积分计费及模型费率、配置任务 Cron、验证模型权限与余额。提交使用官方 content[]，查询映射 queued/running/succeeded/failed/expired/cancelled，任务持久化 video_provider，历史 151 不受切换影响；方舟凭据变更被活动任务锁定。当前支持文本、参考图及图片+音频、4–15秒、480p/720p、9:16/16:9；视频编辑/延长及长期转存待完成，官方视频 URL 约24小时失效。Gemini 可先保存 Key，再 Load Gemini Models，选择 generateContent 模型，保存并真实 Test。无真实 Key，尚未验收实际外部调用。SQL 010 为新增迁移。

## Gemini API Integration（v0.6.6）

Admin → API Integration → Gemini API：保存加密 API Key、Model ID、System Prompt、Temperature、Max output tokens、平台/账号 UTC 每日调用上限、Enable customer Refine。Save 后 Test Gemini API 实际调用 Google generateContent，显示模型、返回文本、耗时、token 计数。测试也计入额度。默认关闭，管理员填入真实 Key 和可用模型才能启用。Studio 登录用户可 Refine with Gemini、审阅并采用或保留原描述；不自动提交视频。访客免登录 Refine、参考图片解析、正式支付/生成入口尚未实现；Admin 仍要求服务器验证 secrets 权限。新增 SQL 009 需应用并核验。当前代码候选未取得真实 Google Key，因此不得宣称 Google 联调成功。

## 2. 功能与真实完成状态

以下“已有实现”指源码包含对应功能，不代表通过真实账号端到端验收。

### Customer

| 模块 | 当前状态 |
|---|---|
| 注册、登录、找回密码、个人资料 | Supabase Auth 与 PostgreSQL 会话实现；真实账号验收未完成 |
| 工作区、项目 CRUD、团队成员、权限 | 已有服务；项目模块已采用 OOP/DI，真实双租户读写待验收 |
| Studio 视频创作 | 已有四阶段工作流：描述、参考素材、模型设置、提交确认；真实生成尚未验收 |
| 任务列表、历史、任务详情、下载 | 已有数据库服务与 UI；视频产出依赖真实上游 |
| 钱包、积分、订单、购买记录、支付卡管理 | Stripe 相关实现存在；支付保持关闭，测试交易与退款待验收 |
| Help Center | 已发布知识库数据；分类、搜索及 zh/en/es 支持 |
| Help Desk | 用户自己的工单、历史、回复；OOP 重构完成，真实登录联调待验收 |
| 工作区 API 设置与 API Key | 已有数据库配置、加密与读写作用域；真实保存/撤销待验收 |
| Launcher 运行与部署 | 云端管理和诊断实现；不等价于 Windows 本机进程或 Docker 控制 |

### Admin

九个独立管理页面：运营总览、用户管理、管理员团队、账目流水、数据排查、消息中心、交易记录、支付网关、平台 API 设置。页面路由由 Admin.tsx 统一组合，业务代码分属各自模块。

运营总览包含五条独立时间序列：净已付款订单金额、告警、API/GraphQL 错误、采样在线人数及峰值。日期支持 Today、Yesterday、Previous 3 complete days、Previous 7 complete days 和自定义日期；按浏览器 IANA 时区确定日期边界，短范围按小时、长范围按日，最长 366 天。净金额归属订单 paid_at 日而非退款发生日；告警当前仅计失败视频及高/紧急客户工单；错误按请求去重；在线与峰值为五分钟前台活动采样，不是 WebSocket 实时连接数。没有历史采样时显示不可用，不补造数据。

平台角色：super_admin（已验证的环境邮箱白名单）、operations_manager、finance_manager、support_lead、analyst、auditor（数据库中的有效角色）。角色授权在服务端执行；前端隐藏菜单不构成授权。只有 ledger 权限可读取运营金额；员工不得自行提升为 super_admin。权限矩阵和具体约束参阅 [API 契约](docs/api-protocols.md)。

财务以 purchase_orders、Stripe 和 credit_ledger 为准；账目只读查询、日期/来源/工作区过滤、游标分页、当前页 CSV 导出（防公式注入）。数据排查聚合视频、订单、API 指标、工作区审计与平台审计；有范围限制。内部 Team Messenger 与 Customer Support Desk 使用不同 channel，客户只能读取自己的工单及非内部消息。管理操作审计不记录密钥或消息正文。

以上管理模块已具备源码与数据库结构，真实运营数据、权限矩阵和持久化仍须验收。

### 原 GS-One / seedancecreat 迁移

原 EXE 只包含启动器，后续下载的专有业务模块未随 EXE 提供。参考 [seedancecreat](https://github.com/geebeesniper/seedancecreat) 已检查的 dispatcher、appService、paymentService、db/types 和 Wails bridge 确认需求；不能仅凭方法名宣称功能已实现。

| 功能 | 当前状态 |
|---|---|
| 项目管理 | 已有 CRUD |
| 剧本 TXT/DOCX 导入、结构识别 | 006 已有 schema；导入服务未完成 |
| 分集、分集编辑、拆分策略 | 006 已有 schema；CRUD/API/UI 未完成 |
| 分镜、对白、动作、情绪、镜头、顺序编辑 | 006 已有 schema；业务服务未完成 |
| 导演/编辑 Pipeline、自动拆分、取消、重试 | 006 已有 schema；执行流程未完成 |
| Prompt 历史版本、激活/回退、角色/参考素材连续性 | 006 已有 schema；业务服务未完成 |
| 图、音频、视频参考及九图生成 | 已有 Studio 和上传代码；真实 Storage、分镜关联及供应商联调待完成 |
| Gemini/Seedance 真实工作流、视频/音乐/口型、时间线及导出 | 未完成验收；依赖已支持的上游能力 |
| Alipay | 尚未实现迁移 |
| 多语言及响应式 | 已有 zh/en/es 与响应式界面；逐页浏览器验收未完成 |

详见 [EXE 对照](docs/exe-reconstruction-and-parity.md)。禁止用演示页面或虚构数据库记录替代真实功能。

## 3. 架构与源码归属

```text
React / TypeScript View
         |
GraphQL / REST / JSON transport
         |
Controller / API adapter
         |
Service / authorization / validation
         |
Repository interfaces (where refactored)
         |
PostgreSQL Repository implementations
         |
Supabase PostgreSQL / Auth / private Storage
```

OOP 按实际职责使用 Interface、Class、依赖注入及组合；React 使用组件与 Hooks。项目与客服服务已完成该阶段重构，其他历史后端仍待审计，不宣称全系统已经符合全部 SOLID 原则。ProGraphQL 的独立实现尚未在当前候选中验收；现有已验证契约为 GraphQL、REST、JSON Command。

| 位置 | 唯一职责 |
|---|---|
| apps/web/src/App.tsx | 页面组合与展示 |
| apps/web/src/app/navigation.tsx | 导航及页面能力映射 |
| apps/web/src/app/session.ts | 会话、工作区刷新、平台健康、心跳 |
| apps/web/src/app/request-epoch.ts | 请求所有权，阻止旧响应污染当前工作区 |
| apps/web/src/components/JobDetails.tsx | 视频任务详情和人工核实 |
| apps/web/src/pages/Admin.tsx | 后台组合路由 |
| apps/web/src/pages/admin/ | 九个后台功能及共用工具 |
| apps/api/src/controllers/ | 请求适配，不直接写 SQL |
| apps/api/src/graphql/ 与 contracts/ | API schema、REST/JSON 操作白名单 |
| apps/api/src/services/project.service.ts | ProjectService 业务规则、注入读取/写入/授权/审计 |
| apps/api/src/models/project.model.ts | 项目接口与 DTO |
| apps/api/src/repositories/core.repository.ts | PostgresProjectRepository；无旧 CRUD 导出别名 |
| apps/api/src/services/portal.service.ts | HelpDeskService 与其他客户业务 |
| apps/api/src/models/help.model.ts | HelpReader、HelpWriter 与 DTO |
| apps/api/src/repositories/portal.repository.ts | PostgresHelpRepository；工单回复与状态更新原子化 |
| apps/api/src/services/admin.service.ts 与 repositories/admin.repository.ts | 平台后台业务及数据库访问；历史模块仍待重构 |
| apps/api/src/db/pool.ts | 数据库连接、TLS、查询、事务 |
| apps/api/src/auth/、billing/、provider/、worker/、launcher/ | 安全、支付、生成队列、云端管理等 |
| sql/ | 原有 001–008 迁移 |
| scripts/、quality/、.github/workflows/ | 质量门禁、变更控制、冻结清单与 CI |

详细设计以 [architecture.md](docs/architecture.md) 为准。项目管理和客服模块各有唯一 SQL 实现，已移除被替代的旧函数。历史 Stripe、worker 等事务例外须保留原子性，不得随意改动。历史样例组件只供设计参考，不挂载到正式入口。

## 4. 强制开发规范

1. **原处重写，不采用补丁式覆盖。** 修改原职责模块；确有独立职责才拆分文件，迁移调用方后删除旧实现、旧别名及多余代码。不使用运行时 Hook/Override/Monkey Patch、并行版本或重复 CSS 覆盖解决旧代码问题。正常 React Hooks 不属于此处禁止的补丁机制。
2. **OOP / SOLID。** 单一职责、开闭原则、里氏替换、接口隔离、依赖倒置；高内聚、低耦合、DRY。禁止为了类的数量而包装重复函数。
3. **API first。** 定义类型、接口、参数、错误及权限，再实现；GraphQL、REST、JSON 的已承诺操作共用服务，不重复业务逻辑。新 API 同步更新 schema、allowlist、OpenAPI、测试和说明。
4. **Database first。** 用户、权限、项目、业务记录、History、账目、可编辑 Settings 持久化至 PostgreSQL；素材存私有 Storage。不得用 Vercel 本地文件、浏览器状态或硬编码作为业务持久化。环境变量仅用于部署、安全参数和必要引导配置。
5. **冻结核心。** quality/PROTECTED_BASELINE.json 中 11 项保护文件及原 SHA-256 基线不得擅自修改，不允许通过更新哈希绕过检查。确需修改须明确批准、独立审核及全量回归。
6. **CMMI 过程。** Level 3：需求、架构、变更、代码审核、测试与发布规范；Level 4：实际 API P95、错误率、幂等、跨租户泄漏、变更失败率等指标；Level 5：根因、预防措施、验证与持续优化。不得宣称正式 CMMI 认证或尚无证据的目标达标。
7. **版本及交付。** 修改业务代码必须递增 VERSION 并同步版本引用、环境变量、CHANGELOG、README、架构、接口及测试证据。说明文件单独修订不增加代码版本。按用户要求直接重写源码，不制作补丁式实现；交付源码提交记录、已核验访问链接及未验收清单。
8. **质量优先。** 有失败先定位并修复，重新执行验证；不得跳过测试、隐藏错误或把 Preview 当 Production。禁止伪造统计、任务、付款和登录结果。任何重大变更必须有回滚及独立评审。

详见 [CMMI 工程规范](docs/cmm-quality-manual.md)、[变更控制](quality/CHANGE_CONTROL.md)、[质量目标](quality/QUALITY_TARGETS.md)、[审核模板](quality/PR_TEMPLATE.md)。

## 5. Database / 环境变量 / 安全

当前 Supabase 项目 autojuben（vfyknsuhjgfkfkgzzpez），原有 001–008 已执行，另已应用 009 Gemini 和 010 Ark；新增表启用 RLS 并撤销 anon/authenticated 直接访问。历史迁移不能重复执行；新数据库按审查后的 001–005、007、008、独立 006 顺序初始化。现有库先备份并核对 migration history；只应用尚未执行的迁移。006 仅提供剧本分镜关系结构。

Vercel 使用 Supabase transaction pooler（6543），DATABASE_SSL_CA 配置官方根证书，严格验证 TLS。PostgreSQL 服务端访问具备较高权限，RLS 不能替代服务层租户授权和 SQL 过滤。用户会话经 Supabase Auth 验证后在 PG 保存哈希，HTTPS 使用 HttpOnly Secure Cookie。

| 变量 | 归属 |
|---|---|
| DATABASE_URL、SUPABASE_SECRET_KEY、ENCRYPTION_KEY、CRON_SECRET | 服务端 Secret |
| DATABASE_SSL_CA | 服务端官方 CA PEM |
| SUPABASE_URL、SUPABASE_PUBLISHABLE_KEY | 服务端 Supabase 配置 |
| VITE_SUPABASE_URL、VITE_SUPABASE_PUBLISHABLE_KEY | 允许浏览器使用的公开配置 |
| PUBLIC_ORIGIN、APP_VERSION、SUPABASE_STORAGE_BUCKET | 部署配置 |
| PLATFORM_ADMIN_EMAILS | 已验证 root 管理员邮箱 |
| VIDEO_API_BASE_URL、VIDEO_API_ALLOWED_ORIGINS、MOCK_VIDEO_PROVIDER、ALLOW_INSECURE_VIDEO_HTTP | 供应商安全及运行配置 |

完整变量定义参阅 [.env.example](.env.example)。不得记录 Secret 值。最近检查 APP_VERSION 仍为 0.6.2，需同步；PLATFORM_ADMIN_EMAILS 尚未设置。加密/Cron 密钥已配置但安全生成与轮换仍待验证。Preview 与 Production 当前共用数据库配置，正式联调前隔离测试环境。私有 Storage bucket、Cron、真实供应商 HTTPS 尚待验收。保持 MOCK_VIDEO_PROVIDER=true、ALLOW_INSECURE_VIDEO_HTTP=false，真实支付关闭；不得以 HTTP 发送生产视频卡密。

## 6. 开发、测试、部署

Node.js 22.x，项目根目录：

```bash
npm install
npm run quality
npm run typecheck
npm test
npm run build:web
```

Vercel Framework=Vite，Root=./，Output=apps/web/dist；Build Command=`npm run quality && npm run typecheck && npm test && npm run build:web`。GitHub CI 与 Vercel 均执行质量门禁。锁文件尚未提交，完成后改为 npm ci 以保证依赖可复现。

| 验证项 | v0.6.4 实测 |
|---|---|
| Architecture / Security / API 静态质量门禁 | 426 PASS |
| GraphQL 旧接口映射检查 | 63 PASS |
| Protected baseline | 11/11 PASS |
| API tests | 51/51 PASS |
| Web tests | 2/2 PASS |
| TypeScript、CI、Vite build | PASS |
| /healthz | HTTP 200；SELECT 1；version 0.6.4 |
| /auth/me 未登录 | HTTP 200；user:null |
| /app、/admin | HTTP 200；HTML 入口交付，非登录验收 |
| 初始 JS Bundle（未压缩） | 686.03 → 539.79 kB，约下降 21.3%；仍大于 500 kB 告警 |

代码测试来源：[Commit 090aa6f](https://github.com/geebeesniper/AutoJuben/commit/090aa6f4162de941d518ad3ebf4c911936d74942)、[CI run](https://github.com/geebeesniper/AutoJuben/actions/runs/46553479153)、[代码部署](https://vercel.com/groundcmd/autojuben-saas/FLjfFpwB5cBni8xQ8T43kRgGA5UP)。最新已核验文档部署：[Vercel](https://vercel.com/groundcmd/autojuben-saas/GgSCbmcpj6kGRrTxDpnQRHkMmtWU)。详细证据见 [VALIDATION_RESULTS.md](quality/VALIDATION_RESULTS.md)。

v0.6.7 本次实测：496 静态检查、63 旧接口映射、11 冻结哈希、59 API + 2 Web 测试、CI/Vercel 全部通过。详细证据见 [VALIDATION_RESULTS.md](quality/VALIDATION_RESULTS.md)。前文 v0.6.4 表为历史对比，不代表 v0.6.7 测试数量。

## 7. 未完成事项与 Production 验收

- Customer 与 Admin 独立账号创建、真实登录、密码重置及权限矩阵。
- 双租户数据库读写隔离、真实配置保存与重新登录后读回、Help Desk 与内部消息隔离。
- Storage 私有桶、签名上传、Cron 及队列；真实上游 HTTPS、Gemini/Seedance 工作流；Stripe 测试支付/退款/积分核对。
- 完成剧本、分集、镜头、分镜、Prompt 版本、导演及编辑工作流；不能将数据库表当成业务完成。
- Admin 后端、Launcher、Provider 等剩余历史模块的原处重构；完整浏览器回归、依赖锁文件、独立代码审核。
- 环境版本同步、部署配置核验、备份恢复和 Production 发布审批。

当前无 Production 验收结论。回滚应用源码使用已验证的历史 Vercel 部署，禁止随意删除已应用的数据库迁移或数据。支付与真实生成只有在安全、授权、联调及计费验证完成后才能开启。

## 8. 配套说明 / Documentation

| 文档 | 用途 |
|---|---|
| [architecture.md](docs/architecture.md) | 当前架构、模块归属、OOP 与安全 |
| [中文版部署指南](docs/中文版-部署指南.md) | 中文部署与验收 |
| [English deployment](docs/deploy-vercel-supabase-v0.6.md) | 英文部署 |
| [API protocols](docs/api-protocols.md) / [OpenAPI](docs/openapi.json) | 三种 API 契约 |
| [151 integration](docs/151_9tu_api_integration.md) | 原供应商接口资料；不代表真实联调成功 |
| [Payment security](docs/payment-security.md) | Stripe 安全与账目验收 |
| [Operator deployment](docs/operator-deploy-contract.md) | 运维及回滚 |
| [CMMI manual](docs/cmm-quality-manual.md) | 工程过程规范 |
| [Change control](quality/CHANGE_CONTROL.md) / [Protected baseline](quality/PROTECTED_BASELINE.json) | 原处修改、冻结文件及审批 |
| [Quality targets](quality/QUALITY_TARGETS.md) / [Validation](quality/VALIDATION_RESULTS.md) | 定量目标及实测结果 |
| [EXE parity](docs/exe-reconstruction-and-parity.md) | 原程序证据及限制 |
| [CHANGELOG](CHANGELOG.md) | 版本演进 |

历史 README-v0.3.0、README-v0.4.0、mvc-architecture-v0.5.0 仅用于追溯，不得作为当前部署操作指南。当前 README 是项目入口说明，详细规范由对应唯一文档负责，避免多个相互矛盾的维护版本。
