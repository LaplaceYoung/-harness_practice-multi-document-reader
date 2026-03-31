# Reader Atelier

[English README](./README.md)

Reader Atelier 是一个多文档桌面阅读器，但这个仓库不只是在交付一个应用。它同时演示了如何用 harness 工程架构持续完成一个真实产品：应用本身、打包链路、合同文档、执行计划、验证记录，全部放在同一个可追踪仓库中。

## 产品能力

- 本地文档阅读：`pdf`、`doc`、`docx`、`rtf`、`md`、`txt`、`html`、`xhtml`、`xml`
- 电子书模式：`epub`、`mobi`、`azw3`、`fb2`、`cbz`、`cbr`、`xps`、`djvu`、`djv`
- 结构化文本：`json`、`toml`、`yaml`、`yml`、`ini`、`properties`
- 表格文件：`xlsx`、`xls`、`ods`、`csv`、`tsv`
- 图片文件：`png`、`jpg`、`jpeg`、`webp`、`svg`、`gif`
- 主阅读区优先布局、专注模式、阅读档位、最近文件重开、书签、跨文档搜索
- 同时支持 Electron 与 Tauri 打包

## 这个项目如何使用 Harness 架构

本项目不是“让 AI 写点代码”这么简单，而是把代理协作放进一套可验证、可交接、可持续迭代的工程系统里：

- [`AGENTS.md`](./AGENTS.md)：定义操作循环、约束和仓库上下文入口
- [`docs/contracts/`](./docs/contracts/)：每轮功能的合同文档，明确范围、非目标、验证方式、失败条件
- [`docs/exec-plans/`](./docs/exec-plans/)：把每轮任务拆成边界清晰的执行计划
- [`docs/artifacts/progress-log.md`](./docs/artifacts/progress-log.md)：记录完成内容、验证证据、风险和下一步
- [`scripts/check-harness-structure.ps1`](./scripts/check-harness-structure.ps1)：检查 harness 结构是否完整

对应的工作循环是明确的：

1. 先读仓库上下文，而不是依赖聊天记忆。
2. 先写或刷新合同与执行计划。
3. 只实现一个边界清晰、可回退的功能块。
4. 在声称完成之前，必须跑可执行验证。
5. 把结果、风险和后续任务写回制品文档。

## 技术栈

- 前端：Vite + TypeScript
- 桌面打包：Electron + Tauri
- 解析依赖：`mammoth`、`xlsx`、`jszip`、`yaml`、`smol-toml`、`marked`、`dompurify`

## 本地开发

```powershell
npm install
npm run dev
```

## 验证命令

```powershell
npm run lint
npm run test
npm run build
```

桌面打包：

```powershell
npm run build:electron
npm run build:tauri
```

安装包快速烟测：

```powershell
npm run smoke:packaged:quick
```

模板预览样例生成：

```powershell
npm run templates:generate
```

## 宣传页

仓库包含一个独立的 GitHub Pages 宣传页，位于 [`site/`](./site)。这个页面保持克制、浅底、细边框和大留白，刻意强调一点：Reader Atelier 是基于 harness 工程架构持续完成的产品，而不是一次性的演示稿。

## 仓库结构入口

- 应用源码：[`src/`](./src)
- Electron 运行时：[`electron/`](./electron)
- Tauri 运行时：[`src-tauri/`](./src-tauri)
- 模板样例：[`public/templates/`](./public/templates)
- Pages 工作流： [`.github/workflows/pages.yml`](./.github/workflows/pages.yml)
