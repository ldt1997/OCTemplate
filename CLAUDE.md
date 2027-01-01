# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

OCTemplate 是纯前端的图片模板生成网站（React 19 + Vite + TypeScript + Tailwind 3 + shadcn/ui），线上地址 https://octemplate.top 。用户选模板、上传图片、调参数、实时预览，最后导出 PNG。没有后端，图片全部在浏览器内处理。界面文案和文档使用中文，`README.md` 使用英文；新写或修改的代码注释、commit 信息使用英文，已有的中文注释不必专门翻译。

## 命令

```bash
npm install
npm run dev
npm run build            # tsc -b && vite build，也是唯一的自动化检查
npm run preview          # 预览构建结果
npm run fonts:convert    # 把 src/assets 下的 .otf 转为 .woff2（完整字符集，去掉 hinting 和子程序以减小体积）
```

- 项目没有测试和 lint。`tsconfig.app.json` 开启了 `noUnusedLocals` / `noUnusedParameters`，未使用的变量会让构建失败。
- `fonts:convert` 依赖 `pyftsubset`（`pip install fonttools brotli zopfli`），只处理 `.otf`，也可传入单个文件或目录。
- 根目录如果还有旧的 `tailwind.config.js` 或 `vite.config.js`（早期 `tsc -b` 的产物，已被 git 忽略），要删掉，否则它们会优先于 `.ts` 生效。

## 架构

每个模板是一个自包含模块，模板之间不互相引用：

- `src/pages/<t>Page.tsx`：引入该模板的字体 CSS，把 hook 的结果传给 `EditorShell`，并放入画布和弹窗。
- `src/components/layout/editorShell.tsx`：六个模板页共用的外壳，包含导出按钮、桌面侧栏、移动端 Drawer、错误提示和 SEO。
- `src/components/<t>/`：模板的全部逻辑。
- `src/assets/<t>/`：模板图片。字体统一放在 `src/assets/fonts/<family>/`，供多个模板共用。
- `src/components/shared/`：跨模板共用的组件，如 `ColorInput`（手输颜色时只提交完整的六位色值）、`ImageUploadField`、`SliderField`、`ImageCropDialog` 和 `ErrorBoundary`。
- `src/hooks/useImageUpload.ts`、`src/lib/`：跨模板共用的上传、图片、字体和导出工具，见下文“公共工具”。
- `src/styles/<t>-fonts.css`：`@font-face` 声明。字体族名带模板前缀（如 `Ake2 Geom`），避免和其他模板冲突。

模块内的数据流（以 `ake2` 为例）：

```text
useAke2Editor（表单状态、上传、资源加载、导出）
  ├─ toolbarProps ──> Toolbar（由 EditorShell 放进侧栏或 Drawer，variant 区分外壳）
  ├─ form + resources ──> Canvas ─┐
  └─ form + resources ──> Poster ─┴─> Renderer.drawAke2Frame（唯一的绘制入口）
                                        └─ 读取 Config 的 templateSpec 与 Layout 纯函数
```

**核心约束：预览和导出必须调用同一个 renderer。** 所有坐标都以最终导出尺寸为基准，renderer 按 `canvas 实际宽度 / spec 宽度` 缩放。影响成图的数值只写在 `<t>TemplateSpec` 或 Layout 里，不写在 className 中；也不通过截图 DOM 导出。

### 六个模板分属两代实现

| 模板 | 预览方式 | 导出尺寸 | 说明 |
| --- | --- | --- | --- |
| `ake2` | canvas | 3000×2250 | **新模板以它为参考** |
| `fancam` | canvas | 1920×1080 | 有 3 种样式，各用不同的前景图和字体；只加载当前样式的字体，新增样式时要在 `fancamResources.ts` 登记 |
| `br` | canvas | 1584×2448 | spec 为 792×1224，导出时放大 2 倍 |
| `notmecore` | canvas | 跟随上传图片 | 预览最长边限制 1800；像素滤镜有移动端 fallback，只缓存最近一次结果 |
| `akRecruit`、`luoxiaohei` | **DOM** | 1920×1080、1080×1920 | 旧实现，不要参考 |

`akRecruit` 和 `luoxiaohei` 的 `Preview.tsx`（DOM）与 `Poster.ts`（canvas）是两套独立绘制代码，改视觉时两边都要改。

### 公共工具

新模板直接使用下面这些工具，不要再复制一份。目前只有 `ake2` 完整使用，`fancam` 只用了 `createFontLoader`，其他模板仍是各自的实现，没有用户要求时不要迁移。

| 文件 | 用途 |
| --- | --- |
| `src/hooks/useImageUpload.ts` | 管理一张上传图：校验、竞态、加载状态、Object URL 释放。传 `onLoad` 则读取后直接使用；不传则先存为 `draft`，调用 `confirmDraft()` 后才替换旧图（用于裁剪） |
| `src/lib/imageFile.ts` | 校验图片类型和大小，并从 spec 的规则生成提示文案 |
| `src/lib/imageResource.ts` | `loadImage`（带缓存，失败可重试）、`loadSvgImage`（指定宽高）、`releaseObjectUrl` |
| `src/lib/fontResource.ts` | `createFontLoader`：单例加载字体，并检查结果非空 |
| `src/lib/exportImage.ts` | `canvasToPngBlob`、`downloadBlob` |

