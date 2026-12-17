# GitHub Code button / GitHub 主按钮

Observed on the [reference repository](https://github.com/humbleteam/extract-design-tokens) in the light theme, December 17, 2026. Locate the green **Code** button by its text. Recheck its selector before repeating the sample. This is an excerpt from one page.

在浅色页面实测绿色 Code 按钮。下列三档均在样式表中有定义，当前按钮使用 small。其他档位的使用场景未经验证。

| CSS variable | Light value |
| --- | --- |
| `--shadow-resting-xsmall` | `0 1px 1px 0 #1f23280d` |
| **`--shadow-resting-small`** | `0 1px 1px 0 #1f23280a, 0 1px 2px 0 #1f232808` |
| `--shadow-resting-medium` | `0 1px 1px 0 #25292e1a, 0 3px 6px 0 #25292e1f` |

## Figma

Create two Drop shadow effects, preserving layer order. The first CSS shadow is painted on top. Keep the button fill at #1F883D and its radius at 6 px. Compare at 100% zoom.

| Layer | X | Y | Blur | Spread | Color | Alpha from CSS | Computed |
| --- | ---: | ---: | ---: | ---: | --- | ---: | ---: |
| 1 | 0 | 1 | 1 | 0 | #1F2328 | 10/255 ≈ 3.92% | 4% |
| 2 | 0 | 1 | 2 | 0 | #1F2328 | 8/255 ≈ 3.14% | 3% |

Figma 中建立两个投影。颜色的最后两位是十六进制 alpha，浏览器会对显示值取整。使用源码比例可保留原精度。层间不合并透明度。

[Open the HTML source](shadows.html) or download and open locally. Switching the backdrop keeps the light-theme values fixed. Run the following from the repository root to regenerate all five reports in a new directory.

```sh
node scripts/report.mjs examples/github.json github-report
```

[输入数据](github.json)只包含与该按钮相关的样式摘录。生成的 JSON 保留引用线索，未提供的定义不能从其他同名变量推断。
