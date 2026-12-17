# Design Token Extractor

**Trace a rendered element back to its CSS variables.** A read-only Codex skill for designers comparing spacing, typography, color, motion and layered shadows across websites and design systems.

[中文指南](#中文指南) · [Real example](examples/README.md) · [Shadow comparison](examples/shadows.html) · [Changelog](CHANGELOG.md) · [MIT](LICENSE)

## Start with one question

> $design-token-extractor Inspect the green Code button in the current GitHub tab. Trace its shadow to the original variables, find related levels and give me a Figma table.

In our [GitHub sample](examples/github.json), the button uses **--shadow-resting-small**. Its single CSS value becomes two effects in Figma.

| Layer | X | Y | Blur | Spread | Color | Source opacity |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| 1 | 0 | 1 | 1 | 0 | #1F2328 | 3.92% |
| 2 | 0 | 1 | 2 | 0 | #1F2328 | 3.14% |

Download [shadows.html](examples/shadows.html) and open it in a browser to compare three observed levels on light and dark backgrounds. The toggle only changes the backdrop.

## Install

Choose one location. For an individual installation on macOS or Linux, run

```sh
mkdir -p ~/.agents/skills
git clone https://github.com/haoyan927-sudo/design-token-extractor.git ~/.agents/skills/design-token-extractor
```

For a shared repository, copy the contents of a downloaded source ZIP into `.agents/skills/design-token-extractor/` at the project root. Keep SKILL.md directly inside that folder. Review the files before committing them. Open a new Codex session and select `$design-token-extractor`.

## Choose a workflow

- **Current tab** — identify the visible element by label, screenshot, description or CSS selector. Use browser tools with read-only DOM access. No npm installation is required for manual inspection.
- **Screenshot only** — measurements are estimates. Original names, units, alpha and hidden layers may be unknown.
- **Public URL** — optional Playwright capture samples light and dark system preferences in fresh Chromium contexts. See [setup and commands](TEAM.md) and the English example below.
- **Project comparison** — ask for a read-only comparison by role, state and theme. The skill never updates your tokens or components.

### Try it offline

Use Node.js 20+ from the cloned directory. Output folders must be new.

```sh
node tests/check.mjs
node scripts/report.mjs examples/github.json github-report
```

Open `github-report/compare.html`. The other files are `analysis.md`, `variables.css`, `tokens.json` and `figma.md`. Reports default to Chinese. The JSON is an evidence format, not a Figma import file. Review candidate rules before treating them as active declarations.

### Browser checks

From the repository root, serve the test folder and its sibling scripts with Python 3 on a trusted machine.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Visit [the local test page](http://127.0.0.1:8080/tests/browser.html) and check for PASS in both themes. Stop the server with Ctrl+C. For the optional automation adapter use a separate temporary folder.

```sh
SKILL_DIR="$PWD"
cd "$(mktemp -d)"
npm init -y
npm install --save-exact playwright@1.60.0
npx playwright install chromium
node "$SKILL_DIR/scripts/capture.mjs" --fixture '#card' samples.json box-shadow,filter
node "$SKILL_DIR/scripts/report.mjs" samples.json report
```

Replace `--fixture` with a quoted authorized public URL and use a unique CSS selector. Keep the Chromium sandbox enabled. An OS preference may differ from the website theme.

## Evidence and privacy

The workflow distinguishes source declarations, computed styles, inference and screenshot estimates. CSSOM can normalize source syntax. A rule match or a shared name prefix alone cannot prove which declaration won. Check media conditions, cascade, inheritance, fallbacks and component scope. Cross-origin sheets, closed shadow roots and inaccessible frames can limit coverage. Filter blur uses a standard deviation and has no exact one-click Figma conversion.

Only inspect authorized pages. Review selectors, paths, styles and sample outputs for private data before sharing. Never publish session credentials or customer content.

## 中文指南

这个 Codex Skill 用来回答三个问题：某个元素实际如何渲染？哪些变量控制它？同系列还存在哪些可验证的值？

### 安装与使用

个人安装可执行上方 Install 命令。团队使用时将源码压缩包解压到项目根目录的 `.agents/skills/design-token-extractor/`，确保其下直接包含 SKILL.md。重新打开 Codex 会话，在技能列表中选择本工具。

> $design-token-extractor 看一下我标注的消息行，分开量容器宽度、气泡内边距、操作区占位和下一条回复的间距。

> $design-token-extractor 只提取这张卡片的阴影。追踪变量、备用值和深浅主题，给出同系列对照页及 Figma 参数。

> $design-token-extractor 和当前项目的 Token 做只读对比，标注文件、实际用途和差异，不修改组件。

可检查颜色、排版、间距、圆角、边框、阴影、透明度、渐变、动效和布局。截图可辅助定位，仅有截图时会标记估算值。浏览器访问受限时会说明缺失范围。

### 五种研究结果

| 文件 | 内容 |
| --- | --- |
| analysis.md | 中文参数表与匹配规则 |
| variables.css | 带选择器及条件的变量摘录 |
| tokens.json | 变量定义、引用、作用域和计算结果 |
| figma.md | 逐层阴影与转换限制 |
| compare.html | 统一样片和深浅背景切换 |

基础采集使用浏览器只读接口。离线报告需要 Node.js 20+。浏览器测试页包含两个主题，各检查十项。独立 Chromium 采集需要 Playwright 和允许浏览器沙箱运行的环境。详见[团队接入](TEAM.md)、[样例](examples/README.md)和[测试](tests/README.md)。

## Credits

Inspired by [Humbleteam’s extract-design-tokens](https://github.com/humbleteam/extract-design-tokens) ([MIT](https://github.com/humbleteam/extract-design-tokens/blob/main/LICENSE), Copyright © 2026 Humbleteam). This repository contains an independent implementation. GitHub is the source of the visual measurements in the example. No affiliation is implied.

[MIT License](LICENSE) © 2026 haoyan927-sudo.
