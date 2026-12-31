# 私人书房 · lxt-private-library

LXT Digital Space 的三维书房。推开落地页那扇门，走进一间可以走动的房间：书架、朝树的窗、一张摊着笔记的书桌。

房间里有十本藏书和一篇《私人札记》。每本书可以翻目录、读全文、调字号，读到的位置会记在当前浏览器里，下次进来能接着读。

## 技术

纯静态，无构建步骤、无 npm 依赖、无外部 CDN。

- `three.js`（r160，MIT）随仓库自带，从本地加载，不走任何 CDN
- 房间几何与光照由 `scene.js` 生成，纹理来自 `atlas.png`（室内材质图集）与 `assets/garden.webp`（窗外庭院）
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
atlas.png       室内材质图集（书脊/地毯/油画/木纹）
assets/         窗外庭院、两幅画的原图与 webp
covers/         十本书的封面（按选样编号保存的 WebP）
books/          index.json（书目与来源）+ 每本书的目录与正文
```

## 藏书与来源

正文取材于公版语料：

- 西文五本（《理想国》《悲惨世界》《沉思录》《瓦尔登湖》《傲慢与偏见》）取自 Project Gutenberg
- 中文五本（《论语》《孟子》《大学》《中庸》《诗经》）取自 gujilab 中国古典语料

封面使用经站主确认可公开展示的十张选样图，按书面边界裁切和校正透视。封面与正文分别取材，图源见 jackets.js。《理想国》为中文封面、英文正文。《大学》采用合订本封面，正文单独收录。

## 本地运行

需要一个静态服务器（`file://` 下 ES module 与 fetch 都不工作）：

```bash
python -m http.server 4322
# 或 npx serve .
```

然后打开 `http://localhost:4322/`。

## 部署

Cloudflare Pages 直连本仓库 `main` 分支，无构建命令，输出目录为仓库根目录。`_headers` 里给了静态资源的缓存策略。

## 视觉升级（V3）

渲染管线、天花/窗/书柜/桌面/灯光在本轮重做过一遍，详单与外部资产许可见 docs/VISUAL-UPGRADE.md。要点：MeshStandardMaterial + ACES + PMREM 环境光、按需渲染、井字格石膏天花、单一窗框 + 羽化庭院照片、书脊图集取样越界修复、桌面木纹取样修复。

窗外庭院照片来自 Wikimedia Commons（作者 Acabashi，CC BY-SA 4.0），落地页页脚已署名；左墙水墨与后墙油画均为公有领域。