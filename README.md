# 私人书房 · lxt-private-library

LXT Digital Space 的三维书房。推开落地页那扇门，走进一间可以走动的房间：书架、朝树的窗、一张摊着笔记的书桌。

房间里有十本藏书和一篇《私人札记》。每本书可以翻目录、读全文、调字号，读到的位置会记在当前浏览器里，下次进来能接着读。

## 技术

纯静态，无构建步骤、无 npm 依赖、无外部 CDN。

- `three.js`（r160，MIT）随仓库自带，从本地加载，不走任何 CDN
- 房间几何与光照由 `scene.js` 生成，纹理来自 `atlas.png`（室内材质图集）与 `study.png`（窗外风景）
- 阅读器与目录由 `app.js` 驱动，书籍数据在 `books/` 下按书分文件加载
- 封面由 `jackets.js` 映射到 `covers/` 下的原件

## 目录

```
index.html      落地页 + 房间容器 + 阅读器模态
style.css       全部样式
app.js          交互、目录、阅读器、进度保存
scene.js        三维房间（imports three.js）
jackets.js      封面映射与来源标注
three.js        Three.js r160（MIT）
atlas.png       室内材质图集
study.png       窗外风景
covers/         十本书的封面（按本书房统一版式重绘的 WebP）
books/          index.json（书目与来源）+ 每本书的目录与正文
```

## 藏书与来源

正文取材于公版语料：

- 西文五本（《理想国》《悲惨世界》《沉思录》《瓦尔登湖》《傲慢与偏见》）取自 Project Gutenberg
- 中文五本（《论语》《孟子》《大学》《中庸》《诗经》）取自 gujilab 中国古典语料

封面不是原版影印，而是按本书房统一版式重绘的一套书衣：纸色书封、细线框、书脊色条，西文横排、中文竖排，十年不变。正文取材于公版，与通行版本可能有出入。所有文本与图像均为公有领域或本站自制。

## 本地运行

需要一个静态服务器（`file://` 下 ES module 与 fetch 都不工作）：

```bash
python -m http.server 4322
# 或 npx serve .
```

然后打开 `http://localhost:4322/`。

## 部署

Cloudflare Pages 直连本仓库 `main` 分支，无构建命令，输出目录为仓库根目录。`_headers` 里给了静态资源的缓存策略。
