# 团队接入

把完整 design-token-extractor 文件夹放在团队仓库的 .agents/skills/ 下，随普通代码评审分发。成员同步后在该仓库新开 Codex 会话，检查技能列表。也可个人放在 ~/.agents/skills/ 下。无需改业务依赖。当前包没有自动发布或上传站点数据的步骤。

## 使用示例

- $design-token-extractor 只看当前页右上角白色卡片的阴影，查同系列原名、深浅主题和 Figma 分层参数。
- $design-token-extractor 参考截图定位 “Start free” 按钮，比较默认与 hover，和本项目按钮 Token 做只读对比。
- $design-token-extractor 只分析截图中两个弹窗的间距，不猜测源码变量。

## 工具选择

内置浏览器可直接做只读研究。先用可见文字或截图锁定元素，再用 SKILL.md 的函数采样。只需中文答复时无需 npm。报告和离线测试使用 Node.js 20+，只依赖内置模块。以下命令在本技能目录运行，输出路径应换成独立、可写且尚不存在的路径。

    node tests/check.mjs
    node scripts/report.mjs /tmp/samples.json /tmp/new-token-report

samples.json 是非空数组。每项为 inspect 的原始结果加 label 等采样信息，见 tests/check.mjs。规则来源采用样式表地址或内联编号及从 1 开始的规则路径。报告 JSON 为研究数据，不能直接导入 Figma。CSS 摘录仅供阅读。已确认的层须按 SKILL.md 补充 verified。页面开关只改变展示背景。

## 可选增强

若团队环境允许单独启动 Chromium，可在技能目录以外的空临时目录安装 Playwright。保留浏览器沙箱。以下是 macOS/Linux 的测试示例，从技能目录开始运行。

    SKILL_DIR="$PWD"
    cd "$(mktemp -d)"
    npm init -y
    npm install --save-exact playwright@1.60.0
    npx playwright install chromium
    node "$SKILL_DIR/scripts/capture.mjs" --fixture '#card' samples.json box-shadow,filter
    node "$SKILL_DIR/scripts/report.mjs" samples.json report

把 --fixture 换成带引号的授权网页 URL，替换选择器和属性列表。省略最后一项可获取全部默认属性。fixture.html 是自造案例，预期浅色第一层 alpha 20%，深色 60%，第二层 inset，另有一个轮廓滤镜，父级 opacity 0.9。系统主题偏好与网站实际主题可能不同。工具不能启动、受 CSP 或访问权限限制时，保留失败记录，退回可用的只读接口。不要关闭安全策略。

## 来源

参考 [Humbleteam 的提取流程](https://github.com/humbleteam/extract-design-tokens/blob/main/SKILL.md) 和 [MIT 许可](https://github.com/humbleteam/extract-design-tokens/blob/main/LICENSE)，Copyright (c) 2026 Humbleteam。本包独立编写，未复制上游实现。保留原名和作用域，按需输出。
