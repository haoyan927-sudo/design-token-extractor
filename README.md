# Design Token Extractor

**Inspect an element. Discover the design system.**

Point to a button, card or text column and ask Codex how it works. This read-only skill connects what the browser renders to the CSS variables it can verify. Share the findings as a Figma reference table, a visual comparison or a report your team can check.

[中文指南](#中文指南) · [Real example](examples/README.md) · [Shadow comparison](examples/shadows.html) · [Changelog](CHANGELOG.md) · [MIT](LICENSE)

## How many shadows are on GitHub’s Code button?

> $design-token-extractor Inspect the green Code button in the current GitHub tab. Trace its shadow to the original variables, find related levels and give me a Figma table.

In our [GitHub sample](examples/github.json), the button uses **--shadow-resting-small**. Its single CSS value becomes two effects in Figma.

| Layer | X | Y | Blur | Spread | Color | Source opacity |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| 1 | 0 | 1 | 1 | 0 | #1F2328 | 3.92% |
| 2 | 0 | 1 | 2 | 0 | #1F2328 | 3.14% |

Download [shadows.html](examples/shadows.html) and open it in a browser to compare three observed levels on light and dark backgrounds. The toggle only changes the backdrop.

The stylesheet also defines `--shadow-resting-xsmall` and `--shadow-resting-medium`. Only `small` was verified on this button. To see where the other levels apply, inspect a component that actually references each one.

## Where does the extra space come from?

In one ChatGPT conversation at an **862 px viewport**, a **640 px** text column sat inside a **768 px** panel. The panel had zero horizontal padding. Centering the column left **64 px** on each side.

A prototype with fixed 64 px padding could match that screenshot and still wrap text differently on a narrower screen. Try measuring the same panel at two widths before choosing a layout rule.

> $design-token-extractor Measure the panel and text column separately. Show which widths, margins and padding explain the visible space. Label any inferred behavior.

## When to use the skill

| Method | Best for | What to check next |
| --- | --- | --- |
| Screenshot | Comparing visible proportions or marking a target | Pixel distances alone cannot identify a CSS variable or separate padding from centering. |
| Browser DevTools | Checking a winning declaration or testing a single override | Follow aliases, inspect other states and record findings by hand. |
| Design Token Extractor | Repeating those checks across components and sharing results | Review uncertain matches in DevTools. The report keeps source values, computed results and estimates separate. |

### Six prompts for design teams

After [installation](#install), start with `$design-token-extractor` and one of these requests.

| Task | Ask Codex |
| --- | --- |
| Study a product | Break down the space between this message and its reply. Include hidden controls that still occupy space. |
| Build a token scale | Trace this card’s shadow through aliases and fallbacks. Separate verified uses from possible roles. |
| Compare editors | At the same viewport and zoom, compare reading width, type size, line height and paragraph spacing across the supplied pages. |
| Recreate an effect in Figma | List each shadow layer in paint order. Flag any filter that needs visual adjustment. |
| Review an implementation | Compare this button with our project tokens in the same state and theme. Cite the files and leave them untouched. |
| Test a prototype | Generate a shadow comparison on identical cards. Change only the background so we can judge contrast. |

For a team demo, open the [three shadow samples](examples/shadows.html) locally, choose a favorite, then check the [CSS and Figma values](examples/README.md). Record the viewport, theme and state with any recommendation so a teammate can repeat the comparison.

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

**从一个网页元素出发，读懂它背后的设计体系。**

在浏览器里选中按钮、卡片或一段正文，用日常语言告诉 Codex 你想了解什么。这个只读 Skill 会把浏览器实际渲染的效果和可核实的 CSS 变量对应起来，整理成团队能复查的参数表和视觉对比页。

### GitHub 的 Code 按钮有几层阴影？

> $design-token-extractor 只看绿色 Code 按钮的阴影。找出原始变量和同系列定义，再给我一张能照着填进 Figma 的表。

在[浅色主题样例](examples/github.json)中，按钮用的是 `--shadow-resting-small`。一个变量对应两个 Drop shadow，尺寸单位为 px。

| 图层 | X | Y | 模糊 | 扩展 | 颜色 | 源码透明度 |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| 上层 | 0 | 1 | 1 | 0 | #1F2328 | 3.92% |
| 下层 | 0 | 1 | 2 | 0 | #1F2328 | 3.14% |

样式表里还找到了 `--shadow-resting-xsmall` 和 `--shadow-resting-medium`。要确认它们分别用在哪里，还需检查实际引用它们的组件。

团队评审时，可以先下载并打开[阴影对比页](examples/shadows.html)，在相同卡片上比较三档阴影，再查看[原始 CSS 和 Figma 参数](examples/README.md)。切换背景只改变底色，阴影始终使用同一组浅色主题值。

### ChatGPT 正文两侧的 64px 留白从哪里来？

一次实测中，浏览器视口宽 **862px**，对话面板宽 **768px**，正文宽 **640px**。面板左右内边距均为 0，正文居中后每侧刚好留下 **(768 − 640) ÷ 2 = 64px**。

如果直接在原型里填写 64px 固定内边距，当前截图可能对得上，缩窄窗口后却可能提前换行。复现布局时，建议在两种窗口宽度下分别测量面板和正文。

### 截图、开发者工具和这个 Skill 怎么选？

| 方式 | 适合做什么 | 需要留意什么 |
| --- | --- | --- |
| 截图测量 | 快速比较比例、标注目标 | 只看像素距离，很难区分内边距和居中留白，也无法确认变量名。 |
| 浏览器开发者工具 | 核对哪条声明生效、临时调整单个属性 | 跨组件研究时，需要逐项追踪变量、切换状态并记录结果。 |
| Design Token Extractor | 批量整理重复检查的结果，生成团队可复查的报告 | 遇到多条候选声明时，仍需回到开发者工具核实。 |

### 六个可以直接试的场景

[安装后](#安装与使用)，输入 `$design-token-extractor`，再接上表格里的任意一句。

| 场景 | 可以这样问 |
| --- | --- |
| 竞品研究 | 拆解这条消息到下一条回复的距离，把隐藏后仍占位的操作栏单独列出来。 |
| 设计系统建设 | 追踪卡片阴影的变量引用和备用值，列出同系列层级，分开标注已验证的用途和推测。 |
| 多产品对比 | 在相同视口和缩放比例下，对比这几个编辑器的阅读宽度、字号、行高和段间距。 |
| Figma 还原 | 按绘制顺序列出每层阴影，标出需要手动调整的滤镜效果。 |
| 设计验收 | 对照项目里相同主题和状态的按钮 Token，列出差异和文件位置，保留源码不变。 |
| 原型验证 | 把三种阴影放在相同卡片上，只切换背景，让团队比较对比度。 |

分享结论时附上视口、主题和组件状态，方便同事复测。

### 安装与使用

个人安装可执行上方 [Install](#install) 中的 命令。团队使用时将源码压缩包解压到项目根目录的 `.agents/skills/design-token-extractor/`，确保其下直接包含 SKILL.md。重新打开 Codex 会话，在技能列表中选择本工具。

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

### 结果能说明什么？

报告区分源码声明、浏览器计算值、根据样本归纳的规律和截图估算值。变量名前缀相同只能提供线索。跨域样式表、封闭的 Shadow DOM 和无法访问的框架都可能限制采集范围，不能据此推断网站完整的内部设计规范。

仅检查有权访问的页面。公开报告前检查选择器、路径和样例，移除私人内容及登录信息。工具只读检查项目，设计系统变更由设计师确认。

## Credits

Inspired by [Humbleteam’s extract-design-tokens](https://github.com/humbleteam/extract-design-tokens) ([MIT](https://github.com/humbleteam/extract-design-tokens/blob/main/LICENSE), Copyright © 2026 Humbleteam). This repository contains an independent implementation. GitHub is the source of the visual measurements in the example. No affiliation is implied.

[MIT License](LICENSE) © 2026 haoyan927-sudo.
