---
title: "写作模板"
description: "预览标题、目录、公式、代码和图片在文章中的效果。"
date: "2026-12-18"
tags: ["写作", "模板"]
draft: true
---

复制整个 `writing-template` 文件夹，用英文小写和连字符为新目录命名，然后替换文章信息和正文。

## 数学公式

行内公式写作 $E = mc^2$，独立公式放在两行美元符号之间。

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$

## 代码

```python
def triangular_number(n: int) -> int:
    return n * (n + 1) // 2
```

## 图片与参考资料

把配图放到文章同一目录，使用 `![图注](./figure.png)` 引用。

参考资料可以用常规链接，也可以用 Markdown 脚注。[^example]

[^example]: 脚注内容会显示在文章底部。
