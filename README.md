# Einsamake 的笔记

用 Markdown 写作，通过 Astro 构建静态网站，并由 GitHub Pages 托管。

## 本地预览

安装 Node.js 24 LTS 后，在项目根目录运行：

```sh
npm ci
npm run dev
```

打开终端显示的地址。要查看发布版，依次运行 `npm run build` 和 `npm run preview`。

## 写一篇文章

1. 复制 [写作模板](src/content/posts/writing-template/index.md) 所在目录，在 `src/content/posts/` 下为新目录取一个英文名，例如 `first-post`。
2. 编辑新目录中的 `index.md`。填写标题、摘要、日期和标签，正文从二级标题开始，文章的一级标题由模板生成。
3. 本地预览后将 `draft: true` 改为 `draft: false`，再提交到发布分支。没有填写 `draft` 的文章默认作为草稿。

目录名会成为文章地址的一部分，例如 `/posts/first-post/`。图片可以与 Markdown 放在同一目录，通过 `![图注](./figure.png)` 引用。行内公式使用 `$...$`，独立公式使用单独成行的 `$$`。文章可使用代码高亮、表格和脚注。

草稿在本地开发模式可见，并从静态页面、归档、RSS 和站点地图中排除。公开仓库中的 Markdown 源文件依然可以被访问，私密稿件请留在本地或私有仓库。

## 发布

将此项目的源文件提交到 [Einsamake.github.io](https://github.com/Einsamake/Einsamake.github.io)，在仓库的 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。工作流会在推送至 `main` 时构建和发布，也可以在 **Actions → Blog on GitHub Pages → Run workflow** 手动触发。

站点名称、简介、作者与域名集中在 [site.config.mjs](site.config.mjs)。关于页在 [src/pages/about.astro](src/pages/about.astro)，首页封面由 [src/pages/index.astro](src/pages/index.astro) 管理。复制到另一个账号的个人主页仓库时，更新站点配置和 Pages 发布设置即可。

## 封面

[misty-lake.webp](src/assets/misty-lake.webp) 由内置 ImageGen 生成，随后压缩为 WebP。生成提示词如下：

> Create a wide 3:2 editorial cover photograph for a calm Chinese personal research and writing blog. A still lake in the foreground, shallow green-gray water, a low forested ridge with a few pines, distant mountain ridges dissolving into ivory fog, muted sage greens and warm grays, very soft overcast morning light. Quiet minimalist composition, dark ridge in lower half, subtle fine film grain, realistic landscape photography with the tonal restraint of ink wash. It will be shown beside the headline in a landscape frame, not behind the headline. No text, no watermark, no icons, no people, no buildings.
