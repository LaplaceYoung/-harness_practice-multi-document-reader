# Harness Engineering：定义-流程-实践

更新时间：2026-03-28

## A. 定义（Definition）

结合 OpenAI 官方实践与知乎系统综述，Harness Engineering 可定义为：

围绕 AI Coding Agent 设计“约束 + 上下文 + 验证 + 回收”的工程系统，使其在真实研发环境中稳定地产生可用、可维护结果。

要点：
- 目标不是单次产出，而是长期可持续的高吞吐交付。
- 瓶颈常在基础设施与流程设计，不在模型参数本身。
- 工程师职责上移：从“写代码”转为“设计环境与反馈回路”。

与相关概念关系：
- Prompt Engineering：优化单次指令表达。
- Context Engineering：优化“给模型看什么”。
- Harness Engineering：优化“系统如何稳定地让 Agent 持续做对事”。

## B. 流程（Process）

### B1. Phase 0：运行时真相对齐

目标：先保证环境可运行，再做功能。

检查项：
- 服务可启动，关键入口 200。
- 基础数据可解析。
- 最小 smoke 能跑通。

### B2. Phase 1：Context Architecture

目标：上下文“足够而不过载”。

做法：
- `AGENTS.md` 保持短小，作为目录地图（入口层）。
- 深度知识沉淀到 `docs/`，按主题分层。
- 计划与决策写入仓库并版本化。

### B3. Phase 2：Structured Execution

目标：把任务拆成可验证的最小闭环。

标准环：
1. 明确验收标准。
2. 生成执行计划。
3. Agent 实施。
4. 自动化验证（lint/test/build/UI）。
5. PR 反馈处理。
6. 达标后合并。

### B4. Phase 3：Observability + Evals

目标：让 Agent 读得到并判断得出。

能力面：
- UI：可自动导航/截图/快照（Playwright MCP）。
- 日志与指标：可查询并关联异常。
- 验证：通过脚本把“是否完成”转为机器可判定。

### B5. Phase 4：Entropy Control（Garbage Collection）

目标：控制 AI 生成代码随时间漂移。

做法：
- 将“黄金规则”编码成可执行检查。
- 定期 doc/code gardening。
- 小步持续偿还技术债，避免集中爆雷。

## C. 实践过程（Practice）

### C1. 日常操作节奏（建议）

- 开始前：读取 `AGENTS.md` + 相关计划。
- 开发中：每个任务都绑定验证证据。
- 提交前：必须有 lint/build/smoke 输出证据。
- 完成后：更新文档与约束，防止同类问题复发。

### C2. 角色分工（可由子 Agent 承担）

- Orchestrator：拆解任务、维护计划、调度子任务。
- Implementer：完成具体编码实现。
- Reviewer：做风险导向审查（行为回归/边界条件/测试缺口）。
- Garbage Collector：做文档与代码一致性回收。

### C3. 成功判据

- 可复现：任何结论都有命令与结果。
- 可审计：关键决策写入仓库。
- 可扩展：新增功能不依赖隐性人脑上下文。
- 可维护：质量漂移被持续抑制。

## D. 本仓库配置落地

已配置：
- `AGENTS.md`
- `.codex/harness.config.toml`
- `.codex/skills/harness-orchestrator/SKILL.md`
- `.codex/skills/harness-pr-review/SKILL.md`
- `.codex/skills/harness-garbage-collector/SKILL.md`
- `mcp/servers.example.toml`
- `scripts/setup-harness.ps1`

## E. 来源与边界

主来源：
- OpenAI 官方文章（2026-02-11）
- 知乎综述文章（2026-03-08）

说明：
- 本文中的“分层/支柱/流程”是对两文共同主题的工程化归纳，不是逐句复述。
