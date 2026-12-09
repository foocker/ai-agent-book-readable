# Astro 阅读器

直接读取仓库根目录的前言、十章、后记、实验索引和编订说明，以及 `hf-training-agents/unit*/` 下的课程译文（Unit 0–2，共 22 页）。内容只维护一份 Markdown，69 幅原始插图在构建时复制到网站，不另存正文副本。

课程译文的相对链接（如 `../unit1/vocabulary.md#锚点`）在渲染时由 `src/lib/markdown.mjs` 解析成站内路由；指向课程索引 `hf-training-agents/README.md` 的链接回落到 GitHub 源文件。新增课程页面时，需在 `src/lib/book.ts` 的 `courseUnits` 中登记，侧栏分组、上下篇和搜索索引会自动跟上。

提供章节导航、页内目录、中文全文搜索、浅色与深色主题、字号调整、代码复制、公式、图片放大和阅读位置恢复。搜索、字体、公式和脚本均随静态网站提供。主题、字号和阅读位置保存在当前浏览器的本地存储中。

使用 Node.js 22.23.4 或更高版本（`engines` 下限，Astro 7 的要求）：

```sh
cd web
npm ci
npm run dev
```

开发地址为 `http://127.0.0.1:4321`。全文搜索索引在生产构建时生成；检查搜索功能时使用构建后的预览。

```sh
npm run check
npm run build
npm test
npm run preview
```

GitHub Pages 部署到 `/ai-agent-book-readable/`。本地复查这个路径时：

```sh
# macOS / Linux
BASE_PATH=/ai-agent-book-readable/ npm run build
BASE_PATH=/ai-agent-book-readable/ npm test
BASE_PATH=/ai-agent-book-readable/ npm run preview
```

```powershell
# PowerShell
$env:BASE_PATH = '/ai-agent-book-readable/'
npm run build
npm test
npm run preview
```

浏览器测试覆盖桌面与手机上的导航、中文搜索、主题和字号保存、图片缩放、公式与阅读恢复：

```sh
npx playwright install chromium
npm run test:browser
```

仓库的 `Publish Astro reader` 工作流在推送 `main` 后构建、检查、测试并发布到 GitHub Pages。首次发布需要仓库启用 Pages，构建来源选择 **GitHub Actions**。源码与站点遵循根目录的 Apache-2.0 许可证；Markdown 适配逻辑参考原项目的 Astro 阅读器。

阅读器中的实验入口指向本仓库内已移植的代码与指南。[实验安装与源码说明](../EXPERIMENTS.md)介绍 Python 依赖、离线入口和固定版本源码；发布前同时核验实验文件哈希及离线回归测试。
