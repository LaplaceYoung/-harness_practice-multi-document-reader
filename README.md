# Harness Engineering Workspace

这个仓库已经按 Harness Engineering 的方式完成了最小可用配置，目标是让 Agent 在本地仓库中稳定、可验证、可持续地交付。

## 1) 定义（Definition）

Harness Engineering 不是“让模型更聪明”，而是“把约束、反馈、验证、回收机制工程化”，让 Agent 在真实软件生命周期里可控地工作。

核心判断：

* 瓶颈常常不在模型能力，而在工作流、上下文结构、验证闭环和运行环境。

* 人类角色从“手写代码”为主，转为“定义目标、设计约束、验证结果、维护系统”。

## 2) 流程（Process）

采用四段闭环：

1. `Context Architecture`：短 `AGENTS.md` 只做目录地图，知识放 `docs/`。
2. `Structured Execution`：计划 -> 实施 -> 自动验证 -> PR 反馈 -> 合并。
3. `Observability & Evals`：UI 可读、日志可查、指标可判，失败可复现。
4. `Entropy Control`：持续文档园艺 + 代码风格回收，防止 AI 漂移。

## 3) 实践（Practice）

已落地内容：

* `AGENTS.md`：会话常驻规则 + 目录索引。

* `ARCHITECTURE.md` / `DESIGN.md` / `PLANS.md`：架构、设计与执行基线。

* `QUALITY_SCORE.md` / `RELIABILITY.md` / `SECURITY.md`：质量、可靠性、安全基线。

* `docs/harness-engineering/definition-process-practice.md`：定义/流程/实践细化。

* `docs/harness-engineering/long-running-agent-guide.zh-CN.md`：中文长时间工作 agent 落地指南。

* `docs/design-docs/`、`docs/product-specs/`、`docs/runbooks/`：知识分层沉淀。

* `docs/contracts/`、`docs/artifacts/`：长时运行任务的契约与交接工件。

* `docs/contracts/feature-list.json`、`docs/artifacts/progress-log.md`：长时运行 agent 的特性进度与会话日志。

* `docs/exec-plans/active|completed|tech-debt-tracker.md`：执行状态与技术债治理。

* `docs/references/`、`docs/generated/`：稳定参考与生成工件。

* `.codex/skills/*`：3 个可复用 Harness 技能模板。

* `mcp/servers.example.toml`：MCP 服务器模板（Playwright/Gemini Review/FileSystem）。

* `mcp/README.md`：MCP 配置边界（模板可提交，本地敏感配置不提交）。

* `.codex/harness.config.toml`：项目建议技能与 MCP 清单。

* `scripts/setup-harness.ps1`：一键把项目 skills + MCP 追加到 `C:\Users\xiaoz\.codex\config.toml`（含备份、幂等）。

* `scripts/check-harness-structure.ps1`：结构完整性自检脚本。

* `scripts/init.example.sh`：初始化代理为后续 coding session 预留的启动模板。

## 4) 使用方式

1. 在仓库根目录运行：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\setup-harness.ps1
```

1. 重启 Codex 会话。
2. 以 `AGENTS.md` 为入口开始任务。
3. 结构自检（可选）：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\check-harness-structure.ps1
```

## 5) 参考来源

* OpenAI（2026-02-11）: [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/zh-Hans-CN/index/harness-engineering/)

* Anthropic（2026-03-24）: [Harness design for long-running application development](https://www.anthropic.com/engineering/harness-design-long-running-apps)

* 知乎（2026-03-08）: [Harness Engineering 深度解析：AI Agent 时代的工程范式革命](https://zhuanlan.zhihu.com/p/2014014859164026634)

