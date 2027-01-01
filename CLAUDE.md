# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

OCTemplate 是纯前端的图片模板生成网站（React 19 + Vite + TypeScript + Tailwind 3 + shadcn/ui），线上地址 https://octemplate.top 。用户选模板、上传图片、调参数、实时预览，最后导出 PNG。没有后端，图片全部在浏览器内处理。界面文案和文档使用中文；新写或修改的代码注释、commit 信息使用英文，已有的中文注释不必专门翻译。

## 命令

```bash
npm install
npm run dev
npm run build            # tsc -b && vite build，也是唯一的自动化检查
npm run preview          # 预览构建结果
npm run fonts:convert    # 把 src/assets 下的 .otf 转为 .woff2（完整字符集）
```

- 项目没有测试和 lint。`tsconfig.app.json` 开启了 `noUnusedLocals` / `noUnusedParameters`，未使用的变量会让构建失败。
- `fonts:convert` 依赖 `pyftsubset`（`pip install fonttools brotli zopfli`），只处理 `.otf`，也可传入单个文件或目录。
- 根目录如果还有旧的 `tailwind.config.js` 或 `vite.config.js`（早期 `tsc -b` 的产物，已被 git 忽略），要删掉，否则它们会优先于 `.ts` 生效。

## 架构

每个模板是一个自包含模块，模板之间不互相引用：

- `src/pages/<t>Page.tsx`：只做编排（Header 导出按钮、桌面侧栏、移动端 Drawer、SEO），并引入该模板的字体 CSS。
- `src/components/<t>/`：模板的全部逻辑。
- `src/assets/<t>/`：模板图片。字体统一放在 `src/assets/fonts/<family>/`，供多个模板共用。
- `src/components/shared/`：跨模板共用的组件，如 `ColorInput`（手输颜色时只提交完整的六位色值）和 `ErrorBoundary`。
- `src/styles/<t>-fonts.css`：`@font-face` 声明。字体族名带模板前缀（如 `Ake2 Geom`），避免和其他模板冲突。

模块内的数据流（以 `ake2` 为例）：

```text
useAke2Editor（表单状态、上传、资源加载、导出）
  ├─ toolbarProps ──> Toolbar（桌面与移动端共用，variant 区分外壳）
  ├─ form + resources ──> Canvas ─┐
  └─ form + resources ──> Poster ─┴─> Renderer.drawAke2Frame（唯一的绘制入口）
                                        └─ 读取 Config 的 templateSpec 与 Layout 纯函数
```

**核心约束：预览和导出必须调用同一个 renderer。** 所有坐标都以最终导出尺寸为基准，renderer 按 `canvas 实际宽度 / spec 宽度` 缩放。影响成图的数值只写在 `<t>TemplateSpec` 或 Layout 里，不写在 className 中；也不通过截图 DOM 导出。

### 六个模板分属两代实现

| 模板 | 预览方式 | 导出尺寸 | 说明 |
| --- | --- | --- | --- |
| `ake2` | canvas | 3000×2250 | **新模板以它为参考** |
| `fancam` | canvas | 1920×1080 | 有 3 种样式，各用不同的前景图和字体 |
| `br` | canvas | 1584×2448 | spec 为 792×1224，导出时放大 2 倍 |
| `notmecore` | canvas | 跟随上传图片 | 预览最长边限制 1800；像素滤镜有移动端 fallback |
| `akRecruit`、`luoxiaohei` | **DOM** | 1920×1080、1080×1920 | 旧实现，不要参考 |

`akRecruit` 和 `luoxiaohei` 的 `Preview.tsx`（DOM）与 `Poster.ts`（canvas）是两套独立绘制代码，改视觉时两边都要改。

### ake2 中值得沿用的做法

- **先加载，再同步绘制**（所有 canvas 模板都要遵守，在绘制中途 `await` 会让新旧画面叠加）：`loadAke2Resources(form)` 一次取齐图片，renderer 不做异步操作。只有会换图的字段变化才重新加载，文字、颜色和位置变化只重绘。`selectionKey` 用来判断已加载的资源是否对应当前表单，不匹配时禁止导出。
- **上传竞态**：每类上传有自己的版本号 ref，旧任务完成后发现版本过期就释放 URL 并退出。
- **Object URL**：统一登记在 `ownedUrls`，替换、移除、取消裁剪和卸载时通过 `disposeAke2ObjectUrl` 释放，同时清掉图片缓存。
- **字体**：单例 Promise 加载，并检查 `document.fonts.load()` 返回的结果非空；字体名写错时它不会抛错。字体就绪前不预览、不导出。
- **上传大小**：提示文案从 spec 的 `maxBytes` 计算，不要手写数字。

### Canvas 易错点

- `shadowBlur` / `shadowOffset` 不受 `context.scale()` 影响，需手动乘以像素比例（见 `ake2Renderer.ts` 的 `withShadow`），否则预览和导出的阴影不一致。
- 宽高为 `100%` 的 SVG 直接解码会得到浏览器默认尺寸，绘制前要写入明确的宽高（见 `ake2Resources.ts` 的 `loadProfessionLogo`）。
- 移动端的 `context.filter` 不可靠，用到滤镜时参考 `notmecoreImageDraw.ts` 的像素级 fallback。
- 桌面和移动端 Toolbar 可能同时挂载，表单控件的 id 要带上 `variant`。

## 新增模板

### 流程

1. 对照 `docs/new-template-requirements.md` 检查需求。素材可能是 Figma 链接、文字需求表、参考截图或本地素材目录，也可能混合提供。缺少导出尺寸、图层顺序、字段或字体时先提问。从截图估算出来的数值要明确标为估算，请用户校正。
2. 给出结构方案：要创建和修改的文件、各自职责、暂不实现的内容。**用户确认后才开始写代码。**
3. 按 `docs/development-workflow.md` 小步实现。
4. 验证后提交。

需要先问用户的情况：

- 新模板会重复现有模板的通用代码（上传、裁剪弹窗、资源缓存等）时，问清是复制一份还是抽成公共工具。不要自行抽象，也不要顺手迁移旧模板。
- 需要新增字体时，先看 `src/assets/fonts/` 里有没有能用的。中文字体单个可达 4–16 MB，且加载完才能预览，新增大字体前要征得同意。

### 接入点

除模板模块本身，还要改这几处：

- `src/app/routes.tsx`：用 `lazy` 注册路由，路径全小写。
- `src/data/templateList.ts`：首页卡片，顺序即展示顺序；预览图为 `src/assets/<t>/preview.webp`，按 16:9 裁切显示。
- `src/data/siteMetadata.ts`：在 `seoPages` 中添加条目，由 Page 传给 `SeoMeta`。
- `public/sitemap.xml`：手工维护，容易漏。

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
- `docs/development-workflow.md`：分阶段步骤与 checklist。

这些文档与本文件冲突时，以本文件为准。
