# taterboom 进度

最后更新：2026-12-29

## 要做成什么样

taterboom.com 是制作者的房间：好玩、一屏能懂，主要作用是把访客带去 44san.com；同时让 Sing Along Nihongo 和 PromptSnippets 重新有人用。中、日、英三种语言。

## 已做

- 2026-12-29 整站改版，**已上线**（`33a8e62`）：
  - 首屏是夜里的房间，窗外就是 44san 的街；点 Go outside 穿过窗户进 44san.com。
  - 44san 的四个工具：hiraishin、VoxCraft、openkiku、Pitch Lab。
  - Sing Along Nihongo 复活：三首公版童谣，逐词亮起，猫来唱；每首有独立页面 `/sing/…`。
  - PromptSnippets 复活：首屏输入框按扩展的规则工作，可以指挥猫、天气和台灯。扩展本身没有改。
  - 删掉 ETSAP 和不用的旧素材；加了 sitemap、robots、分享图。
- 2026-12-29 三种语言：英文 `/`、日文 `/ja`、中文 `/zh`。**已上线。**
  - 页面、歌词释义、读屏文字、标题描述、分享图全部三语；猫听得懂三种语言。不自动跳转。
  - 切换按钮是 44san 的三只猫，趴在窗框上；架子上改放 44san 的四个工具，旧项目只留在页尾列表。

## 要做

- [ ] 44san 的日文、中文首页上线后，打开 `data/projects.ts` 里的 `STUDIO_LANGS`
- [ ] 以后可做：更多公版歌曲；PromptSnippets 扩展发新版；44san 加回链

## 怎么算做完

三语上线；线上能玩、能唱、能走到 44san；44san 的统计里能看到来自 taterboom.com 的访问。
