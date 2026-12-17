# amber319.com 朋友榜 · 中转站

小游戏朋友榜用的小服务，跑在 Netlify 项目 amber319-rank。网站在 main 分支，这里不发布到网站。

- 只存昵称和成绩：每周成绩按周清，历史最高（`b` 开头的记录）不清；规则都在 `lib/core.mjs`
- 改完先跑 `npm test`，再重新部署到 amber319-rank
- 本地试玩：`node dev.mjs 8141`（数据只在内存里）
