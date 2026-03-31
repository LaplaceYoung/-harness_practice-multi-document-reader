# Competitive Response v3 Execution Plan

## Goal

将竞品洞察转化为 Reader Atelier 下一阶段并行可执行任务。

## Parallel Task Allocation (Main Agent -> Subagents)

### Task A: Search & Navigation Core

- Owner: Worker A
- Scope:
  - 单文档搜索（关键字、上一条/下一条、命中计数）
  - 跨文档搜索入口（sidebar result list）
- Files (expected):
  - `src/app.ts`
  - `src/styles.css`
  - `tests/*`（新增交互或状态单测）
- Verification:
  - `npm run lint`
  - `npm run test`
  - Playwright smoke: 打开 3+ 文档后能跨文档检索并跳转

### Task B: Session Persistence & Bookmarks

- Owner: Worker B
- Scope:
  - 最近文件、会话恢复（localStorage）
  - 书签与阅读进度（至少 per-file）
- Files (expected):
  - `src/app.ts`
  - `src/lib/*`
- Verification:
  - 刷新后恢复会话
  - 书签可新增/跳转/删除

### Task C: Parser Plugin Boundary + Fixtures

- Owner: Worker C
- Scope:
  - 提炼解析器注册机制（降低 switch 耦合）
  - 增加 structured format fixtures（json/toml/yaml/ini/properties）
- Files (expected):
  - `src/parsers.ts`
  - `src/lib/*`
  - `tests/*`
- Verification:
  - parser route 单测覆盖率提升
  - 新格式回归测试稳定通过

### Task D: Competitive Tracking Automation

- Owner: Worker D
- Scope:
  - 每月竞品变化跟踪模板（新增 feature/定价/平台变化/风险/建议动作）
  - 写入 docs artifact 模板
  - 固化 runbook 的来源优先级、证据标准、执行节奏
- Files (expected):
  - `docs/artifacts/templates/competitive-monthly-review.md`
  - `docs/runbooks/competitive-tracking.md`
  - `docs/artifacts/YYYY-MM-competitive-review.md`（每月产出路径）
- Executable commands:
  - `Copy-Item docs/artifacts/templates/competitive-monthly-review.md docs/artifacts/2026-04-competitive-review.md`
  - `rg "Evidence URL" docs/artifacts/2026-04-competitive-review.md`
- Verification:
  - 模板可直接用于下一次竞品扫描
  - runbook 明确 source priority + evidence standard + cadence

## Integration Gate (Main Agent)

1. 合并各任务改动并处理冲突。
2. 统一运行：
   - `npm run lint`
   - `npm run test`
   - `npm run build`
3. Playwright E2E smoke（关键路径）。
4. 更新 `feature-list.json` 与 `progress-log.md`。

## Definition of Done (v3 planning phase)

- 调研报告已完成并可追溯。
- 并行任务拆分完成并具备可执行验收标准。
- 已准备进入 v3 功能实现阶段。
