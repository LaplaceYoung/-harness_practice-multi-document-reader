# 多文档轻量阅读器竞品界面与功能调研（v16）

## Metadata

- Date: 2026-03-29
- Scope: desktop-first multi-document lightweight readers
- Method: official-source-first web search + dual-subagent cross review

## 1) 官方来源事实（Search Layer）

### Adobe Acrobat

- Adobe 在 AI 文档页将 `AI Assistant` 与 `PDF Spaces` 作为核心入口，并强调可跨多个文档协同问答与信息提取。  
  Source: [Adobe Generative AI for PDF](https://www.adobe.com/acrobat/generative-ai-pdf.html)
- Acrobat 帮助文档中，标注/高亮/评论是标准阅读工作流的一部分。  
  Source: [Add comments in PDFs with highlights, sticky notes, or a typewriter](https://helpx.adobe.com/acrobat/desktop/share-and-review-documents/review-documents/add-markups.html)

### Foxit PDF Reader

- Foxit Reader 首页将 `AI Assistant` 直接放在能力介绍区。  
  Source: [Foxit PDF Reader](https://www.foxit.com/pdf-reader/)
- 版本历史显示其持续迭代阅读操作细节（如书签管理、朗读、视图与工具栏可见性控制）。  
  Source: [Foxit Reader Version History](https://www.foxit.com/pdf-reader/version-history.html)

### SumatraPDF

- Sumatra 明确主打轻量与多格式支持（PDF、EPUB、MOBI、XPS、DjVu、CHM、CBZ/CBR 等）。  
  Source: [Supported document formats](https://www.sumatrapdfreader.org/docs/Supported-document-formats)

### Okular

- Okular 官网强调左侧内容面板（目录/缩略图/书签/评论）与注释、签名能力。  
  Source: [Okular](https://okular.kde.org/)

### Zotero 7

- Zotero 7 的阅读器强调 sidebar + tabs 的导航结构，并把 PDF/EPUB/snapshot 阅读器工作流统一化。  
  Source: [Zotero 7 Blog](https://www.zotero.org/blog/zotero-7/), [Zotero 7 Changelog](https://www.zotero.org/support/7.0_changelog)

### PDFgear

- PDFgear 导航文档公开了缩略图/书签导航、单双页视图、夜间模式、自动滚动、幻灯片模式等阅读控制。  
  Source: [Navigate PDF](https://www.pdfgear.com/windows-user-guide/navigate-pdf.htm)

## 2) 竞品界面与功能模式（可迁移结论）

| 模式 | 代表产品 | 来源事实 | 对本项目的推断（Inference） |
|---|---|---|---|
| AI 入口前置 | Adobe, Foxit | 顶层能力区直接出现 AI Assistant / PDF Spaces | 未来要有可见 AI 入口，但应先完成阅读基础闭环，避免“入口先有、内容能力不足” |
| 左侧导航栈（目录/缩略图/书签） | Okular, PDFgear, Zotero | 官方文档与官网都强调 sidebar 导航层 | 阅读区之外最关键的是“定位效率”，导航层应分阶段补齐 |
| 阅读控制细粒度（视图/主题/自动滚动） | PDFgear, Foxit | 单双页、夜间、自动滚动在读者控制中高频出现 | 我们应补齐轻量控制，不先上重资产功能 |
| 极致轻量与广格式并存 | Sumatra | 支持多格式且强调轻量 | 我们的差异化仍应坚持“小而快”，避免直接重资产办公套件化 |

## 3) 双子智能体审计融合

### 子智能体 A（Singer）主结论

- P0 候选：Outline、缩略图导航、PDF 首开优化、批注模型。
- P1 候选：阅读视图模式、主题模式、自动滚动、AI 壳层入口。

### 子智能体 B（Carson）挑战结论

- 挑战点：批注与缩略图在当前阶段被高估，可能拖慢“轻量阅读器”核心目标。
- 强化点：`PDF 首开体验` 与 `Recent Files 可重开闭环` 更应优先。
- 新增点：跨文档搜索应提供 `indexed x/y` 覆盖率可见性，避免“漏检无提示”。

### 融合优先级（主智能体裁决）

#### P0（下一迭代立即落地）

1. PDF 首开可用性优化（先快开后补全，而非全量阻塞）。
2. Recent Files 可重开闭环（重启后可点击重开 + 缺失文件友好提示）。
3. 跨文档搜索覆盖率可见化（`indexed x/y` + 结果可直达）。

#### P1（P0 稳定后）

1. Outline MVP（先 Markdown/PDF，暂不做全格式统一）。
2. 阅读视图与主题控制（single/double + paper/sepia/dark）。
3. 自动滚动 MVP（速度档 + 手动交互即暂停）。

#### P2（长期）

1. 缩略图导航（以性能预算为前提）。
2. 批注与高亮（锚点模型、持久化、跨格式映射）。
3. AI 深度能力（从壳层入口扩展到可执行阅读工作流）。

## 4) 反馈循环（Harness Subagent Loop）

1. 主智能体实现：按 contract 做最小可逆补丁与测试。
2. 子智能体验收：黑盒执行验收脚本，至少 1 个反例场景（失败路径）。
3. 回归门禁：固定回归集 + 质量门（lint/test/build，桌面场景加打包校验）。
4. 文档闭环：feature-list 与 progress-log 必须附证据同步更新。

## 5) 下一步执行指令（v17 候选）

- Candidate A: `recent-files-reopen-v17`
- Candidate B: `cross-doc-index-coverage-v17`
- Candidate C: `pdf-fast-open-staged-readiness-v17`

建议先执行 Candidate A + B，先保证用户可感知可用性，再进入 PDF 首开深优化。