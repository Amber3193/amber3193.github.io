/*! 上台小助手 · 自动停连重音 + 拼音（纯本机计算，不联网）
 * / 短停（半拍） // 中停（一拍） ‖ 大停（两拍） ⌒ 连（不换气，带过去） 重音标红
 *   Cue.annotate(text, {density: 0|1|2}) → {lines: [{kind, chars: [{c, py, st, w, m, skip}]}]}
 */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./cue-pinyin.js"));
  else root.Cue = factory(root.CUE_PY);
})(typeof self !== "undefined" ? self : this, function (RAW) {
  "use strict";
  var PY = {};
  RAW.split("|").forEach(function (g) { var i = g.indexOf(":"), p = g.slice(0, i); Array.from(g.slice(i + 1)).forEach(function (c) { PY[c] = p; }); });

  /* ---------- 词里的读音（多音字、轻声） ---------- */
  var WORDS = {};
  ("行业:háng yè|同行:tóng háng|银行:yín háng|行情:háng qíng|行列:háng liè|外行:wài háng|内行:nèi háng|各行各业:gè háng gè yè|排行:pái háng|排行榜:pái háng bǎng|行长:háng zhǎng|本行:běn háng|一行字:yì háng zì|" +
  "会长:huì zhǎng|董事长:dǒng shì zhǎng|校长:xiào zhǎng|院长:yuàn zhǎng|部长:bù zhǎng|市长:shì zhǎng|省长:shěng zhǎng|处长:chù zhǎng|科长:kē zhǎng|局长:jú zhǎng|组长:zǔ zhǎng|班长:bān zhǎng|队长:duì zhǎng|店长:diàn zhǎng|家长:jiā zhǎng|团长:tuán zhǎng|社长:shè zhǎng|秘书长:mì shū zhǎng|理事长:lǐ shì zhǎng|首长:shǒu zhǎng|长官:zhǎng guān|船长:chuán zhǎng|成长:chéng zhǎng|增长:zēng zhǎng|生长:shēng zhǎng|长大:zhǎng dà|长辈:zhǎng bèi|长者:zhǎng zhě|年长:nián zhǎng|长子:zhǎng zǐ|长女:zhǎng nǚ|助长:zhù zhǎng|长得:zhǎng de|长相:zhǎng xiàng|又长到:yòu cháng dào|" +
  "重新:chóng xīn|重复:chóng fù|重逢:chóng féng|重来:chóng lái|重庆:chóng qìng|重叠:chóng dié|重建:chóng jiàn|重启:chóng qǐ|重温:chóng wēn|重组:chóng zǔ|重塑:chóng sù|重现:chóng xiàn|重返:chóng fǎn|重申:chóng shēn|双重:shuāng chóng|多重:duō chóng|九重:jiǔ chóng|重阳:chóng yáng|" +
  "音乐:yīn yuè|乐器:yuè qì|乐队:yuè duì|乐团:yuè tuán|乐章:yuè zhāng|乐曲:yuè qǔ|声乐:shēng yuè|民乐:mín yuè|交响乐:jiāo xiǎng yuè|配乐:pèi yuè|奏乐:zòu yuè|" +
  "好奇:hào qí|好奇心:hào qí xīn|爱好:ài hào|爱好者:ài hào zhě|喜好:xǐ hào|好学:hào xué|好客:hào kè|偏好:piān hào|" +
  "觉得:jué de|记得:jì de|懂得:dǒng de|显得:xiǎn de|舍得:shě de|舍不得:shě bu de|晓得:xiǎo de|使得:shǐ de|免得:miǎn de|省得:shěng de|认得:rèn de|值得:zhí dé|难得:nán dé|心得:xīn dé|所得:suǒ dé|获得:huò dé|取得:qǔ dé|赢得:yíng dé|得到:dé dào|得知:dé zhī|得出:dé chū|得以:dé yǐ|得失:dé shī|得分:dé fēn|得奖:dé jiǎng|得意:dé yì|得体:dé tǐ|得主:dé zhǔ|得益:dé yì|只得:zhǐ dé|求得:qiú dé|博得:bó dé|来之不易:lái zhī bú yì|得心应手:dé xīn yìng shǒu|总得:zǒng děi|非得:fēi děi|还得:hái děi|必得:bì děi|就得:jiù děi|都得:dōu děi|也得:yě děi|我得:wǒ děi|你得:nǐ děi|" +
  "目的:mù dì|目的地:mù dì dì|的确:dí què|的士:dī shì|有的放矢:yǒu dì fàng shǐ|" +
  "着急:zháo jí|着迷:zháo mí|着火:zháo huǒ|着凉:zháo liáng|睡着:shuì zháo|找不着:zhǎo bu zháo|着重:zhuó zhòng|着手:zhuó shǒu|着眼:zhuó yǎn|着力:zhuó lì|着想:zhuó xiǎng|着装:zhuó zhuāng|着陆:zhuó lù|沉着:chén zhuó|执着:zhí zhuó|" +
  "了解:liǎo jiě|了不起:liǎo bu qǐ|了如指掌:liǎo rú zhǐ zhǎng|了然:liǎo rán|明了:míng liǎo|了却:liǎo què|受不了:shòu bu liǎo|忘不了:wàng bu liǎo|少不了:shǎo bu liǎo|离不了:lí bu liǎo|免不了:miǎn bu liǎo|" +
  "归还:guī huán|还给:huán gěi|偿还:cháng huán|交还:jiāo huán|还钱:huán qián|返还:fǎn huán|还原:huán yuán|生还:shēng huán|还款:huán kuǎn|" +
  "首都:shǒu dū|成都:chéng dū|都市:dū shì|大都市:dà dū shì|古都:gǔ dū|都会区:dū huì qū|" +
  "成为:chéng wéi|作为:zuò wéi|认为:rèn wéi|以为:yǐ wéi|分为:fēn wéi|变为:biàn wéi|称为:chēng wéi|视为:shì wéi|行为:xíng wéi|为主:wéi zhǔ|为期:wéi qī|为首:wéi shǒu|为止:wéi zhǐ|为例:wéi lì|为准:wéi zhǔn|为难:wéi nán|为人:wéi rén|更为:gèng wéi|极为:jí wéi|最为:zuì wéi|颇为:pō wéi|尤为:yóu wéi|较为:jiào wéi|大为:dà wéi|转化为:zhuǎn huà wéi|转为:zhuǎn wéi|化为:huà wéi|命名为:mìng míng wéi|人为:rén wéi|有所作为:yǒu suǒ zuò wéi|为人师表:wéi rén shī biǎo|为了:wèi le|为什么:wèi shén me|为何:wèi hé|因为:yīn wèi|为此:wèi cǐ|" +
  "尽量:jǐn liàng|尽快:jǐn kuài|尽早:jǐn zǎo|尽管:jǐn guǎn|尽可能:jǐn kě néng|尽力:jìn lì|尽头:jìn tóu|" +
  "衡量:héng liáng|测量:cè liáng|丈量:zhàng liáng|打量:dǎ liang|商量:shāng liang|思量:sī liang|考量:kǎo liáng|量身:liáng shēn|量身定制:liáng shēn dìng zhì|力量:lì liàng|" +
  "强调:qiáng diào|调查:diào chá|调研:diào yán|调动:diào dòng|调取:diào qǔ|语调:yǔ diào|声调:shēng diào|腔调:qiāng diào|格调:gé diào|曲调:qǔ diào|色调:sè diào|基调:jī diào|低调:dī diào|高调:gāo diào|单调:dān diào|步调:bù diào|论调:lùn diào|调度:diào dù|调用:diào yòng|调换:diào huàn|抽调:chōu diào|" +
  "处理:chǔ lǐ|相处:xiāng chǔ|处于:chǔ yú|处在:chǔ zài|处境:chǔ jìng|处分:chǔ fèn|处罚:chǔ fá|处世:chǔ shì|设身处地:shè shēn chǔ dì|共处:gòng chǔ|独处:dú chǔ|处方:chǔ fāng|" +
  "传记:zhuàn jì|自传:zì zhuàn|水浒传:shuǐ hǔ zhuàn|朝气:zhāo qì|朝阳:zhāo yáng|朝夕:zhāo xī|今朝:jīn zhāo|朝气蓬勃:zhāo qì péng bó|" +
  "差距:chā jù|差异:chā yì|差异化:chā yì huà|差别:chā bié|误差:wù chā|时差:shí chā|温差:wēn chā|落差:luò chā|反差:fǎn chā|偏差:piān chā|差价:chā jià|信息差:xìn xī chā|出差:chū chāi|差事:chāi shi|参差:cēn cī|" +
  "当作:dàng zuò|当成:dàng chéng|恰当:qià dàng|适当:shì dàng|上当:shàng dàng|妥当:tuǒ dàng|得当:dé dàng|当真:dàng zhēn|" +
  "倒下:dǎo xià|摔倒:shuāi dǎo|倒闭:dǎo bì|打倒:dǎ dǎo|倒霉:dǎo méi|跌倒:diē dǎo|击倒:jī dǎo|难倒:nán dǎo|倾倒:qīng dǎo|" +
  "干净:gān jìng|饼干:bǐng gān|干燥:gān zào|干杯:gān bēi|若干:ruò gān|干预:gān yù|干涉:gān shè|干脆:gān cuì|干扰:gān rǎo|干旱:gān hàn|相干:xiāng gān|干货:gān huò|" +
  "供给:gōng jǐ|给予:jǐ yǔ|补给:bǔ jǐ|自给自足:zì jǐ zì zú|" +
  "假期:jià qī|放假:fàng jià|寒假:hán jià|暑假:shǔ jià|请假:qǐng jià|休假:xiū jià|度假:dù jià|假日:jià rì|长假:cháng jià|" +
  "间隔:jiàn gé|间接:jiàn jiē|间断:jiàn duàn|间隙:jiàn xì|" +
  "角色:jué sè|主角:zhǔ jué|配角:pèi jué|角逐:jué zhú|结实:jiē shi|" +
  "积累:jī lěi|累计:lěi jì|累积:lěi jī|硕果累累:shuò guǒ léi léi|日积月累:rì jī yuè lěi|" +
  "淹没:yān mò|沉没:chén mò|埋没:mái mò|没收:mò shōu|出没:chū mò|神出鬼没:shén chū guǐ mò|宁可:nìng kě|宁愿:nìng yuàn|" +
  "宿舍:sù shè|校舍:xiào shè|挑战:tiǎo zhàn|挑战者:tiǎo zhàn zhě|挑衅:tiǎo xìn|" +
  "会计:kuài jì|称职:chèn zhí|对称:duì chèn|相称:xiāng chèn|西藏:xī zàng|宝藏:bǎo zàng|背包:bēi bāo|背负:bēi fù|便宜:pián yi|" +
  "子弹:zǐ dàn|炮弹:pào dàn|炸弹:zhà dàn|重担:zhòng dàn|扁担:biǎn dan|可恶:kě wù|厌恶:yàn wù|仿佛:fǎng fú|皇冠:huáng guān|桂冠:guì guān|喝彩:hè cǎi|负荷:fù hè|几乎:jī hū|茶几:chá jī|济南:jǐ nán|济南市:jǐ nán shì|人才济济:rén cái jǐ jǐ|" +
  "校对:jiào duì|校正:jiào zhèng|校准:jiào zhǔn|强劲:qiáng jìng|卷起:juǎn qǐ|内卷:nèi juǎn|席卷:xí juǎn|睡觉:shuì jiào|午觉:wǔ jiào|露面:lòu miàn|露脸:lòu liǎn|率领:shuài lǐng|率先:shuài xiān|坦率:tǎn shuài|统率:tǒng shuài|草率:cǎo shuài|论语:lún yǔ|模样:mú yàng|漂亮:piào liang|漂泊:piāo bó|铺垫:pū diàn|铺开:pū kāi|铺展:pū zhǎn|铺路:pū lù|悄然:qiǎo rán|" +
  "散文:sǎn wén|松散:sōng sǎn|懒散:lǎn sǎn|标识:biāo zhì|游说:yóu shuì|提防:dī fang|恐吓:kǒng hè|要求:yāo qiú|要求高:yāo qiú gāo|挣扎:zhēng zhá|扎实:zhā shi|扎根:zhā gēn|钻石:zuàn shí|曾国藩:zēng guó fān|大夫:dài fu|" +
  "灾难:zāi nàn|苦难:kǔ nàn|患难:huàn nàn|遇难:yù nàn|勉强:miǎn qiǎng|强迫:qiǎng pò|强求:qiǎng qiú|倔强:jué jiàng|" +
  "歌曲:gē qǔ|作曲:zuò qǔ|戏曲:xì qǔ|曲目:qǔ mù|插曲:chā qǔ|一曲:yì qǔ|舞曲:wǔ qǔ|主题曲:zhǔ tí qǔ|序曲:xù qǔ|元曲:yuán qǔ|" +
  "少年:shào nián|青少年:qīng shào nián|少女:shào nǚ|少儿:shào ér|反省:fǎn xǐng|似的:shì de|" +
  "兴奋:xīng fèn|兴起:xīng qǐ|振兴:zhèn xīng|复兴:fù xīng|新兴:xīn xīng|兴旺:xīng wàng|兴盛:xīng shèng|兴建:xīng jiàn|时兴:shí xīng|" +
  "响应:xiǎng yìng|应对:yìng duì|反应:fǎn yìng|适应:shì yìng|供应:gōng yìng|供应商:gōng yìng shāng|应用:yìng yòng|应急:yìng jí|应聘:yìng pìn|回应:huí yìng|呼应:hū yìng|效应:xiào yìng|相应:xiāng yìng|应邀:yìng yāo|应变:yìng biàn|对应:duì yìng|应酬:yìng chou|应届:yīng jiè|答应:dā ying|感应:gǎn yìng|应战:yìng zhàn|应验:yìng yàn|" +
  "参与:cān yù|参与者:cān yù zhě|与会:yù huì|记载:jì zǎi|转载:zhuǎn zǎi|千载难逢:qiān zǎi nán féng|正月:zhēng yuè|旋转:xuán zhuàn|自转:zì zhuàn|种植:zhòng zhí|耕种:gēng zhòng|种树:zhòng shù|种花:zhòng huā|种地:zhòng dì|投降:tóu xiáng|" +
  "中奖:zhòng jiǎng|中标:zhòng biāo|命中:mìng zhòng|看中:kàn zhòng|击中:jī zhòng|" +
  "成分:chéng fèn|部分:bù fen|大部分:dà bù fen|缘分:yuán fèn|充分:chōng fèn|过分:guò fèn|分量:fèn liàng|水分:shuǐ fèn|份内:fèn nèi|分外:fèn wài|头发:tóu fa|理发:lǐ fà|发型:fà xíng|" +
  "一切:yí qiè|亲切:qīn qiè|迫切:pò qiè|密切:mì qiè|切实:qiè shí|切记:qiè jì|关切:guān qiè|热切:rè qiè|深切:shēn qiè|确切:què qiè|贴切:tiē qiè|真切:zhēn qiè|切身:qiè shēn|心切:xīn qiè|" +
  "相机:xiàng jī|照相:zhào xiàng|真相:zhēn xiàng|亮相:liàng xiàng|相声:xiàng sheng|首相:shǒu xiàng|长相:zhǎng xiàng|数一数二:shǔ yī shǔ èr|不可胜数:bù kě shèng shǔ|数不清:shǔ bu qīng|倒数:dào shǔ|屈指可数:qū zhǐ kě shǔ|" +
  "教书:jiāo shū|教会我:jiāo huì wǒ|教给:jiāo gěi|教我:jiāo wǒ|教你:jiāo nǐ|更新:gēng xīn|更换:gēng huàn|更改:gēng gǎi|更正:gēng zhèng|变更:biàn gēng|更替:gēng tì|自力更生:zì lì gēng shēng|看守:kān shǒu|看护:kān hù|有空:yǒu kòng|空闲:kòng xián|填空:tián kòng|抽空:chōu kòng|空白:kòng bái|空缺:kòng quē|降落:jiàng luò|丢三落四:diū sān là sì|等待:děng dài|待会儿:dāi huì r|待一会儿:dāi yí huì r|" +
  "一只:yì zhī|两只:liǎng zhī|三只:sān zhī|几只:jǐ zhī|船只:chuán zhī|一会儿:yí huì r|会儿:huì r|一点儿:yì diǎn r|这儿:zhè r|那儿:nà r|哪儿:nǎ r|女儿:nǚ ér|儿子:ér zi|儿童:ér tóng|一辈子:yí bèi zi|" +
  "什么:shén me|为什:wèi shén|怎么:zěn me|怎么样:zěn me yàng|这么:zhè me|那么:nà me|多么:duō me|要么:yào me|先生:xiān sheng|谢谢:xiè xie|清楚:qīng chu|时候:shí hou|意思:yì si|明白:míng bai|朋友:péng you|朋友们:péng you men|东西:dōng xi|地方:dì fang|事情:shì qing|喜欢:xǐ huan|知道:zhī dao|告诉:gào su|认识:rèn shi|舒服:shū fu|热闹:rè nao|关系:guān xi|消息:xiāo xi|休息:xiū xi|姑娘:gū niang|爸爸:bà ba|妈妈:mā ma|哥哥:gē ge|姐姐:jiě jie|弟弟:dì di|妹妹:mèi mei|爷爷:yé ye|奶奶:nǎi nai|叔叔:shū shu|宝宝:bǎo bao|太太:tài tai|学生:xué sheng|医生:yī shēng|客气:kè qi|运气:yùn qi|精神:jīng shén|眼睛:yǎn jing|耳朵:ěr duo|嘴巴:zuǐ ba|脑袋:nǎo dai|名字:míng zi|日子:rì zi|样子:yàng zi|打听:dǎ ting|厉害:lì hai|麻烦:má fan|主意:zhǔ yi|本事:běn shi|故事:gù shi|生意:shēng yi|窗户:chuāng hu|衣服:yī fu|起来:qǐ lai|过来:guò lai|出来:chū lai|下来:xià lai|回来:huí lai|进来:jìn lai|起去:qǐ qu|出去:chū qu|回去:huí qu|下去:xià qu|过去:guò qù|里面:lǐ miàn|这里:zhè lǐ|那里:nà lǐ|哪里:nǎ lǐ|心里:xīn li|看看:kàn kan|想想:xiǎng xiang|说说:shuō shuo|聊聊:liáo liao|试试:shì shi|听听:tīng ting|走走:zǒu zou|谈谈:tán tan|指指路:zhǐ zhi lù|" +
  "不好意思:bù hǎo yì si|对不起:duì bu qǐ|看不见:kàn bu jiàn|来不及:lái bu jí|差不多:chà bu duō|了不得:liǎo bu dé|说不定:shuō bu dìng|忍不住:rěn bu zhù|" +
  "第一:dì yī|唯一:wéi yī|统一:tǒng yī|之一:zhī yī|万一:wàn yī|星期一:xīng qī yī|周一:zhōu yī|初一:chū yī|一月:yī yuè|一号:yī hào|一一:yī yī|专一:zhuān yī|单一:dān yī|合一:hé yī|五一:wǔ yī|十一:shí yī|一九:yī jiǔ|一等奖:yī děng jiǎng|大一:dà yī|高一:gāo yī|一线:yí xiàn|" +
  "大厦:dà shà|厦门:xià mén|台州:tāi zhōu|单于:chán yú|勾当:gòu dàng|弄堂:lòng táng|粘贴:zhān tiē|炮制:páo zhì|似乎:sì hū|折腾:zhē teng|折扣:zhé kòu|否极泰来:pǐ jí tài lái|应该:yīng gāi|莅临:lì lín|莘莘学子:shēn shēn xué zǐ|熠熠生辉:yì yì shēng huī|怦然:pēng rán|斟酌:zhēn zhuó|赋能:fù néng|踌躇:chóu chú|冠军:guàn jūn|血液:xuè yè|下载:xià zài|载体:zài tǐ|作坊:zuō fang|划算:huá suàn|暖和:nuǎn huo|掺和:chān huo|附和:fù hè|唱和:chàng hè|圈养:juàn yǎng|蛋挞:dàn tà|模板:mú bǎn|模具:mú jù").split("|").forEach(function (x) { var i = x.indexOf(":"); if (i > 0) WORDS[x.slice(0, i)] = x.slice(i + 1).split(" "); });
  var MAXW = 6;
  var ZI3 = new Set("电子 原子 分子 女子 男子 弟子 才子 孔子 老子 庄子 孟子 王子 父子 母子 亲子 学子 游子 量子 因子 粒子 君子 天子 太子 公子 赤子 质子 中子 离子 莘莘学子".split(" "));

  /* ---------- 工具 ---------- */
  PY["〇"] = "líng";
  var han = function (c) { return /[㐀-鿿〇]/.test(c); };
  var T4 = /[àèìòùǜǹ]/;
  var STOP = /[，。、；：！？,;!?…—]/;
  function S(s) { return new Set(s.split(" ")); }

  /* ---------- 分词：浏览器自带的中文词典；旧浏览器退回到自带词表 ---------- */
  var seg = null;
  try { seg = new Intl.Segmenter("zh", { granularity: "word" }); } catch (e) {}
  var JOIN = S("为什么 怎么样 大家好 会儿 董事长 面对面 有请 来自 赛事 交流会 主持人 企业家 体育 产业 停连 重音 竞争力 同学们 老师们 朋友们 嘉宾 走进 走向 看到 听到 想到 做到 得到 做过 学过 有过 分为 变成 数据分析 人工智能 一会儿 第一 第二 第三 第四 第五");
  function words(s) {
    var out = [], i;
    if (seg) { for (var x of seg.segment(s)) out.push(x.segment); }
    else {
      for (i = 0; i < s.length;) { var n = 1; for (var L = Math.min(MAXW, s.length - i); L > 1; L--) { var t = s.substr(i, L); if (WORDS[t] || JOIN.has(t) || /^[A-Za-z0-9.%]+$/.test(t)) { n = L; break; } } out.push(s.substr(i, n)); i += n; }
    }
    /* 把被拆散的常用词拼回来；把「到了」「了一」这类粘连拆开 */
    var r = [];
    for (i = 0; i < out.length; i++) {
      var a = out[i];
      if (/^[到过完好见成]了$/.test(a)) { r.push(a[0], "了"); continue; }
      for (var k = 3; k >= 1; k--) { var j = out.slice(i, i + k + 1).join(""); if (i + k < out.length && JOIN.has(j)) { a = j; i += k; break; } }
      r.push(a);
    }
    return r;
  }

  /* ---------- 拼音 ---------- */
  function pinyin(s) {
    var cs = Array.from(s), out = cs.map(function (c) { return han(c) ? (PY[c] || "") : ""; }), fixed = {}, i, j;
    var st = {}, p = 0; words(s).forEach(function (w) { st[p] = w; p += Array.from(w).length; });
    for (i = 0; i < cs.length;) {
      var hit = 0;
      for (var L = Math.min(MAXW, cs.length - i); L > 1; L--) {
        var t = cs.slice(i, i + L).join("");
        if (WORDS[t] && !bad(t, cs, i, st)) { WORDS[t].forEach(function (q, k) { out[i + k] = q; fixed[i + k] = 1; }); hit = L; break; }
      }
      i += hit || 1;
    }
    for (i = 0; i < cs.length; i++) {
      var c = cs[i], pv = cs[i - 1] || "", nx = cs[i + 1] || "", w = st[i];
      if (fixed[i]) continue;
      if (c === "子" && han(pv)) { var two = pv + c; out[i] = ZI3.has(two) ? "zǐ" : "zi"; }
      if (c === "子" && /[女孙公夜时]/.test(nx) && !han(pv)) out[i] = "zǐ";
      if (c === "地" && i > 1 && pv === cs[i - 2] && han(nx)) out[i] = "de";
      if (c === "地" && w === "地" && han(pv) && han(nx) && !/[这那此当本各两]/.test(pv)) out[i] = "de";
      if (c === "长" && i && /[部院校会董事社团局处科组班队店厂市省州县区镇村营连排]/.test(pv) && !/[期久远短时度]/.test(nx)) out[i] = "zhǎng";
      if (c === "得" && /[还就都也必总可]/.test(pv) && han(nx)) out[i] = "děi";
      if (c === "得" && /[我你您他她们咱]/.test(pv) && (/[先把去走来想找]/.test(nx) || /^出[去来门发]/.test(nx + (cs[i + 2] || "")))) out[i] = "děi";
      if (c === "为" && /[以成作称视分变化定]/.test(pv)) out[i] = "wéi";
      if (c === "只" && /[一二两三四五六七八九十几这那每]/.test(pv)) out[i] = "zhī";
      if (c === "儿" && /[会点事玩这那哪花块味劲]/.test(pv)) out[i] = "r";
      if (c === "里" && /[心手家眼夜校园城屋嘴梦]/.test(pv)) out[i] = "lǐ";
    }
    /* 变调：一、不 */
    var NUM = /[零〇一二三四五六七八九十百千万亿两\d]/;
    for (i = 0; i < cs.length; i++) {
      if (fixed[i]) continue;
      var a = cs[i - 1] || "", b = cs[i + 1] || "", nb = out[i + 1] || "";
      if (cs[i] === "一") {
        if (a && a === b && han(a) && !NUM.test(a)) out[i] = "yi";
        else if (!han(b) || (a === "月" && /[日号]/.test(b)) || /[第初]/.test(a) || /[十零〇二三四五六七八九]/.test(a) || /[一二三四五六七八九零〇]/.test(b)) out[i] = "yī";
        else out[i] = (T4.test(nb) || b === "个") ? "yí" : "yì";
      } else if (cs[i] === "不") {
        if (a && a === b) out[i] = "bu";
        else if (T4.test(nb)) out[i] = "bú";
      }
    }
    return out;
  }
  /* 词表里容易误伤的：只有分词也认它（或不跨词）时才用 */
  function bad(t, cs, i, st) {
    var nx = cs[i + t.length] || "", pv = cs[i - 1] || "";
    if (t === "都会区" || t.length > 2) return false;
    if (/^(为人|为主|为首|为期|为例)$/.test(t)) return han(nx) && t === "为人" && /[民类们才]/.test(nx) || (t === "为主" && /[持办讲]/.test(nx)) || (t === "为例" && nx === "会") || (t === "为期" && nx === "末");
    if (/^(一号|一月|大一|高一|十一|一线)$/.test(t)) return (t === "大一" && /[些点步批]/.test(nx)) || (t === "高一" && /[些点]/.test(nx)) || (t === "一线" && false);
    if (t === "还给") return /[我你您他她它大咱]/.test(nx) && /[讲说带送做]/.test(cs.slice(i + 2, i + 6).join(""));
    if (t === "还原" || t === "当真") return false;
    if (t === "人为" || t === "大为" || t === "转为") return han(nx) && /[了什何]/.test(nx);
    if (t === "得出") return /[去来发门]/.test(nx);
    if (t === "还得") return false;
    if (t === "我得" || t === "你得" || t === "就得" || t === "都得" || t === "也得") return !han(nx) || /[到知出了奖分意]/.test(nx);
    if (t === "会长" || t === "部长" || t === "家长") return /[期久远]/.test(nx);
    if (t === "上当" || t === "相干" || t === "干货") return false;
    if (t === "行列" || t === "同行") return false;
    if (t === "教我" || t === "教你") return pv === "请" ? false : false;
    if (t === "中标" || t === "看中") return /[准题国]/.test(nx);
    if (t === "相机") return false;
    if (t === "好学") return /[生校]/.test(nx);
    if (t === "长得") return false;
    return false;
  }

  /* ---------- 词性小表（只放判断停连重音要用的） ---------- */
  var TOPIC = S("现在 此刻 下面 首先 其次 最后 接下来 目前 同时 因此 然而 如今 近年来 随后 届时 另外 此外 总之 毕业后 大学期间");
  var HEADV = S("是 有 说 认为 觉得 发现 希望 相信 表示 知道 看到 看见 听到 想 想要 意识到 明白 感谢 欢迎 祝 祝愿 预祝 邀请 有请 请 来自 分为 变成 成为 作为 叫做 包括 需要 就是 还是 可能 可以 能够");
  var PREP = S("在 从 把 将 对 对于 关于 向 为 为了 给 用 以 由 被 跟 和 与 及 以及 并 并且 而 而且 但 或 或者 还是 让 使 使得 随着 通过 按照 根据 围绕 往 朝 比 就 才 都 也 还 又 能 能够 可以 可能 应该 必须 一定 会 将会 正在 已经 已 曾 不仅 不只 不再 不用 没有 依然 仍然 始终 共同 此次 这次 一起 一共 总共 分别 专门 特意");
  var VERB = S("进入 走进 走向 举行 举办 来自 变成 成为 分为 分享 参与 做过 做 学习 学会 看见 看到 感受 感受到 带来 带动 落地 完成 实现 推动 提供 打造 建立 创造 创办 负责 担任 主持 组织 策划 解决 帮助 支持 选择 开始 启动 开启 见证 共同 相聚 齐聚 欢聚 迎来 走过 经历 获得 取得 赢得 超过 达到 提升 提高 降低 减少 增加 改变 影响 决定 面对 需要 希望 愿意 准备 介绍 说明 展示 发布 研究 发现 提出 使用 运用 结合 转到 转化 留下 记住 停留 期待 邀请 请 送上 致以 表示 发展 探讨 讨论 聊 讲 讲述 拥有 具备 赴 抽出 回到 来到 站在 坐在 属于 等于 意味着 只是 就是 是 有 没有 不是 而是 说 问 想 等 用 靠 找 写 拿 放 送 接 学 教 听 看 走");
  var NOLEFT = S("的 地 得 不 没 很 最 更 太 非常 十分 特别 一 第 这 那 每 各 某 几 该 本 此 多 大 小 老 新 好 我的 在 从 把 将 对 向 为 给 用 以 由 被 跟 和 与 及 或 而 并 但 就 才 都 也 还 又 再 只 仅 能 会 要 想 可 可以 应该 必须 可能 已经 正在 曾 让 使 请 是 有 叫 这个 那个 这些 那些 每个 每位 每一 一个 一位 一场 一次 一种 一条 一份 两 两个 三 四 五 六 七 八 九 十 百 千 万 超过 近 约 来 去 越 边 所 之 等 如果 因为 虽然 怎么 如何 为什么 什么 哪些 哪 多少 谁 何");
  var NORIGHT = S("的 地 得 了 着 过 们 吗 呢 吧 啊 呀 啦 嘛 等 等等 之 里 上 中 下 内 外 时 后 前 间 来 去 起来 下来 出来 下去 个 位 名 场 次 年 月 日 号 点 分 岁 种 条 份 件 句 步 天 家 届 项 支 段 人次 而言 来说 来讲 之间 之后 之前 以上 以下 以来 以内 左右 一样 似的 这样 先生 女士 教授 老师 同学 们 到 在 成 给 好 完 见 住 掉 会儿");
  var FUNC = S("的 地 得 了 着 过 们 吗 呢 吧 啊 呀 啦 嘛 等 等等 是 有 在 从 把 将 对 向 为 给 用 以 由 被 跟 和 与 及 以及 或 或者 而 并 并且 但 但是 就 才 都 也 还 又 再 只 能 会 要 想 可 可以 可能 已经 正在 让 使 请 来 去 上 下 里 中 内 外 时 后 前 间 到 个 位 名 场 次 种 条 份 件 句 我 你 您 他 她 它 我们 你们 他们 她们 大家 自己 咱们 这 那 这个 那个 这些 那些 这里 那里 各位 每 每位 每个 很多 许多 各 一 一个 一位 一下 一些 一样 来说 来讲 而言 之后 之前 以后 以前 时候 起来 下来 出来 过来 所以 因为 如果 虽然 然后 于是 今天 现在 下面 首先 接下来 什么的 先生 女士 教授 老师 同学 同学们 朋友们 嘉宾 很 太 说 叫 做 没 不 先 身上 谢谢 感谢 欢迎 呢 哦 会儿 开始 进行 一起 尊敬 亲爱 尊敬的 亲爱的".concat(" 第 之 所 其 此 该 本 来自 以上 左右 方面 当中 其中 为了 通过 一会儿 一下子 起步 出发 结束 结合 分别 同样 也是 就是 交流 过来 站在 坐在 走在 来到 在这里 在这儿"));
  var TITLE = /^(先生|女士|教授|老师|博士|院长|主任|总监|总裁|校长|会长|董事长|经理|主席|书记|局长|部长)$/;
  var FOCUS = { "真正": 1, "唯一": 1, "关键": 0, "核心": 0, "必须": 1, "一定": 1, "只有": 1, "永远": 1, "绝对": 1, "从未": 1, "第一次": 0, "从来": 1, "亲手": 1, "亲自": 1, "整整": 1, "超过": 1, "突破": 1, "不仅": 1, "而是": 1, "却是": 1, "反而": 1, "尤其": 1, "特别是": 1, "更是": 1, "正是": 1, "恰恰": 1, "首次": 0, "全新": 0, "靠": 1 };
  var CNNUM = /^(上百|上千|上万|成百上千|数百|数千|数万|近百|近千|近万)$|^[零〇一二三四五六七八九十百千万亿两半几多数近约超\d.,%]+$/;
  var UNIT = /^(个|位|名|场|次|年|月|日|号|天|分钟|小时|秒|岁|种|条|份|件|句|步|家|届|项|支|段|人次|人|万人|倍|元|块|亿|万|千|百|多|余|多年|多场|多个|多家|米|公里|度|遍|层|轮|大|部分|环节|专业|页|字|年来|年间|周|周年|季|章|道|把|张|篇|本|台|套|类)$/;

  /* ---------- 主流程 ---------- */
  var APPLAUSE = /(掌声|鼓掌|有请|欢迎|感谢|谢谢|干杯|正式开始|圆满(结束|成功)|起立)/;
  function annotate(text, opt) {
    opt = opt || {}; var den = opt.density == null ? 1 : opt.density;
    var raw = String(text || "").replace(/\r/g, "").split("\n"), lines = [], wid = 0;
    raw.forEach(function (ln, li) {
      var s = ln.trim(); if (!s) { if (lines.length && lines[lines.length - 1].kind !== "gap") lines.push({ kind: "gap", chars: [] }); return; }
      var kind = /^(【.*】|\[.*\]|（.*）|\(.*\))$/.test(s) ? "stage" : /^#{1,3}\s*/.test(s) ? "head" : "text";
      if (kind === "head") s = s.replace(/^#{1,3}\s*/, "");
      if (kind === "text" && s.length <= 14 && !/[，。！？：；,.!?:;]$/.test(s) && /^([一二三四五六七八九十]+、|第[一二三四五六七八九十\d]+[部分章节环节页])/.test(s)) kind = "head";
      var cs = Array.from(s), ps = pinyin(s), ch = [], p = 0;
      words(s).forEach(function (w) { var a = Array.from(w); wid++; a.forEach(function (c) { ch.push({ c: c, py: ps[p], st: 0, w: wid, m: "", skip: 0 }); p++; }); });
      var dep = 0; ch.forEach(function (x) { if (/[（(【\[]/.test(x.c)) dep++; x.skip = kind === "stage" || dep > 0 ? 1 : 0; if (/[）)】\]]/.test(x.c)) dep = Math.max(0, dep - 1); });
      lines.push({ kind: kind, chars: ch });
      var nextStage = /^(【|（|\()/.test((raw.slice(li + 1).find(function (x) { return x.trim(); }) || "").trim()) && /掌声|鼓掌|起立|停顿|音乐/.test(raw.slice(li + 1).find(function (x) { return x.trim(); }) || "");
      var last = !raw.slice(li + 1).some(function (x) { return x.trim() && !/^(【|（|\()/.test(x.trim()); });
      if (kind === "text") mark(ch, den, nextStage, last);
    });
    while (lines.length && lines[lines.length - 1].kind === "gap") lines.pop();
    return { lines: lines };
  }

  function mark(ch, den, nextStage, last) {
    /* 切成小句 */
    var n = ch.length, cl = [], s = 0, i;
    for (i = 0; i < n; i++) {
      if (ch[i].skip) { if (s < i) cl.push([s, i, ""]); s = i + 1; continue; }
      if (STOP.test(ch[i].c) || (ch[i].c === "." && (/\s/.test((ch[i + 1] || { c: " " }).c) || /[^\x00-\x7f]/.test((ch[i - 1] || {}).c || "")))) {
        var e = i; while (e + 1 < n && /[，。、；：！？,;!?…—”’」』》）)"]/.test(ch[e + 1].c) && !ch[e + 1].skip) e++;
        var punc = ""; for (var k = i; k <= e; k++) punc += ch[k].c;
        cl.push([s, i, punc, e]); s = e + 1; i = e;
      }
    }
    if (s < n) cl.push([s, n, "", n - 1]);
    cl = cl.filter(function (c) { return c[1] > c[0] || c[2]; });
    var txt = function (a, b) { var r = ""; for (var k = a; k < b; k++) r += ch[k].c; return r; };
    var size = function (a, b) { var r = txt(a, b); return (r.match(/[㐀-鿿]/g) || []).length + (r.match(/[A-Za-z]+/g) || []).length * 2 + (r.match(/\d/g) || []).length; };

    cl = cl.filter(function (c, q) { return !(q === 0 && /^(\d{1,2}|[一二三四五六七八九十])$/.test(txt(c[0], c[1])) && /^[.、．]/.test(c[2])); });
    if (!cl.length) return;
    /* 标点处的停 */
    var sentStart = 0;
    cl.forEach(function (c, q) {
      var p = c[2], at = c[3] == null ? c[1] - 1 : c[3], nx = cl[q + 1]; if (at < 0 || at >= n) return;
      var m = "", end = !nx;
      var sent = txt(cl[sentStart][0], c[1]);
      if (/[。！？!?.]/.test(p) || (end && !/[，、,]/.test(p))) {
        m = "//";
        if (/[！!]/.test(p) && APPLAUSE.test(sent) && !/^(谢谢|感谢)[^，]{0,6}$/.test(sent) && (end || nextStage)) m = "‖";
        if (end && (nextStage || last)) m = "‖";
      } else if (/…/.test(p)) m = "//";
      else if (/—/.test(p)) m = /(是|却|叫|做|为|有)$/.test(txt(c[0], c[1])) ? "‖" : "/";
      else if (/[：:]/.test(p)) m = end ? "//" : "/";
      else if (/[；;]/.test(p)) m = "//";
      else if (/、/.test(p)) m = nx && size(c[0], c[1]) <= 3 + (/^(一|二|三|四|五|六|七|八|九|十)$/.test(txt(c[0], c[1])) ? 9 : 0) && size(nx[0], nx[1]) <= 3 ? "⌒" : "/";
      else if (/[，,]/.test(p)) m = "/";
      ch[at].m = m;
      if (/[。！？!?.；;]/.test(p)) sentStart = Math.min(q + 1, cl.length - 1);
    });

    /* 长句里面的停和连 */
    var toks = function (a, b) { var r = [], k = a; while (k < b) { var e = k + 1; while (e < b && ch[e].w === ch[k].w) e++; r.push({ a: k, b: e, t: txt(k, e) }); k = e; } return r; };
    var inq = []; (function () { var d = 0; for (var k = 0; k < n; k++) { if (/[《“「『]/.test(ch[k].c)) d++; inq[k] = d > 0; if (/[》”」』]/.test(ch[k].c)) d = Math.max(0, d - 1); } })();
    var LIM = [15, 11, 9][den];
    function split(a, b, depth) {
      var T = toks(a, b), tot = size(a, b), best = null;
      if (tot < (TOPIC.has((T[0] || {}).t) ? 6 : LIM) || T.length < 2) return;
      for (var k = 1; k < T.length; k++) {
        var L = T[k - 1].t, R = T[k].t, at = T[k].a, l = size(a, at), r = size(at, b), sc = 0;
        if (inq[at] && inq[at - 1]) continue; if (/^(我们|我|你|你们|您|他|他们|她|她们|它|咱们|谁)$/.test(L) && l < 5) continue;
        if (!han(R[0]) && !/[《“「A-Za-z\d]/.test(R[0])) continue;
        var topic = k === 1 && TOPIC.has(L) && !(L === "最后" && /^[一两几\d这那的]/.test(R));
        if ((l < 3 && !topic) || r < 3) continue;
        if (topic) sc += 5;
        if (!topic && !/^[《“「]/.test(R) && (NOLEFT.has(L) && !(L === "的" && r >= 5))) continue;
        if (NORIGHT.has(R) || (CNNUM.test(L) && (UNIT.test(R) || CNNUM.test(R)))) continue;
        if (L === "的") sc -= 1.2; if (l < 4) sc -= 1; if (T[k + 1] && T[k + 1].t === "的" && VERB.has(R)) sc -= 2; if (/^(是|有)$/.test(R) && r <= 4) continue;
        if (PREP.has(R)) sc += 2.6; else if (VERB.has(R)) sc += 2.4;
        if (/^(和|与|及|以及|而|但|并|并且)$/.test(R)) sc += r >= 4 && l >= 4 ? .8 : -2.5;
        if (L === "了" || L === "过") sc += 1.4;
        if (/^(来说|来讲|而言|时|后|之后|以后|里|上|中|之间|时候|之前|们|同学|同学们|嘉宾|老师|朋友|心里|现场|学校|一下|两位|各位|大家|平时|当中|期间|以来)$/.test(L)) sc += 1.5;
        if (HEADV.has(L) && !NOLEFT.has(L)) sc += 1;
        if (/^(是|有|为|叫)$/.test(R) && l >= 4) sc += .4;
        if (k > 1 && T[k - 2] && /^(在|从|对|向|把|将|用|以|跟)$/.test(T[k - 2].t) && PREP.has(R) === false && VERB.has(R)) sc += .8;
        if (T[k - 2] && T[k - 2].t === "的" && !topic) sc -= 1.3;
        if (/^[《“「]/.test(R)) sc += 3.5;
        sc -= topic ? 0 : Math.abs(l / tot - .5) * 3.2;
        if (!best || sc > best.sc) best = { sc: sc, at: at, l: l, r: r, topic: topic };
      }
      if (!best || best.sc < [1.6, .8, .1][den]) return;
      ch[best.at - 1].m = !best.topic && tot >= 19 && !depth ? "/" : "⌒";
      if (depth < 2) { split(a, best.at, depth + 1); split(best.at, b, depth + 1); }
    }
    cl.forEach(function (c) { if (c[1] > c[0]) split(c[0], c[1], 0); });

    /* 到小句末尾（或下一个停连处）不超过 max 个字，就整段一起读重 */
    function tail(T, x, max) { var e = x; while (T[e + 1] && !ch[T[e].b - 1].m) e++; while (e > x && /^(的|了|呢|吗|吧|啊|呀|来|去|身上|是)$/.test(T[e].t)) e--; return size(T[x].a, T[e].b) <= max ? e : -1; }
    /* 重音 */
    var sents = [], cur = [];
    cl.forEach(function (c) { if (c[1] > c[0]) cur.push(c); if (/[。！？!?；;]/.test(c[2])) { if (cur.length) sents.push(cur); cur = []; } }); if (cur.length) sents.push(cur);
    sents.forEach(function (st) {
      var any = 0, gap = 9, all = txt(st[0][0], st[st.length - 1][1]), tot = size(st[0][0], st[st.length - 1][1]);
      if (tot <= 4 && !/好$/.test(all)) return;
      st.forEach(function (c, ci) {
        var T = toks(c[0], c[1]), C = [], k, j, body = txt(c[0], c[1]);
        var add = function (a, b, v) { var h = /^(已经|还|也|都|就|才|会|能|可以|可能|要|想)(?=..)/.exec(txt(a, b)); if (h && v < 5) a += h[1].length; while (b > a && /^[的了呢吗吧啊呀.,!?;:]$/.test(ch[b - 1].c)) b--; if (b > a) C.push({ a: a, b: b, v: v }); };
        /* 书名、引号里的话 */
        for (k = c[0]; k < c[1]; k++) if (/[《“「『]/.test(ch[k].c)) { for (j = k + 1; j < n && !/[》”」』]/.test(ch[j].c); j++); if (j - k <= 24) { add(k, Math.min(j + 1, n), 6); } k = j; }
        var g = /(早上|上午|中午|下午|晚上|大家|你们|同学们)好$/.exec(body);
        if (g) add(c[1] - (/(早上|上午|中午|下午|晚上)好$/.test(body) ? 3 : 1), c[1], 5);
        /* 活动名称整体重读 */
        var nm0 = /^(我叫|我是|我的名字叫|我的名字是)(.{2,4})$/.exec(body); if (nm0 && !/(来自|主持|负责|一名|一个|学生|老师|[A-Za-z])/.test(nm0[2])) add(c[1] - nm0[2].length, c[1], 5);
        var sup = /最.*的(是|就是)([^是]{2,7})$/.exec(body); if (sup) add(c[1] - Array.from(sup[2]).length, c[1], 5);
        var ev = /(交流会|发布会|大会|年会|论坛|峰会|盛典|典礼|晚会|晚宴|大赛|音乐会|分享会|座谈会|研讨会|展览|开幕式|闭幕式|颁奖礼|婚礼)(的现场|现场)?$/.exec(body), c1 = c[1] - (ev && ev[2] ? ev[2].length : 0);
        if (ev) { var b1 = -1; T.forEach(function (t, x) { if (/^(举行|举办|参加|来到|召开|出席|迎来|走进|欢迎|是|的)$/.test(t.t)) b1 = x + 1; else if (b1 < 0 && /^\d{4}$/.test(t.t)) b1 = x; }); if (b1 >= 0 && T[b1] && size(T[b1].a, c1) >= 3 && size(T[b1].a, c1) <= 22) add(T[b1].a, c1, 5.2); }
        /* 「……是：」「……分为：」后面的并列项，逐项重读 */
        var pc = st[ci - 1], li0 = ci; while (li0 > 0 && /、/.test(st[li0 - 1][2])) li0--; var head = st[li0 - 1];
        if (head && /[：:]/.test(head[2]) && size(c[0], c[1]) <= 10 && !/^(还有|以及|请|我|你|您|他|她|杨|各)/.test(body) && (li0 !== ci || /、/.test(c[2]) || /(是|为|叫|环节)$/.test(txt(head[0], head[1])))) add(c[0], c[1], 4.5);
        T.forEach(function (t, x) {
          var nx = T[x + 1], pv = T[x - 1], e;
          if (inq[t.a]) return;
          /* 数字 + 量词 + 名词 */
          if (CNNUM.test(t.t) || /^第[一二三四五六七八九十\d]+/.test(t.t) || /^[一二两三四五六七八九十百千万\d]+多?[个位名场次年天种条件步家届项支段人]$/.test(t.t)) {
            if (pv && CNNUM.test(pv.t)) return;
            e = x; while (T[e + 1] && (CNNUM.test(T[e + 1].t) || UNIT.test(T[e + 1].t))) e++;
            var s1 = txt(t.a, T[e].b), weak = /^(一|一个|一位|一下|一些|一点|一起|一种|一场|一次|一家|一条|一份|两位|几位|多|一年|几|半|一样|万一|十分|千万)$/.test(s1);
            if (/^\d{4}$/.test(t.t) && nx && /年/.test(nx.t)) weak = true;
            if (/^第/.test(s1)) { add(t.a, T[e + 1] && size(t.a, T[e + 1].b) <= 5 ? T[e + 1].b : T[e].b, /[，,]/.test(c[2]) ? 1.2 : 2.4); return; }
            if (pv && pv.t === "每") return; if (/^一[个位名场次段种条份件家步句天]$/.test(s1)) weak = true;
            if (T[e + 1] && (!T[e + 2] || FUNC.has(T[e + 2].t) || VERB.has(T[e + 2].t)) && /(个|大|种|项|条|位|份|件)$/.test(s1) && T[e + 1].t.length >= 2 && !FUNC.has(T[e + 1].t) && !VERB.has(T[e + 1].t) && !PREP.has(T[e + 1].t) && size(t.a, T[e + 1].b) <= 6) e++;
            else if (/^一/.test(s1) && T[e + 1] && T[e + 1].t === "的") return;
            add(t.a, T[e].b, weak ? (/^一个/.test(s1) && e > x ? 2.6 : 1.2) : pv && /^(只有|仅有|只|仅|超过|突破)$/.test(pv.t) ? 5.6 : 4.6);
          }
          /* 人名：称谓前面 */
          if (TITLE.test(t.t) && pv && x >= 1) { var b0 = x; while (b0 > 0 && size(T[b0 - 1].a, t.a) <= 3 && !FUNC.has(T[b0 - 1].t) && !/^(有请|欢迎|感谢|谢谢|各位|是|尊敬)$/.test(T[b0 - 1].t)) b0--; var nm = txt(T[b0].a, t.a), ln = size(T[b0].a, t.a); if (ln >= 2 && ln <= 4 && !/(产业|大学|学院|公司|集团|特邀|知名|优秀)/.test(nm) && (t.t === "先生" || t.t === "女士" || (b0 === 0 && ln <= 3) || /(有请|欢迎)$/.test(T[b0 - 1] ? T[b0 - 1].t : ""))) add(T[b0].a, t.a, 5.5); }
          if (/^[A-Z][A-Za-z ]+$/.test(t.t)) add(t.a, t.b, 3.6);
          if (t.t === "主持人" && nx && size(nx.a, c[1]) >= 2 && size(nx.a, c[1]) <= 4) add(nx.a, c[1], 5);
          /* 最…… */
          if (/^最/.test(t.t) && t.t !== "最后" && t.t !== "最近") { e = x; while (T[e + 1] && size(t.a, T[e + 1].b) <= 6 && (e === x || T[e].t === "的" || T[e + 1].t === "的")) e++; { var ee = tail(T, x, 8); add(t.a, T[ee > 0 ? ee : e].b, 4.8); } }
          /* 疑问词 */
          if (/^(怎么|怎样|如何|为什么|为何|哪些|多少|什么样|什么|谁|哪里)$/.test(t.t) && !/^(这|那|没)$/.test(pv ? pv.t : "")) {
            if (t.t === "什么" && pv && !FUNC.has(pv.t) && x === T.length - 1) add(pv.a, t.b, 4.3);
            else if (t.t === "什么" && x === T.length - 1) add(t.a, t.b, 1.5);
            else if (nx && /^(才能|让|使)$/.test(nx.t)) add(t.a, nx.b, 1.4);
            else { e = size(t.a, c[1]) <= 9 ? T.length - 1 : tail(T, x, 9); if (e < 0) { e = x; while (T[e + 1] && size(t.a, T[e + 1].b) <= 4) e++; } add(t.a, T[e].b, 4.2); }
          }
          /* 强调副词、转折 */
          if (Object.prototype.hasOwnProperty.call(FOCUS, t.t)) {
            if (!FOCUS[t.t]) add(t.a, t.b, 3.6);
            else { e = tail(T, x, 9); if (e > x && !/^(而是|却是|更是|正是|不仅|反而|尤其|特别是|靠)$/.test(t.t)) { add(t.a, T[e].b, 4.7); return; } if (/^(而是|却是|更是|正是|不仅|反而)$/.test(t.t) && e < 0) return; e = x + 1; while (T[e] && (FUNC.has(T[e].t) || T[e].t === "的")) e++; if (T[e]) { var s0 = /^(而是|却是|更是|正是|不仅|反而|尤其|特别是)$/.test(t.t) ? T[e].a : t.a; while (T[e + 1] && size(s0, T[e + 1].b) <= 6 && !PREP.has(T[e + 1].t) && !FUNC.has(T[e + 1].t)) e++; add(s0, T[e].b, 4.7); } else add(t.a, t.b, 3); }
          }
        });
        var m = /^从(.{2,7})到(.{2,8})$/.exec(body); if (m) { add(c[0], c[1], 4.4); }
        var cmp = /(不是|而不是)(.{1,8})$/.exec(body); if (cmp && size(c[1] - Array.from(cmp[2]).length, c[1]) <= 6) add(c[1] - Array.from(cmp[2]).length, c[1], 3.4);
        /* 没有特别线索：自然重音落在最后一个实词 */
        var d = T.length - 1; while (d >= 0 && (FUNC.has(T[d].t) || NORIGHT.has(T[d].t) || inq[T[d].a] || (d > 0 && /^(听|看|用|讲|说|做)$/.test(T[d].t) && /人$/.test(T[d - 1].t)) || !/[㐀-鿿A-Za-z\d]/.test(T[d].t))) d--;
        if (d >= 0) { var a0 = d; if (d > 0 && size(T[d - 1].a, T[d].b) <= 5 && T[d - 1].t.length > 1 && !FUNC.has(T[d - 1].t) && !PREP.has(T[d - 1].t) && !VERB.has(T[d - 1].t) && !TOPIC.has(T[d - 1].t)) a0 = d - 1; if (T[d].t.length === 1 && d > 0 && T[d - 1].t.length === 1 && !FUNC.has(T[d - 1].t)) a0 = d - 1; add(T[a0].a, T[d].b, 2.2 + (ci === st.length - 1 ? .5 : 0)); }
        C.sort(function (x, y) { return y.v - x.v || x.a - y.a; });
        var TH = [4.5, 3.3, 2][den], took = 0, short = size(c[0], c[1]) <= 3 && st.length > 1;
        C.forEach(function (o) {
          if (took >= (den === 2 ? 2 : size(c[0], c[1]) > 14 ? 2 : 1)) return;
          for (var z = o.a; z < o.b; z++) if (ch[z].st || ch[z].skip) return;
          var lastc = ci === st.length - 1;
          var need = !any && lastc && den > 0 || (!took && gap >= [9, 2, 1][den] && !short && ci > 0);
          if (o.v >= TH || (need && !short && !(o.v < 3 && size(c[0], c[1]) < 8 && /^(请|谢谢|感谢|欢迎)/.test(body))) ) { for (z = o.a; z < o.b; z++) ch[z].st = 1; took++; any++; gap = 0; }
        });
        if (!took) gap = gap === 9 ? 1 : gap + 1;
        /* 重音里不放停连 */
        for (var z = c[0]; z < c[1] - 1; z++) if (ch[z].st && ch[z + 1].st && ch[z].m === "⌒") ch[z].m = "";
      });
    });
  }

  /* ---------- 时长 ---------- */
  var BEAT = { "/": .35, "//": .8, "‖": 1.8, "⌒": 0 };
  function digits(s) { return s.length; }
  function timing(doc, rate) {           /* rate：每分钟多少个音节；返回总秒数，并给每个字写上开始时间 t */
    var t = 0, per = 60 / (rate || 220), syl = 0;
    doc.lines.forEach(function (l) {
      l.chars.forEach(function (x, i) {
        x.t = t; if (x.skip || l.kind === "stage" || l.kind === "head") return;
        var v = han(x.c) ? (x.py === "r" ? .2 : 1) : /\d/.test(x.c) ? 1.2 : /[A-Za-z]/.test(x.c) ? .38 : x.c === "%" ? 3 : 0;
        syl += v; t += v * per + (BEAT[x.m] || 0);
      });
    });
    return { sec: t, syl: Math.round(syl) };
  }
  /* 纯文字版：重音用【】括起来，方便发微信、存备忘录 */
  function toText(doc) {
    return doc.lines.map(function (l) {
      if (l.kind === "gap") return "";
      var r = "", on = 0; l.chars.forEach(function (x, i) { if (x.st && !on) { r += "【"; on = 1; } r += x.c; var nx = l.chars[i + 1]; if (on && (!nx || !nx.st)) { r += "】"; on = 0; } if (x.m) r += x.m === "⌒" ? "⌒" : " " + x.m + " "; }); return r.trim();
    }).join("\n");
  }
  /* 一个字可能的其他读音（给「改拼音」用） */
  var ALT = {}; Object.keys(WORDS).forEach(function (w) { Array.from(w).forEach(function (c, i) { var p = WORDS[w][i]; if (!p || p === "r") return; (ALT[c] = ALT[c] || new Set()).add(p); }); });
  function alts(c, now) { var s = new Set([now]); if (PY[c]) s.add(PY[c]); if (ALT[c]) ALT[c].forEach(function (p) { s.add(p); }); if (c === "一") ["yī", "yí", "yì"].forEach(function (p) { s.add(p); }); if (c === "不") ["bù", "bú"].forEach(function (p) { s.add(p); }); s.delete(""); return Array.from(s); }
  return { annotate: annotate, pinyin: pinyin, words: words, timing: timing, toText: toText, alts: alts, segmenter: !!seg };
});
