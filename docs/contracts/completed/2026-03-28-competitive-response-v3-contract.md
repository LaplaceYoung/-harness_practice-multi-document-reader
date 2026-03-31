# Contract: Competitive Response v3

## Scope

- 基于外部竞品调研，形成可执行差距报告。
- 将报告转化为多智能体并行任务分配。
- 产出 active exec plan，并定义每个任务的验证门槛。

## Non-Goals

- 本轮不直接交付全部功能实现。
- 不引入后端服务改造。

## Deliverables

- `docs/artifacts/2026-03-28-competitive-landscape-report.md`
- `docs/exec-plans/active/2026-03-28-competitive-response-v3.md`
- `docs/contracts/feature-list.json` 中新增 v3 tracking 条目
- `docs/artifacts/progress-log.md` 追加本轮执行记录

## Verification

- 报告包含可追溯外部来源链接。
- 任务分配包含 owner、范围、验证命令、完成定义。
- harness 结构检查通过。

## Failure Conditions

- 报告结论无来源或无法追溯。
- 任务分配不可执行（缺少验收条件）。

## Risks

- 竞品公开页面更新快，结论有时效性。
- 某些付费边界难以从公开页面完整确认。
