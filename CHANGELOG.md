# Changelog / 更新记录

## 0.1.0 — 2026-12-17

- Inspect one element, its ancestors and generated pseudo-elements. Capture scoped CSS declarations and computed values separately.
- Trace custom property references, nested fallbacks and potential cycles. Keep candidate definitions for review.
- Split layered box shadows and drop-shadow filters. Export Chinese analysis, CSS excerpts, JSON evidence, Figma notes and an offline comparison page.
- Include a GitHub button case study, a two-theme browser fixture and offline regression tests.

首版支持按元素提取样式、追踪变量、拆解阴影与生成五类研究报告。新增 GitHub 按钮实测案例、双主题浏览器测试页和离线回归测试。

### Limits / 限制

Cross-origin sheets, nested selectors and site-specific theme switches may need manual review. Chromium automation is optional and requires a working sandbox. No design-system files are edited.

跨域样式、嵌套选择器与网站自定义主题可能需要人工核对。自动化采集依赖可启动的 Chromium 沙箱。工具不写入设计系统。
