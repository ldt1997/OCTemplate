# OCTemplate

一个基于 React + Vite + TypeScript 的图片模板生成网站。用户可以选择模板、上传图片、调整参数、实时预览，并导出固定尺寸的最终图片。

当前已实现模板：

- `ake2`：明日方舟干员精二海报
- `akRecruit`：明日方舟干员招募界面
- `fancam`：舞台直拍封面
- `luoxiaohei`：罗小黑人物双色海报
- `notmecore`：GLITCH & ASCII ART
- `br`：《大逃杀》人物公式书

## 技术栈

- React 19
- Vite
- TypeScript
- Tailwind CSS
- shadcn/ui
- lucide-react

## 功能概览

- 首页模板列表
- 模板页面路由
- 浏览器端和移动端自适应工具栏
- 固定尺寸或跟随上传图片尺寸的模板预览
- 上传图片后拖拽、缩放角色图
- 本地图片和字体资源管理
- Canvas 导出 PNG
- 浅色 / 暗黑模式切换

## 本地开发

安装依赖：

```bash
npm install
```

启动开发环境：

```bash
npm run dev
```

生产构建：

```bash
npm run build
```

本地预览构建结果：

```bash
npm run preview
```

字体格式转换：

```bash
npm run fonts:convert
```

转换指定目录或单个字体文件：

```bash
bash ./scripts/convert-fonts.sh src/assets/fonts
bash ./scripts/convert-fonts.sh src/assets/fonts/source-han-sans-sc/SourceHanSansSC-Normal.otf
```

脚本依赖 `pyftsubset`，首次使用前请先安装：

```bash
pip install fonttools brotli zopfli
```

## 项目结构

```text
src/
  app/                  应用入口、路由、Provider
  assets/               模板图片、图标、字体等静态资源
  components/
    <template>/         各模板的组件、绘制与导出逻辑
    layout/             页面布局组件
    seo/                页面 SEO 信息
    shared/             共享功能组件
    template/           首页模板卡片等模板入口组件
    ui/                 shadcn/ui 基础组件
  data/                 模板列表等静态数据
  lib/                  通用工具函数
  pages/                路由页面
  styles/               全局样式和各模板字体声明
  types/                通用类型定义
docs/                   产品规格、工程规范、新增模板需求与开发流程
```

## 部署

项目部署在 Cloudflare Pages。
