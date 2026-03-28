# Harness 架构下的长时间工作 Agent 实现指南

## 1. 这份文档解决什么问题

这份文档说明如何在一个代码仓库里实现“可以持续工作很多小时、跨多个会话仍能稳定推进”的 Agent 系统。

重点不是“让模型更聪明”，而是把下面这些东西工程化：

- 任务拆分
- 上下文组织
- 会话启动
- 验证闭环
- 长任务交接
- 失败恢复

如果这些基础设施没有设计好，长时间工作 agent 很快就会出现四类问题：

- 一次做太多，最后上下文失控
- 过早宣布完成
- 没做端到端验证就把功能标为完成
- 新会话每次都要重新摸索如何启动项目

## 2. 长时间工作 Agent 的核心原理

### 2.1 人负责约束，Agent 负责执行

长时间工作 agent 不是“把一个大目标直接丢给模型”。正确做法是：

- 人类定义目标、边界、质量标准
- Agent 在这些约束下分阶段执行
- 每一阶段都必须留下可检查的文件和验证证据

这就是 harness 的本质：把 Agent 放进一个有规则、有反馈、有恢复能力的系统里。

### 2.2 仓库是唯一可信的工作记忆

对长任务来说，聊天记录不是可靠的状态存储。真正可靠的是仓库里的版本化文件。

原因很直接：

- 聊天上下文会溢出
- 会话会中断
- 不同 agent 之间无法稳定共享隐性记忆
- 只有文件能被新会话重新读取、被 git 追踪、被自动检查

所以在 harness 架构里，所有关键状态都应落到仓库文件中，而不是停留在对话里。

### 2.3 长任务必须拆成多角色

一个 Agent 同时做规划、编码、验收，通常会过于乐观。更稳的模式是角色分离：

- `Initializer`：第一次建好运行环境和启动脚本
- `Planner`：把短 prompt 展开成高层规格和执行方向
- `Generator`：按契约实现一个小块功能
- `Evaluator`：独立运行验证并给出通过/失败结论

至少要保证“实现者”和“验收者”不是同一个判断闭环。

## 3. 推荐仓库布局

当前仓库已经按这个思路组织，核心布局如下：

```text
F:\harness_test
├── AGENTS.md
├── ARCHITECTURE.md
├── DESIGN.md
├── FRONTEND.md
├── PLANS.md
├── PRODUCT_SENSE.md
├── QUALITY_SCORE.md
├── RELIABILITY.md
├── SECURITY.md
├── .codex/
│   ├── harness.config.toml
│   └── skills/
├── docs/
│   ├── harness-engineering/
│   ├── design-docs/
│   ├── product-specs/
│   ├── contracts/
│   ├── artifacts/
│   ├── exec-plans/
│   ├── runbooks/
│   ├── references/
│   └── generated/
├── mcp/
└── scripts/
```

这个布局的目标是把“入口、规则、状态、执行、验证、恢复”分层存放，避免所有内容堆到一个大文档里。

## 4. 每个关键文件和目录的作用

### 4.1 仓库根目录文件

`AGENTS.md`

- 会话入口
- 只放短规则和导航
- 告诉新会话“先读什么、去哪里找细节”

`ARCHITECTURE.md`

- 定义整个 harness 的架构
- 说明有哪些角色、如何协作、为什么这样设计
- 适合写拓扑、上下文策略、验收模型

`DESIGN.md`

- 记录整体设计原则
- 说明工程风格、信息组织方式、偏好的设计取舍

`PLANS.md`

- 规定什么任务需要写计划
- 规定计划与 contract 的关系
- 约束长任务必须先定义“这一轮到底做什么”

`RELIABILITY.md`

- 定义“什么时候算真的修好”
- 记录长时间工作常见失败模式与防范办法

`QUALITY_SCORE.md`

- 定义质量评分维度
- 给 evaluator 提供统一判断标准

`SECURITY.md`

- 记录最小安全边界
- 防止 agent 在长任务中引入越权、密钥泄露、边界不清的问题

### 4.2 `.codex/`

`.codex/harness.config.toml`

- 项目级 harness 配置
- 定义当前仓库采用什么执行模式
- 约束 context 策略、artifact 位置、feature list 位置、progress log 位置

`.codex/skills/`

- 存放仓库自己的技能
- 这些技能不是业务逻辑，而是工作流逻辑，比如 orchestrator、review、garbage collection

### 4.3 `docs/`

`docs/harness-engineering/`

- 解释方法论
- 记录 OpenAI / Anthropic 等文章抽象出来的可复用模式

`docs/design-docs/`

- 存工程理念和设计理由
- 适合写不会频繁变化但会影响很多实现的内容

