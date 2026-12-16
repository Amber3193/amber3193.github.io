# amber319.com 牌桌 · 中转站

斗地主和 21 点联机用的小服务，跑在 Netlify 项目 amber319-cards。网站在 main 分支，这里不发布到网站。

- 规则和电脑对手：`lib/rules.cjs`，和网站的 `game/rules.js` 必须一字不差
- 桌子、座位、计时：`lib/core.mjs`
- 改完先跑 `npm test`，再重新部署
