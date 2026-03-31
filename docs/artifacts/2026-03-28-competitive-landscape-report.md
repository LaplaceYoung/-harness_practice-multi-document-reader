# 多文档轻量阅读器竞品调研报告（2026-03-28）

## 1. 调研目标

- 对“本地多文档阅读器”同类产品做市场扫描。
- 找到 `Reader Atelier` 在功能、体验、性能、商业化上的差距。
- 输出下一轮可执行任务拆分（适配 harness 多智能体并行）。

## 2. 样本与证据来源

本报告优先使用官方产品页/官方文档：

- Adobe Acrobat features: https://www.adobe.com/acrobat/features.html
- Adobe Acrobat desktop updates: https://helpx.adobe.com/acrobat/desktop/whats-new/whats-new-acrobat-desktop.html
- Foxit PDF Reader: https://www.foxit.com/pdf-reader/
- Foxit Reader version history: https://www.foxit.com/pdf-reader/version-history.html
- SumatraPDF supported formats: https://www.sumatrapdfreader.org/docs/Supported-document-formats
- Okular official site: https://okular.kde.org/
- ONLYOFFICE Desktop Editors: https://www.onlyoffice.com/desktop
- ONLYOFFICE Desktop Editors overview: https://api.onlyoffice.com/docs/desktop-editors/get-started/overview/
- WPS Tech Specs: https://www.wps.com/tech-specs/
- Xodo Free PDF Reader: https://xodo.com/pdf-studio/free-pdf-reader
- PDF-XChange Editor features: https://www.pdf-xchange.com/product/pdf-xchange-editor/features-group/89/features
- File Viewer Plus supported formats: https://fileviewerplus.com/support/supported_file_formats

## 3. 市场分层（结论）

1. PDF+AI 办公平台型（Adobe/Foxit）
- 重点是 PDF 全流程 + AI 助手 + 企业协作，不是轻量阅读。

2. 轻量多格式阅读型（SumatraPDF/Okular）
- 强调打开快、支持格式广、离线稳定；界面与高级工作流相对朴素。

3. 办公套件兼容型（ONLYOFFICE/WPS）
- 覆盖 Office 主流格式，协作能力强，但应用体量与复杂度更高。

4. “万能查看器”型（File Viewer Plus）
- 以极广格式覆盖为卖点，定位偏工具集合。

## 4. 竞品要点对比

| 产品 | 定位 | 公开能力证据 | 对我们的启示 |
|---|---|---|---|
| Adobe Acrobat | PDF 平台 + AI | 官方页明确“AI Assistant / PDF Spaces”，并在更新页持续强化 AI 能力 | 用户会把“文档阅读”与“AI理解/提炼”绑定 |
| Foxit Reader | PDF 阅读器 + AI 插件能力 | 官方 Reader 页写明 AI Assistant，版本历史出现朗读/自动书签等 | 阅读器基础能力（目录/朗读/书签）是高频刚需 |
| SumatraPDF | 极致轻量多格式阅读 | 官方支持页列出 PDF/EPUB/MOBI/CHM/XPS/DjVu 等 | “快 + 小 + 稳”是差异化护城河 |
| Okular | 通用文档阅读器 | 官网写明支持 PDF/EPub/DjVu/MD，并有内容面板/注释等能力 | 多格式之外，导航与标注同样关键 |
| ONLYOFFICE Desktop | 本地 Office 套件 | 官方描述为离线桌面套件，支持 DOCX/ODT/XLSX/ODS/PPTX/ODP | 强兼容路线会自然走向“重应用” |
| WPS Office | 办公套件 + PDF | 技术规格页列出 Writer/Sheet/Presentation/PDF 多格式支持 | 用户对 Office/PDF 互操作有强预期 |
| Xodo Reader | 跨平台 PDF 阅读 | 官方页写明 Win/macOS/Linux，含注释/表单/搜索/云盘接入 | 阅读器的“注释+搜索+存储连接”体验重要 |
| File Viewer Plus | 超多格式查看工具 | 官方支持页标注 400+ 格式并含编辑/转换能力矩阵 | 广覆盖是卖点，但复杂度与维护成本同步上升 |

## 5. 对 Reader Atelier 的差距判断

### 已有优势

- 本地优先、无需后端即可读取多类文档。
- 解析策略轻量（按需解析 + 缓存回收）。
- 已支持结构化文本（json/toml/yaml/ini/properties）阅读。

### 主要差距（按影响排序）

1. 缺统一“检索与导航层”
- 缺文档内搜索、跨文档搜索、结果跳转与命中高亮。

2. 缺“持续阅读”能力
- 缺最近文件、会话恢复、阅读进度/书签持久化。

3. 缺“阅读增益”能力
- 缺朗读（TTS）、注释/高亮、导出阅读摘要。

4. 多格式策略仍偏“展示”，缺“插件化扩展协议”
- 后续再加 EPUB/MOBI/PPTX 时，当前解析层耦合会升高。

## 6. 下一轮策略建议（V3）

1. 先做“阅读器核心闭环”
- 搜索（单文档+跨文档） + 书签 + 会话恢复。

2. 再做“阅读体验增强”
- TTS 朗读、统一注释模型（至少文本/区域高亮）。

3. 最后做“格式扩展工程化”
- 解析器插件协议 + fixture 回归体系 + 性能基准。

## 7. 任务分配输入（给主智能体）

- 并行任务 A（搜索与导航）
- 并行任务 B（会话持久化与书签）
- 并行任务 C（解析器插件化与测试资产）
- 并行任务 D（竞品跟踪自动化与月报）

详见执行计划：`docs/exec-plans/active/2026-03-28-competitive-response-v3.md`

## 8. 风险说明

- 竞品功能描述来自官方页面公开信息，具体付费边界和区域可用性可能随版本/地区变化。
- 上述“差距判断”属于基于证据的产品推断，不等同于完整商业可行性结论。