`docs/product-specs/`

- 存产品层面的需求
- 这里描述用户想要什么，不描述细枝末节实现

`docs/contracts/`

- 存本轮执行契约
- contract 的作用是把“高层需求”转成“这一轮 generator 要交付什么”
- 这里还放 `feature-list.json`

`docs/contracts/feature-list.json`

- 用结构化 JSON 跟踪功能是否真正通过
- 比自由文本更适合 agent 读取和更新
- 长任务最好一次只推动一个 feature 从 `false` 变成 `true`

`docs/artifacts/`

- 存交接工件
- 用于跨会话恢复、generator 与 evaluator 交接、reset 后恢复上下文

`docs/artifacts/progress-log.md`

- 记录每次工作完成了什么、验证了什么、下一步是什么
- 让新会话能快速进入状态

`docs/exec-plans/`

- 存实现计划
- `active/` 存当前进行中的计划
- `completed/` 存完成后的计划和证据
- `tech-debt-tracker.md` 存技术债

`docs/runbooks/`

- 存操作手册
- 比如会话启动清单、发布检查清单、恢复步骤

`docs/references/`

- 存稳定参考资料，方便 agent 按需读取

`docs/generated/`

- 存自动生成的参考工件
- 比如 schema、API 快照、生成索引

### 4.4 `mcp/`

`mcp/servers.example.toml`

- 提供 MCP 配置模板
- 告诉仓库需要哪些外部能力，例如浏览器、文件系统、评审工具

`mcp/README.md`

- 说明哪些配置可以提交，哪些本地私有配置不能提交

### 4.5 `scripts/`

`scripts/setup-harness.ps1`

- 把项目的 skill 和 MCP 配置追加到 Codex 全局配置

`scripts/check-harness-structure.ps1`

- 做结构完整性检查
- 确保关键文件没有缺失

`scripts/init.example.sh`

- 这是 initializer 的产物模板
- 它不是业务代码，而是“后续 coding session 如何启动环境和做最小 smoke test”的脚本骨架

## 5. 长时间工作 Agent 是怎么运转的

推荐按下面这个闭环运行。

### 5.1 第一次启动：Initializer 阶段

目标是建立后续工作环境，而不是直接开始做大功能。

要做的事情：

- 建立仓库结构
- 建立启动脚本
- 建立 session start checklist
- 建立 progress log
- 建立 feature list
- 配好 MCP 和项目级 skill

产物就是：

- `scripts/init.example.sh`
- `docs/runbooks/session-start-checklist.md`
- `docs/artifacts/progress-log.md`
- `docs/contracts/feature-list.json`

### 5.2 每次新会话启动

每次新 coding session 都走同一个启动流程：

1. 确认当前工作目录
2. 读取 `AGENTS.md`
3. 读取 `docs/artifacts/progress-log.md`
4. 读取 `docs/contracts/feature-list.json`
5. 查看最近 git 历史
6. 运行 `init.sh` 或项目启动脚本
7. 先做一次最小 smoke test
8. 只选择一个尚未通过的 feature 开始工作

这里的重点是：先确认环境和状态是对的，再开始改代码。

### 5.3 Planner 阶段

Planner 不应该直接写大量实现细节，而应该输出：

- 本轮目标
- 范围与非目标
- 风险
- 要实现的一个 feature chunk
- 要用什么验证方法证明完成

这些内容落到：

- `docs/product-specs/`
- `docs/exec-plans/active/`
- `docs/contracts/active/`

### 5.4 Generator 阶段

Generator 的职责是按 contract 实现一个边界明确的小块。

约束：

- 一次只做一个 feature chunk
- 改动尽量小
- 每次都要留下可验证证据
- 完成后必须更新 progress log

Generator 不应自行宣布项目完成。

### 5.5 Evaluator 阶段

Evaluator 独立于 Generator。

它负责：

- 跑功能验证
- 跑 UI / API / smoke 检查
- 按质量维度打分
- 决定当前 chunk 是否通过

如果 evaluator 不通过，就回到 generator 继续修，而不是口头解释“应该已经好了”。

## 6. 为什么要用 contract、feature list、progress log

### 6.1 Contract

contract 用来回答：“这一轮到底做什么，做到什么程度才算完成？”

如果没有 contract，长任务就会出现范围漂移，agent 容易一次做太多，最后既没有完成，也没有可检查边界。

### 6.2 Feature List

feature list 用结构化 JSON 记录功能状态。

优点：

- agent 好读取
- 便于脚本处理
- 可以把“是否通过”收敛成明确状态
- 避免一段长 prose 被不同 session 解释出不同结论

### 6.3 Progress Log