不抽取通用编辑器 hook、通用 renderer 或配置驱动表单；这些由各模板自己实现。

### ake2 中值得沿用的做法

- **先加载，再同步绘制**（所有 canvas 模板都要遵守，在绘制中途 `await` 会让新旧画面叠加）：`loadAke2Resources(sources)` 一次取齐图片，renderer 不做异步操作。会换图的字段只列在 `getAke2ImageSources(form)` 里，`selectionKey` 由它生成：key 变化才重新加载，文字、颜色和位置变化只重绘；key 与已加载的资源不匹配时禁止导出，画布保留上一帧。
- **上传竞态**：`useImageUpload` 用版本号判断旧任务，过期就释放 URL 并退出。每张上传图各用一个 hook 实例。
- **Object URL**：由 `useImageUpload` 持有，替换、移除、取消裁剪和卸载时释放，同时清掉图片缓存。模板移除图片时要调用 `remove()`，并清空自己表单里的字段。
- **字体**：spec 的 `fonts` 只写字体名和字重，字号写在图层里；绘制用 `getAke2Font`，预加载用 `createFontLoader`。`document.fonts.load()` 在字体名写错时不会抛错，所以要检查结果非空，且不能带后备字体。字体就绪前不预览、不导出。
- **图层尺寸**：在 spec 写明宽高，不依赖素材的自然尺寸。
- **上传大小**：提示文案由 `describeImageRule` 从 spec 生成，不要手写数字。

### Canvas 易错点

- `shadowBlur` / `shadowOffset` 不受 `context.scale()` 影响，需手动乘以像素比例（见 `ake2Renderer.ts` 的 `withShadow`），否则预览和导出的阴影不一致。
- 宽高为 `100%` 的 SVG 直接解码会得到浏览器默认尺寸，绘制前要写入明确的宽高（用 `loadSvgImage`）。
- 移动端的 `context.filter` 不可靠，用到滤镜时参考 `notmecoreImageDraw.ts` 的像素级 fallback。
- `EditorShell` 按 1024px 断点只挂载一份 Toolbar，表单控件的 id 不用区分 `variant`。跨过断点或关闭 Drawer 会卸载 Toolbar，要保留的状态应放在编辑器 hook 里。

## 新增模板

### 流程

1. 对照 `docs/new-template-requirements.md` 检查需求。素材可能是 Figma 链接、文字需求表、参考截图或本地素材目录，也可能混合提供。缺少导出尺寸、图层顺序、字段或字体时先提问。从截图估算出来的数值要明确标为估算，请用户校正。
2. 给出结构方案：要创建和修改的文件、各自职责、暂不实现的内容。**用户确认后才开始写代码。**
3. 小步实现，每步可单独提交：基础结构与接入点 → Toolbar 和默认状态 → Canvas 预览 → 资源和字体加载 → 导出 → 移动端适配。某一步过大时继续拆分。
4. 验证后提交。

需要先问用户的情况：

- 新模板需要的通用代码不在“公共工具”里、又会和现有模板重复时，问清是复制一份还是抽成公共工具。不要自行抽象，也不要顺手迁移旧模板。
- 需要新增字体时，先看 `src/assets/fonts/` 里有没有能用的。中文字体单个可达 4–16 MB，且加载完才能预览，新增大字体前要征得同意。

### 接入点

除模板模块本身，还要改这两处：

- `src/data/siteMetadata.ts`：在 `seoPages` 中添加条目，路径全小写，也只在这里写。这个文件会被 `vite.config.ts` 引入，只能放纯数据，不要引入图片或使用 `@/` 别名。
- `src/data/templateList.ts`：用相同的 key 添加首页卡片和页面的 `import()`，顺序即展示顺序；预览图为 `src/assets/<t>/preview.webp`，按 16:9 裁切显示。

两边的 key 不一致时构建会失败。路由由 `src/app/routes.tsx` 根据列表生成，`sitemap.xml` 由 `vite.config.ts` 在构建时生成，都不用手改。

### 验证

`npm run build` 通过后，在浏览器里实测桌面和移动端视口：默认预览、修改表单、上传图片、导出 PNG。检查导出文件的实际像素尺寸，以及成图与预览是否一致。

## Git

- 不使用 `dev` 分支。每个新模板从最新的 `origin/master` 新开 worktree 和分支，并在其中先执行 `npm ci`。
- 在分支上分步提交，信息用英文，沿用 `feat(ake2): ...`、`fix(br): ...` 的格式。
- **不要自动推送或创建 PR**，先等用户确认。

## 部署

部署在 Cloudflare Pages，根目录的 `vercel.json` 是历史遗留。Cloudflare Pages 在没有顶层 `404.html` 时才会把未知路径回退到 `index.html`，所以不要添加该文件，否则直接访问 `/ake2` 这类路由会失效。单个静态文件上限为 25 MiB，添加字体时要留意。

## 延伸文档

- `docs/engineering-spec.md`：各文件职责、预览导出一致性、资源与性能规则。
- `docs/product-spec.md`：页面架构、UI 风格、暂不优先的方向。
- `docs/new-template-requirements.md`：需求填写表与验收清单。

这些文档与本文件冲突时，以本文件为准。
