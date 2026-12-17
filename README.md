# amber319.com 牌桌 · 中转站

斗地主、掼蛋、跑得快、21 点联机用的小服务，跑在 Netlify 项目 amber319-cards。网站在 main 分支，这里不发布到网站。

- 规则和电脑对手：`lib/rules.cjs`、`lib/gd-rules.cjs`、`lib/pdk-rules.cjs`、`lib/beans.cjs`，和网站 `game/` 里的 `rules.js`、`gd-rules.js`、`pdk-rules.js`、`beans.js` 必须一字不差
- 桌子、座位、计时：`lib/core.mjs`
- 改完先跑 `npm test`，再重新部署
- 本机试玩：`node dev.mjs 9911`，再用本机打开网站