progress log 解决的是“下一个会话怎么接上来”。

最小要记录：

- 做了什么
- 验证了什么
- 还剩什么
- 当前主要风险是什么

如果没有 progress log，每个新会话都会重复探索，成本很高。

## 7. Compaction 和 Reset 怎么选

这两个概念必须区分。

`compaction`

- 适合当前 session 仍然连贯
- 只是上下文变长，需要压缩
- 工作主线没丢失

`reset`

- 适合上下文已经污染
- agent 出现过早收尾、目标漂移、反复循环、运行状态不清
- 需要用全新会话重新开始

关键规则：

- reset 之前必须写 handoff artifact
- 没有交接工件的 reset，等于丢状态

## 8. 怎么在这个仓库里开始

### 8.1 第一步：配置本地 harness

在仓库根目录运行：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\setup-harness.ps1
```

这一步会把项目级 skill 和 MCP 配置写入本机 Codex 配置。

### 8.2 第二步：检查仓库结构

运行：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\check-harness-structure.ps1
```

预期结果：

```text
Harness structure check: PASS
```

### 8.3 第三步：阅读启动入口

按这个顺序读：

1. `AGENTS.md`
2. `ARCHITECTURE.md`
3. `docs/artifacts/progress-log.md`
4. `docs/contracts/feature-list.json`
5. `docs/runbooks/session-start-checklist.md`

### 8.4 第四步：初始化实际项目启动脚本

把 `scripts/init.example.sh` 改成真实项目可运行的版本。

至少要包含：

- 启动依赖服务
- 等待健康检查
- 执行一次最小 smoke test

如果这一步没有完成，后续每个 coding session 都会重新摸索如何启动项目，长任务会明显退化。

### 8.5 第五步：创建第一份真实 contract

在 `docs/contracts/active/` 下创建本轮 contract。

内容至少包含：

- 这轮只做哪个 feature
- 不做什么
- 怎么验证
- evaluator 的通过阈值是什么

### 8.6 第六步：开始单 feature 循环

每轮都做下面这个最小闭环：

1. 从 `feature-list.json` 挑一个 `passes=false` 的项目
2. 写或更新 contract
3. generator 实现
4. evaluator 验证
5. 更新 `progress-log.md`
6. 通过后再更新 feature 状态

## 9. 实施时最容易犯的错误

### 9.1 把 AGENTS.md 写成百科全书

错误原因：

- 入口文档太长会挤占上下文
- 内容越多越难维护

正确做法：

- `AGENTS.md` 只做地图
- 细节放到 `docs/`

### 9.2 没有独立 evaluator

错误原因：

- generator 很容易高估自己的完成度

正确做法：

- 独立验证
- 至少要有明确的通过/失败门槛

### 9.3 没有 progress log

错误原因：

- 新会话只能靠猜

正确做法：

- 每轮结束时写结构化进度日志

### 9.4 一次推太多 feature

错误原因：

- 范围失控
- 验证变得模糊

正确做法：

- 一次只推进一个 feature chunk

### 9.5 没有 init 脚本

错误原因：

- 每次都要重新找启动命令、端口、依赖、健康检查

正确做法：

- 初始化阶段就把启动与 smoke 路径固化成脚本

## 10. 最小可执行落地建议

如果你要把这个架构真正用于一个新项目，最小落地顺序应该是：

1. 先写 `AGENTS.md`、`ARCHITECTURE.md`
2. 再建 `docs/contracts/`、`docs/artifacts/`
3. 再补 `feature-list.json`、`progress-log.md`
4. 再写 `init.sh`
5. 再配置 `playwright`、`filesystem`、评审类 MCP
6. 最后才开始让 generator 做真实 feature

顺序不能反过来。没有启动和恢复基础设施，长时间工作 agent 只会越来越不稳定。

## 11. 你现在这个仓库已经具备什么

当前仓库已经具备：

- harness 基础结构
- 长任务 contract 目录
- handoff artifact 目录
- progress log
- feature list
- session start checklist
- init script 模板
- 项目级 harness 配置
- 结构检查脚本

当前还需要你根据真实业务继续补的，是项目专用内容：

- 把 `init.example.sh` 变成真实可运行的 `init.sh`
- 把 `feature-list.json` 从示例条目换成真实功能项
- 在 `docs/contracts/active/` 中写第一份真实 contract
- 把 evaluator 的验证脚本绑定到你的实际 UI / API / build 流程

## 12. 一句话总结

长时间工作 agent 能不能跑起来，决定因素不是模型会不会写代码，而是仓库里有没有一套能让它持续启动、持续验证、持续交接、持续恢复的 harness 结构。
