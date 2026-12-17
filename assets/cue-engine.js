/*! 上台小助手 · 自动停连重音 + 拼音（纯本机计算，不联网）
 * / 短停（半拍） // 中停（一拍） ‖ 大停（两拍） ⌒ 连（不换气，带过去） 重音标红
 * 词表 cue-words.js、多音词 cue-readings.js 由词典生成；测试 tests/cue.test.mjs
 *   Cue.annotate(text, {density: 0|1|2}) → {lines: [{kind, chars: [{c, py, st, w, m, skip}]}]}
 */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./cue-pinyin.js"), require("./cue-words.js"), require("./cue-readings.js"), require("./cue-pause.js"), require("./cue-stress.js"), require("./cue-more.js"));
  else root.Cue = factory(root.CUE_PY, root.CUE_WORDS, root.CUE_READ, root.CUE_PAUSE, root.CUE_STRESS, root.CUE_MORE);
})(typeof self !== "undefined" ? self : this, function (RAW, DICT, READ, PAUSE, STRESS, MORE) {
  "use strict";
  var PY = {};
  RAW.split("|").forEach(function (g) { var i = g.indexOf(":"), p = g.slice(0, i); Array.from(g.slice(i + 1)).forEach(function (c) { PY[c] = p; }); });

  /* ---------- 词里的读音（多音字、轻声） ---------- */
  var WORDS = {};
  ("行业:háng yè|姓曾:xìng zēng|切切实实:qiè qiè shí shí|一百一十:yì bǎi yī shí|同行:tóng háng|银行:yín háng|行情:háng qíng|行列:háng liè|外行:wài háng|内行:nèi háng|各行各业:gè háng gè yè|排行:pái háng|排行榜:pái háng bǎng|行长:háng zhǎng|本行:běn háng|一行字:yì háng zì|" +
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

  /* ---------- 分词：自带词表，每台手机结果都一样 ---------- */
  var LEX = new Map(), LOGT = Math.log(6e7), CODE = "0123456789abcdefghijklmnop";
  (DICT || "").split("|").forEach(function (g) {
    var p = g[0], f = CODE.indexOf(g[1]), n = +g[2], lp = (f + .5) * Math.LN2 - LOGT;
    for (var i = 3; i < g.length; i += n) LEX.set(g.substr(i, n), { p: p, f: lp });
  });
  var NU = /^[二三四五六七八九十百千万两几]+(个|位|年|月|日|天|岁|次|场|名|家|件|条|种|人|元|分|点|号|届|层|倍|句|步|张|首|台|本|周|小时|分钟|公斤|公里|米|块|支|队|站|句话|个人|个月)$/;
  LEX.forEach(function (v, w) { if (NU.test(w) && !/^(十分|百分)$/.test(w) || v.p === "m" && w.length > 1 && /^[二三四五六七八九十百千万两几数]/.test(w) && !/^(十分|千万|万一|百分之|数百|数千|数万|几乎)$/.test(w)) LEX.delete(w); });
  /* 词表里没有的、或词性在讲稿里用法不同的 */
  (function () {
    var add = function (p, ws, f) { ws.split(" ").forEach(function (w) { var o = LEX.get(w); LEX.set(w, { p: p, f: Math.max(o ? o.f : -99, f || -9.5) }); }); };
    add("v", "有请 停下来 慢下来 降下来 静下来 留下来 带好 谢谢 祝贺 复盘 重达 全长 长达 高达 多达 连 当真 晚点 到场 走进 走向 走过 来自 分为 变成 成为 看到 听到 想到 做到 听懂 看懂 读懂 学会 下单 落地 赋能 破圈 复盘 上线 下雪 起步 结冰 征服 指路 讲述 致以 携手 并肩 点亮 加入 打造 登台 上台 转到 转化 起草 相识 相爱 相遇 相聚 相守 等到");
    add("g", "互动 策划 分享 提问 交流 演讲 致辞 主持 评估 实践 经营 创业 就业 实习 科研 对话 合作 研究 调查 服务 管理 表演 培训 投资 消费");
    add("n", "年会 二维码 新人奖 复购率 终点站 东站 大屏幕 新品 市场部 财务部 人事部 观众 校友 药盒 抽奖环节 这一刻 那一刻 选手 讲解员 评委 班主任 汇报人 工作 决定 外出 越野赛 马拉松 入冬以来 贵公司 主讲人 主持人 发布会 交流会 分享会 音乐会 企业家 竞争力 供应商 同学们 老师们 朋友们 女士们 先生们 孩子们 家人们 伙伴们 来宾 嘉宾 歌手 真实感 仪式感 幸福感 安全感 话筒 人流 注意力 短视频 大模型 人工智能 数据分析 公众号 销售额 开场 全场 董事长 创始人 联合创始人 氛围 画面 赛事 新概念 一线 体育产业 面试官 初心 时间 大学生 小程序 朋友圈 幕后 舞台 掌声");
    add("d", "准时 亲自 亲手 马上 立刻 主动 一直 始终 从来 从未 真正 稳稳 悄悄 默默 深深 紧紧 静静 慢慢 渐渐 仍然 依然 终于 居然 竟然 偏偏 恰恰 尤其 甚至 只 仅 并肩 再次 尽快 尽量 随时 现场 面对面 一步步 逐步 好好 重新 边听边想 彻底 完全 随即 隆重 专门");
    add("r", "为什么 怎么样 什么样 哪里 哪些 大家 各位 怎么 如何 什么 多少 自己 咱们 每个人");
    add("t", "接下来 现在 此刻 今天 今晚 明年 去年 今年 昨天夜里 下面 小时候 长大以后 近年来 这些年 如今 毕业后 会后 届时 当年 后来 最后 首先 其次 入冬");
    add("c", "而是 不是 却是 但是 可是 不过 然而 因为 所以 如果 虽然 不仅 不只 不但 而且 并且 以及 或者 还是 只有 只要 无论 尽管 即使 其实");
    add("n", "年级 来年"); add("l", "来之不易 养大成人"); add("q", "块钱"); add("a", "刚刚好 坚强 容易 激烈 激动 坚定 勇敢"); add("a", "精彩 热烈 精美 真实 复杂 简单 简短 隆重 温暖 宝贵 难忘 美好 高大 有用 普通 平凡 重要 关键 专业 优秀 独特"); add("v", "许下 指指路 停留 结合 提到 覆盖 增长 降低 提升"); add("n", "庆熙大学 庆熙 专业 部分 一生 大学时 在座"); ["关键", "部分"].forEach(function () {});
    ["跑边", "吃边", "走边", "听边", "说边", "年前", "年后", "年内", "天前", "天后", "多场", "多年", "多个", "多次", "多家", "多种", "多人", "多名", "多位", "多万", "多亿", "的是", "是在", "这也", "也是", "上的", "下了", "到了", "来了", "有了", "一直在", "下一", "慢下", "一是", "二是", "三是", "从来不", "人的", "将在"].forEach(function (w) { LEX.delete(w); });
  })();
  var SUR = "赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨朱秦尤许何吕施张孔曹严华金魏陶姜戚谢邹喻柏窦章苏潘葛范彭郎鲁韦马苗方俞任袁柳鲍史唐费薛雷贺倪汤滕罗毕郝安常傅齐康伍余顾孟黄萧尹姚邵汪毛宋庞熊项祝董梁杜阮蓝闵季贾江童颜郭梅林钟徐邱骆高夏蔡田胡霍万柯管卢莫房丁邓石崔龚程邢裴陆翁段侯宁甘武刘景詹龙叶黎白蒲温庄晏瞿阎习向古易廖耿欧文曾关";
  var NUMC = "零〇一二三四五六七八九十百千万亿两半几多数近约超上成余来";
  var isNum = function (t) { return /^\d[\d.,%:\/\-~–]*$/.test(t) || /^(上百|上千|上万|成百上千|数百|数千|数万|近百|近千|近万|十多|十几|几十|几百|几千|百分之|半)$/.test(t) || /^百分之[零〇一二三四五六七八九十百点]+$/.test(t) || /^[零〇一二三四五六七八九十百千万亿两几半]+多?$/.test(t); };
  var UNIT = /^(线|个|位|名|场|次|年|月|日|号|天|分钟|小时|秒|秒钟|岁|种|条|份|件|句|步|家|届|项|支|段|人次|人|倍|元|块|块钱|多|余|米|公里|度|遍|层|轮|部分|环节|专业|页|字|年来|年间|周|周年|季|章|道|把|张|篇|本|台|套|类|座|颗|首|群|双|对|只|点|刻|代|门|节|下|回|笔|片|束|封|间|所|里|号线|折|单|斤|公斤|千克|克|厘米|吨|成|平方米|个月|个人|个小时|个亿|星期|世纪|身|口|杯|碗|顿|圈|幅|部|匹|棵|朵|根|辆|艘|架|所|栋|扇|面)$/;
  function cut(s) {                                  /* 词频最大的切法 */
    var n = s.length, best = [0], from = [0], i, L;
    for (i = 1; i <= n; i++) {
      best[i] = -1e9;
      for (L = 1; L <= 6 && L <= i; L++) {
        var t = s.substr(i - L, L), e = LEX.get(t);
        if (!e && L > 1) continue;
        var v = best[i - L] + (e ? e.f : -16.5); if (v > best[i]) { best[i] = v; from[i] = i - L; }
      }
    }
    var r = []; for (i = n; i > 0; i = from[i]) { var w = s.slice(from[i], i); r.unshift({ t: w, p: (LEX.get(w) || { p: "n" }).p }); }
    return r;
  }
  function tok(s) {
    var out = [], re = /((?:https?:\/\/|www\.)[\w\-.~:\/?#@!$&'*+;=%]+|[\w.\-]+@[\w\-]+\.[\w.\-]+|[a-z\d\-]+\.(?:com|cn|net|org|io|app|top)(?:\/[\w\-.\/?=&%]*)?)|([A-Za-z][A-Za-z0-9'’\-]*)|(\d+(?:[:.,\/\-~–]\d+)*%?)|([㐀-鿿〇]+)|([\s\S])/gu, m, i;
    /* 人名先框出来，免得被切开 */
    var nm = {}, r1 = new RegExp("(?:我叫|我是|名叫|叫做|名字是|主持人|歌手|同学|记者|教授|老师|有请|欢迎|感谢|董事长|总经理|会长|院长|校长|嘉宾|创始人|创办人|总监|主任|经理|代表|冠军|亚军|季军|新人|孙子|儿子|女儿|选手|讲解员|设计师|工程师|负责人|志愿者|作者|导演|班主任|学员|部|公司|集团|学院|大学|中心|协会|部的|班的|学院的|公司的|大学的)([" + SUR + "][㐀-鿿]{1,2})(?=[，。,！!、；]|$|先生|女士|教授|老师|同学|博士|院长|董事长|总经理|经理|总监|主任|会长|主席|为大家|给大家|上台|登台)", "g"), r2 = new RegExp("(^|[，。、—：\\s和与])([" + SUR + "][㐀-鿿]{1,2})(?=先生|女士|教授|博士|经理|总监)", "g"), r3 = new RegExp("(^|[，。、\\s])([" + SUR + "][㐀-鿿]{1,2})和([" + SUR + "][㐀-鿿]{1,2}?)(?=[将要在正已今就从，。、的])", "g");
    var okn = function (w) { var e = LEX.get(w); return !(e && e.f > -11.5) && !/[的了是在我你他她它这那各们]/.test(w) && !/^(欢迎|感谢|大家|今天|今晚|来自|关于|一名|一位)/.test(w); };
    while ((m = r1.exec(s))) { if (okn(m[1])) nm[m.index + m[0].length - m[1].length] = m[1].length; }
    var r4 = new RegExp("的([" + SUR + "][㐀-鿿]{1,2})(?=先生|女士|教授|老师|同学|博士|经理|[，。！]|$)", "g"); while ((m = r4.exec(s))) if (okn(m[1]) && !LEX.has(m[1])) nm[m.index + 1] = m[1].length;
    var r5 = new RegExp("((?:是|有请|欢迎|感谢)[，：:]?)([" + SUR + "][㐀-鿿]{1,2})(?=[，。！]|$)", "g"); while ((m = r5.exec(s))) if (okn(m[2]) && !LEX.has(m[2]) && (m[1].length > 1)) nm[m.index + m[1].length] = m[2].length;
    while ((m = r2.exec(s))) if (okn(m[2])) nm[m.index + m[1].length] = m[2].length;
    while ((m = r3.exec(s))) if (okn(m[2]) && okn(m[3])) { nm[m.index + m[1].length] = m[2].length; nm[m.index + m[1].length + m[2].length + 1] = m[3].length; }
    while ((m = re.exec(s))) {
      if (m[1]) out.push({ t: m[0], p: "w", url: 1 });
      else if (m[2]) out.push({ t: m[0], p: "e" });
      else if (m[3]) out.push({ t: m[0], p: "m" });
      else if (m[5]) out.push({ t: m[0], p: "w" });
      else { var a = m.index, e = a + m[0].length, p = a; for (i = a; i < e; i++) if (nm[i]) { if (i > p) out = out.concat(cut(s.slice(p, i))); out.push({ t: s.substr(i, nm[i]), p: "N" }); p = i + nm[i]; i = p - 1; } if (p < e) out = out.concat(cut(s.slice(p, e))); }
    }
    /* 数字和量词合成一个词：二十分钟、3200多场、第一位、每一个 */
    for (i = 0; i < out.length; i++) if (out[i].t === "十分" && ((out[i + 1] || {}).t === "钟" || i && isNum(out[i - 1].t))) { var zz = (out[i + 1] || {}).t === "钟"; out.splice(i, zz ? 2 : 1, { t: "十", p: "m" }, { t: zz ? "分钟" : "分", p: "q" }); }
    var r = [];
    for (i = 0; i < out.length; i++) {
      var o = out[i], x = i, t = "";
      if (o.t.length === 1 && out[i + 1] && out[i + 2] && /^[一了]$/.test(out[i + 1].t) && out[i + 2].t === o.t) { r.push({ t: o.t + out[i + 1].t + o.t, p: "v" }); i += 2; continue; }
      if (SUR.indexOf(o.t) >= 0 && out[i + 1] && /^[总董]$/.test(out[i + 1].t)) { r.push({ t: o.t + out[i + 1].t, p: "n" }); i++; continue; }
      if (o.p === "v" && /^(做|讲|学|说|看|想|听|写|用|养|变|长|扩|放|走|跑|跳|弄|搞|写|画|准备)$/.test(o.t) && out[i + 1] && /^(好|大|小|强|透|完|稳|懂)$/.test(out[i + 1].t) && (i + 2 >= out.length || !/[ng]/.test(out[i + 2].p))) { r.push({ t: o.t + out[i + 1].t, p: "v" }); i++; continue; }
      if (/^第[一二三四五六七八九十百\d]*$/.test(o.t) || o.t === "第") { t = o.t; x = i + 1; while (out[x] && isNum(out[x].t)) t += out[x++].t; if (t.length > 1) { if (out[x] && UNIT.test(out[x].t)) t += out[x++].t; r.push({ t: t, p: "O" }); i = x - 1; continue; } x = i; t = ""; }
      var every = /^(每|整整|近|约|超|每隔)$/.test(o.t) && out[i + 1] && isNum(out[i + 1].t); if (every) { t = o.t; x++; }
      if (isNum((out[x] || {}).t || "") && !(/^(十分|千万|万一|一一|一二|三三两两)$/.test(out[x].t))) {
        while (out[x] && (isNum(out[x].t) || (out[x].t === "多" && out[x + 1] && UNIT.test(out[x + 1].t)))) t += out[x++].t;
        if (/^百分之./.test(t) || /[百千万亿\d%]$/.test(t) && t.length > 1) { if (!(out[x] && UNIT.test(out[x].t))) { r.push({ t: t, p: "M" }); i = x - 1; continue; } }
        if (t === "一" && !(out[x] && UNIT.test(out[x].t))) { r.push({ t: o.t, p: "m" }); continue; }
        var u = 0; while (u < 2 && out[x] && UNIT.test(out[x].t) && !(u && !/^(人次|多|余|月|人|小时|亿|万|线)$/.test(out[x].t)) && !(out[x].t === "里" && !/\d|[二三五八十百千]/.test(t))) { t += out[x++].t; u++; }
        if (/[年天月周小时分钟]$/.test(t) && out[x] && /^(前|后|以前|以后|之前|之后)$/.test(out[x].t)) { r.push({ t: t + out[x].t, p: "t" }); i = x; continue; }
        r.push({ t: t, p: u || every ? "M" : "m" }); i = x - 1; continue;
      }
      if (/^第[一二三四五六七八九十\d]/.test(o.t)) o.p = "O";
      if (o.t === "人才" && out[i - 1] && out[i - 1].t === "的" && out[i + 1] && /^(会|能|能够|可以|敢|懂|有|是)$/.test(out[i + 1].t)) { r.push({ t: "人", p: "n" }, { t: "才", p: "d" }); continue; }
      if (o.p === "m" && /^一(倍|半|百|千|万|亿)/.test(o.t)) o.p = "M";
      if (/^(这|那|上|下|同)$/.test(o.t) && out[i + 1] && /^一./.test(out[i + 1].t + ((out[i + 2] || {}).t || "")) && (out[i + 1].t === "一" || /^一(次|个|站|步|句|场|位|刻|年|天|代|届)$/.test(out[i + 1].t))) { var tj = o.t + out[i + 1].t; i++; if (out[i].t === "一" && out[i + 1] && UNIT.test(out[i + 1].t)) tj += out[++i].t; r.push({ t: tj, p: "r" }); continue; }
      if (o.t === "每" && out[i + 1] && UNIT.test(out[i + 1].t)) { r.push({ t: o.t + out[i + 1].t, p: "M" }); i++; continue; }
      if (/^(这|那|哪|几|上|下|本|整|全|各)$/.test(o.t) && out[i + 1] && /^(个|位|场|次|种|条|份|件|句|家|届|项|段|些|天|年|刻|座|首|群|部)$/.test(out[i + 1].t) && !(o.t === "上" && i)) { r.push({ t: o.t + out[i + 1].t, p: "r" }); i++; continue; }
      r.push(o.url ? o : { t: o.t, p: o.p });
    }
    return r;
  }
  function words(s) { return tok(s).map(function (x) { return x.t; }); }
  var AUTO = {};                                     /* 词典来的多音词：要和分词边界对得上才用 */
  (READ || "").split("|").forEach(function (x) { var i = x.indexOf(":"); if (i > 0 && !WORDS[x.slice(0, i)]) { WORDS[x.slice(0, i)] = x.slice(i + 1).split(" "); AUTO[x.slice(0, i)] = 1; } });
  Object.keys(WORDS).forEach(function (w) { if (w.length > MAXW) delete WORDS[w]; });

  /* ---------- 拼音 ---------- */
  function pinyin(s) {
    var cs = Array.from(s), out = cs.map(function (c) { return han(c) ? (PY[c] || "") : ""; }), fixed = {}, i, j;
    var st = {}, p = 0, en = {}; words(s).forEach(function (w) { st[p] = w; p += Array.from(w).length; en[p] = 1; });
    for (i = 0; i < cs.length;) {
      var hit = 0;
      for (var L = Math.min(MAXW, cs.length - i); L > 1; L--) {
        var t = cs.slice(i, i + L).join("");
        if (WORDS[t] && !(AUTO[t] && !(st[i] && en[i + L])) && !bad(t, cs, i, st)) { WORDS[t].forEach(function (q, k) { if (q) { out[i + k] = q; fixed[i + k] = 1; } }); hit = L; break; }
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


  /* ---------- 判断停连重音要用的小表 ---------- */
  var FUNC = S("的 地 得 了 着 过 们 吗 呢 吧 啊 呀 啦 嘛 等 等等 是 有 在 从 把 将 对 向 为 给 用 以 由 被 跟 和 与 及 以及 或 或者 而 并 并且 但 但是 就 才 都 也 还 又 再 只 能 会 要 想 可 可以 可能 能够 应该 已经 正在 让 使 请 来 去 到 上 下 里 中 内 外 时 后 前 间 我 你 您 他 她 它 我们 你们 他们 她们 大家 自己 咱们 这 那 这个 那个 这些 那些 这里 那里 这样 那样 各位 各 很多 许多 一些 一下 一样 来说 来讲 而言 之后 之前 以后 以前 时候 起来 下来 出来 过来 所以 因为 如果 虽然 然后 于是 很 太 说 叫 做 没 不 先 谢谢 感谢 欢迎 开始 进行 一起 尊敬 亲爱 先生 女士 教授 老师 同学 朋友 嘉宾 来宾 第 之 所 其 此 该 本 以上 左右 方面 当中 其中 为了 通过 分别 同样 就是 没有 知道 觉得 认为 希望 人 事 事情 东西 地方 样子 方式 时间 日子 一会儿 身上 正 将 来自 比 尽量 尽快 需要 看到 听到 刚才 其实 又 最 更 非常 十分 今天 现在 下面 首先 接下来 最后 发现 表示 成为 变成 作为");
  var TITLE = /^(先生|女士|教授|老师|博士|院长|主任|总监|总裁|校长|会长|董事长|总经理|经理|主席|书记|局长|部长)$/;
  var MANNER = S("准时 亲自 亲手 马上 立刻 主动 从来 从未 稳稳 悄悄 默默 深深 紧紧 静静 慢慢 渐渐 终于 居然 竟然 偏偏 恰恰 再次 随时 面对面 一步步 彻底 完全 重新 共同 认真 用心 永远 必须 一定 唯一 真正 绝对 整整 好好 提前 按时 顺利 圆满 成功 始终 如约 毫无保留 全力以赴 携手 并肩 当场 临时 及时 免费 独立 从头");
  var LIGHT = /^(是|有|在|做|说|叫|让|来|去|到|请|想|要|会|能|把|给|用|看|听|讲|聊|走|等|进入|进行|开始|举行|举办|来到|介绍|觉得|认为|知道|希望|发现|负责|参与|出席|参加|回答|收集|访谈|成为|分为|来自|带来|感受|拥有|完成|需要|负责过|突破|超过)$/;
  var THINK = S("觉得 认为 以为 发现 希望 相信 表示 知道 看到 意识到 明白 提醒 说明 证明 意味着 感谢 介绍 回答 重视 负责 迎来 许下 见证 感受 来自 就是 只是 而是");
  var ADV = S("就 才 都 也 还 又 再 只 能 会 将 要 可 可以 可能 能够 应该 必须 一定 已经 已 正在 曾 曾经 仍然 依然 始终 一直 从来 不仅 不只 不再 不用 没有 没 不 共同 此次 一起 分别 专门 总 总是 永远 终于 马上 真正 最 更 正 仍 仍在 主动 准时 主要 刚刚 很 非常 其实");
  var PREP = S("在 从 把 将 对 对于 关于 向 为 为了 给 用 以 由 被 跟 让 使 使得 随着 通过 按照 根据 围绕 往 朝 比 靠 和 与");
  var GENERIC = /^(会议|日子|人|事|事情|时候|东西|地方|时刻|一天|问题|现场|路|话|方式|样子|过程|感觉|机会|生活|时间|客人|掌声)$/;
  var ANT = {}; ("复杂 简单|过去 现在|过去 今天|以前 现在|昨天 今天|今天 明天|开始 结束|轻松 忙|容易 难|简单 难|快 慢|高 低|高 矮|大 小|多 少|远 近|新 旧|新 老|里 外|传统 现代|线上 线下|校园 产业|校园 社会|学生 老师|被动 主动|失败 成功|问题 答案|理论 实践|理想 现实|机器 人|数量 质量|结果 过程|起点 终点|相识 相爱|相遇 相守|陌生 熟悉|紧张 从容|害怕 勇敢|眼泪 笑容|冬天 春天|黑夜 黎明|黑暗 光明|台上 台下|台前 幕后|口才 倾听|加 减|加法 减法|增加 减少|提高 降低|上升 下降|买 卖|成本 收入|投入 产出|输入 输出|个人 团队|自己 别人|国内 国外|城市 乡村|男人 女人|早 晚|冷 热|轻 重|短 长|安静 热闹|孤独 陪伴|平凡 伟大|普通 特别|画面 真实感|梦想 现实|被看见 看见|战争 和平").split("|").forEach(function (x) { var a = x.split(" "); (ANT[a[0]] = ANT[a[0]] || {})[a[1]] = 1; (ANT[a[1]] = ANT[a[1]] || {})[a[0]] = 1; });
  var EVENT = /^(交流会|发布会|大会|年会|论坛|峰会|盛典|典礼|晚会|晚宴|大赛|音乐会|分享会|座谈会|研讨会|展览|开幕式|闭幕式|颁奖礼|颁奖典礼|婚礼)$/;

  /* ---------- 主流程 ---------- */
  var APPLAUSE = /(掌声|鼓掌|有请|欢迎|感谢|谢谢|干杯|正式开始|圆满(结束|成功)|起立)/;
  var EMO = /[\u{1F000}-\u{1FAFF}\u2190-\u21FF\u2300-\u23FF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]/u;
  var TONED = "a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüńň", ONLYT = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/g;
  var H = "㐀-鿿〇";
  function isMarked(s) { return (s.match(/[，。！？：；、][”’」』》）】]* ?\/{1,2}(?![A-Za-z\d])/g) || []).length > 1 || /[⌒‖]/.test(s) || /[，。！？：；、][”’」』》）】*]* ?\/{1,2}/.test(s) && /【[^】]+】|\*\*[^*]+\*\*/.test(s); }
  /* 从哪儿复制来的都先理顺：只收拾排版留下的杂质，字一个不改 */
  function clean(text) {
    var s = String(text || "").replace(/\r\n?|[\u2028\u2029\v\f]/g, "\n").replace(/[\u200B\u200C\u2060\uFEFF\u00AD\u200E\u200F\u202A-\u202E\uFFFC]/g, "").replace(/[\u00A0\u2000-\u200A\u202F\u3000]/g, " ");
    s = s.replace(/[！-～]/g, function (c) { var n = c.charCodeAt(0) - 0xFEE0; return /[0-9A-Za-z%@+\-\/]/.test(String.fromCharCode(n)) ? String.fromCharCode(n) : c; });
    var marked = isMarked(s), L, i;
    /* AI 回复：只取正文 */
    var fence = /```[^\n]*\n([\s\S]*?)\n?```/.exec(s); if (fence) s = marked && isMarked(fence[1]) ? fence[1] : s.replace(/^```.*$/gm, "");
    if (marked) { L = s.split("\n"); var say = /^(好的|当然|没问题|以下|下面|这是|标注(如下|说明|好)|希望|如需|如果(你|您)|说明|注[：:])/; while (L.length > 1 && (!L[0].trim() || say.test(L[0].trim()) && !isMarked(L[0]))) L.shift(); while (L.length > 1 && (!L[L.length - 1].trim() || say.test(L[L.length - 1].trim()) && !isMarked(L[L.length - 1]))) L.pop(); s = L.join("\n"); }
    /* 字幕文件 */
    if (/-->/.test(s)) s = s.replace(/^WEBVTT.*$/gm, "").replace(/(^|\n)\s*\d+\s*\n(?=[^\n]*-->)/g, "$1").replace(/^[^\n]*-->[^\n]*\n?/gm, "");
    /* 带拼音的稿子：拼音自己会重标 */
    if ((s.match(ONLYT) || []).length >= 3) {
      s = s.replace(new RegExp("([" + H + "])[（(]\\s*[" + TONED + "]{1,6}\\s*[）)]", "g"), "$1");
      s = s.split("\n").filter(function (l) { return !(ONLYT.test(l) && (ONLYT.lastIndex = 0, 1) && !/[㐀-鿿]/.test(l) && new RegExp("^[\\s" + TONED + "A-Z，。,.!?！？、：；\\/⌒‖]+$").test(l)); }).join("\n"); ONLYT.lastIndex = 0;
      s = s.replace(new RegExp("[" + TONED + "]{1,6}[ \\n]?(?=[" + H + "])", "g"), function (w) { return syl(w.trim()) ? "" : w; }).replace(new RegExp("([" + H + "，。！？]) +(?=[" + H + "])", "g"), "$1");
      L = s.split("\n"); if (L.length > 8 && L.filter(function (l) { return Array.from(l.trim()).length <= 2; }).length > L.length * .7) s = L.map(function (l) { return l.trim(); }).join("");
    }
    /* 字和字之间都有空格 */
    var hh = (s.match(new RegExp("[" + H + "]", "g")) || []).length, sp = (s.match(new RegExp("[" + H + "] (?=[" + H + "，。！？、；：])", "g")) || []).length;
    if (hh > 5 && sp > hh * .45) s = s.replace(new RegExp("([" + H + "，。！？、；：“”《》（）]) +(?=[" + H + "，。！？、；：“”《》（）\\d])", "g"), "$1").replace(new RegExp("(\\d) +(?=[" + H + "])", "g"), "$1");
    else s = s.replace(/ +(?=[，。！？、；：”》）])/g, "").replace(/([“《（]) +/g, "$1");
    L = s.split("\n").map(function (l) {
      l = l.replace(/[ ]+$/, "").replace(/^ +/, "");
      if (/^([-*_=—~]\s?){3,}$/.test(l)) return "";
      l = l.replace(/^(>\s*)+/, "").replace(/^[-*+•·●▪◦■□◆▶►✅☑✔]\uFE0F?\s+(?=\S)/, "").replace(/!?\[([^\]]+)\]\((https?:[^)]+)\)/g, "$1");
      if (!marked) l = l.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/__([^_]+)__/g, "$1").replace(/`([^`]+)`/g, "$1");
      /* 直引号配成对，中文里的半角标点换成全角 */
      if ((l.match(/"/g) || []).length % 2 === 0 && /[㐀-鿿]/.test(l)) { var q = 0; l = l.replace(/"/g, function () { return q++ % 2 ? "”" : "“"; }); }
      l = l.replace(new RegExp("([" + H + "”》）])([,;:!?])(?!\\/\\/)", "g"), function (m, a, b) { return a + { ",": "，", ";": "；", ":": "：", "!": "！", "?": "？" }[b]; }).replace(new RegExp("([" + H + "”》）])\\.(?=\\s|$|[" + H + "“《])", "g"), "$1。").replace(/([，。！？；：]) +(?=\S)/g, "$1");
      return l;
    });
    /* PDF、网页的硬换行：一行写满了却没有标点收尾，就是被切断的句子，接回去 */
    var long = L.filter(Boolean).map(function (l) { return Array.from(l).length; }), max = Math.max.apply(null, long.concat(0));
    var HDR = /\d{1,2}:\d{2}(:\d{2})?$|^\[?\d{1,2}:\d{2}|\|/; var cutEnd = function (l) { return !HDR.test(l) && Array.from(l).length >= max * .8 && /[㐀-鿿A-Za-z\d，、；：“《（]$/.test(l); }, bad = L.filter(function (l, k) { return cutEnd(l) && new RegExp("[" + H + "A-Za-z\\d]$").test(l) && L[k + 1]; }).length;
    if (max >= 16 && bad && bad >= (L.filter(Boolean).length - 1) * .2) { var out = []; for (i = 0; i < L.length; i++) { var p = out[out.length - 1]; if (i && L[i] && L[i - 1] && cutEnd(L[i - 1]) && !/^(【|（|\(|#|\d+[.、]|[一二三四五六七八九十]+、|第[一二三四五六七八九十]|主持)/.test(L[i])) out[out.length - 1] = p + (/[A-Za-z]$/.test(p) && /^[A-Za-z]/.test(L[i]) ? " " : "") + L[i]; else out.push(L[i]); } L = out; }
    return L.join("\n").replace(/\n{3,}/g, "\n\n");
  }
  function syl(w) { var b = w.normalize("NFD").replace(/[\u0300\u0301\u0304\u030c]/g, "").normalize("NFC"); return /^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(a|ai|an|ang|ao|e|ei|en|eng|er|i|ia|ian|iang|iao|ie|in|ing|iong|iu|o|ong|ou|u|ua|uai|uan|uang|ue|ui|un|uo|ü|üe|r)$/.test(b) && (!/[a-z]{5,}/.test(w) || ONLYT.test(w) && (ONLYT.lastIndex = 0, true) || /^(zhuang|chuang|shuang)$/.test(b)); }

  /* 繁体先对成简体来认字，显示还是原文 */
  var TS = {}; if (MORE) { MORE.py.split("|").forEach(function (g) { var i = g.indexOf(":"), p = g.slice(0, i); Array.from(g.slice(i + 1)).forEach(function (c) { if (!PY[c]) PY[c] = p; }); }); var tt = MORE.ts.split("|"); for (var ti = 0; ti < tt[0].length; ti++) TS[tt[0][ti]] = tt[1][ti]; }
  TS["乾"] = "干"; TS["著"] = "着"; TS["纔"] = "才";
  var OWN = { "髮": "fà", "隻": "zhī", "後": "hòu", "裡": "lǐ", "裏": "lǐ", "麼": "me", "曆": "lì", "歷": "lì", "鬆": "sōng", "臺": "tái", "盡": "jìn", "儘": "jǐn", "衝": "chōng", "幹": "gàn", "當": "", "穀": "gǔ", "鬍": "hú" };
  function simp(s) { var tr = 0, o = s.replace(/[㐀-鿿]/g, function (c) { if (TS[c] && c !== "著" && c !== "乾") tr = 1; return c; }); return tr ? o.replace(/[㐀-鿿]/g, function (c) { return TS[c] || c; }) : s; }
  function reading(s) {
    var b = simp(s), ps = pinyin(b), cs = Array.from(s); if (b !== s) cs.forEach(function (c, i) { if (OWN[c]) ps[i] = OWN[c]; });
    digitsRead(Array.from(b), ps); return ps;
  }
  /* 数字怎么念：年份和号码逐个念，其他按数值念；百分号、小数点、时间、价钱都念出来 */
  var D1 = ["líng", "yī", "èr", "sān", "sì", "wǔ", "liù", "qī", "bā", "jiǔ"], U4 = ["", "shí", "bǎi", "qiān"], US = ["", "wàn", "yì", "wàn yì"];
  function cardinal(d, nextPy, unit) {                /* d：数字数组 → 每一位上面写什么 */
    var n = d.length, r = d.map(function () { return ""; }), k;
    while (d.length > 1 && d[0] === 0) { var rest = cardinal(d.slice(1), nextPy, unit); return [d.length > 1 && d.slice(1).some(Boolean) ? "líng" : ""].concat(rest); }
    if (n === 1) { if (d[0] === 2 && unit) return ["liǎng"]; if (d[0] === 1 && nextPy) return [T4.test(nextPy) || nextPy === "ge" || nextPy === "gè" ? "yí" : "yì"]; return [D1[d[0]]]; }
    var zero = 0;
    for (k = 0; k < n; k++) {
      var pos = n - 1 - k, u = pos % 4, sec = Math.floor(pos / 4), v = d[k], later = d.slice(k + 1, n - sec * 4).some(Boolean), secOn = d.slice(Math.max(0, n - (sec + 1) * 4), n - sec * 4).some(Boolean);
      if (v) { var w = D1[v]; if (v === 1) w = u === 1 ? (k === 0 ? "" : "yī") : u > 1 ? "yì" : k === 0 && sec ? "yí" : "yī"; if (v === 2 && (u === 3 || u === 0 && sec && k === 0)) w = "liǎng"; r[k] = (w + " " + U4[u]).trim(); zero = 0; }
      else if (!zero && k && (later || false)) { r[k] = "líng"; zero = 1; }
      if (sec && secOn && !later) { var last = k; if (!d.slice(k + 1, n - sec * 4).length || v) { if (v || u === 0) { if (!r._s || r._s !== sec) { r[last] = (r[last] + " " + US[sec]).trim(); r._s = sec; } } } }
    }
    delete r._s; return r;
  }
  var SYM = { "kg": "gōng jīn", "km": "gōng lǐ", "cm": "lí mǐ", "mm": "háo mǐ", "ml": "háo shēng" };
  function digitsRead(cs, ps) {
    var s = cs.map(function (c) { return c.length > 1 ? "\u0001" : c; }).join(""), re = /\d[\d,]*(?:\.\d+)?/g, m;
    while ((m = re.exec(s))) {
      var a = m.index, e = a + m[0].length, bf = s.slice(Math.max(0, a - 4), a), af = s.slice(e, e + 3), raw = m[0], ds = raw.replace(/,$/, ""), q, i;
      if (/[A-Za-z_@\/.]$/.test(bf) && !/\d[\/.]$/.test(bf) || /^[A-Za-z_@]/.test(af) && !/^(kg|km|cm|mm|ml)(?![a-z])/i.test(af)) { for (i = a; i < e; i++) ps[i] = ""; if (/^[A-Za-z]/.test(af) || /[A-Za-z]$/.test(bf)) { if (ds.length <= 3 && !/[@.\/]/.test(bf + af)) for (i = a; i < a + ds.length; i++) ps[i] = D1[+s[i]] || ""; } continue; }
      var dot = ds.indexOf("."), ip = dot < 0 ? ds : ds.slice(0, dot), dg = ip.replace(/,/g, ""), out = [], UN = /^(个|人|元|块|件|次|名|位|万|亿|字|步|米|吨|台|套|份|条|张|场|倍|公里|斤)/, each = !/,/.test(ip) && dot < 0 && (/^1\d{10}$/.test(dg) || dg.length >= 7 && !/000$/.test(dg) && !UN.test(af) || /^(19|20)\d\d$/.test(dg) && !UN.test(af) && !/^%/.test(af) && !/[￥¥$第近约超过]$/.test(bf) || dg.length === 4 && /^(年|[\/\-.]\d{1,2}[\/\-.])/.test(af) || /(电话|手机|微信|号码|QQ|编号|密码)[：: 是]?$/.test(bf) && dg.length > 2);
      var time = /^:\d\d/.test(af), mins = /\d:$/.test(bf), nextHan = /^[㐀-鿿]/.test(af) ? af[0] : "";
      if (each) out = dg.split("").map(function (c) { return dg.length >= 7 && c === "1" ? "yāo" : D1[+c]; });
      else out = mins && dg === "00" ? ["", ""] : (time || /[年月\/\-]$/.test(bf) && dg[0] === "0") && dg.length === 2 && dg[0] === "0" ? ["", D1[+dg[1]]] : cardinal(dg.split("").map(Number), dot < 0 && nextHan && !/[月日号楼班路]/.test(nextHan) && !/第$/.test(bf) ? ps[e] : "", dot < 0 && /^(个|位|次|年|天|场|万|千|亿|小时|分钟|种|件|条|家|倍|点|人|周|句|步|岁|项|支|元|块|米|页|章|届|份|台|张|本)/.test(af) && !/第$/.test(bf) && !/[年\/]$/.test(bf));
      q = 0; for (i = a; i < a + ip.length; i++) ps[i] = s[i] === "," ? "" : out[q++] || "";
      if (dot >= 0) { ps[a + dot] = "diǎn"; for (i = a + dot + 1; i < a + ds.length; i++) ps[i] = D1[+s[i]]; }
      e = a + ds.length;
      if (s[e] === "%" || s[e] === "％") { for (i = e; i > a; i--) ps[i] = ps[i - 1]; ps[a] = "bǎi fēn zhī"; }
      else if (/[￥¥$]/.test(s[a - 1] || "")) { for (i = a - 1; i < e - 1; i++) ps[i] = ps[i + 1]; ps[e - 1] = s[a - 1] === "$" ? "měi yuán" : "yuán"; }
      else if (time) ps[e] = "diǎn"; else if (mins && !/^分/.test(af) && out.join("")) ps[e - 1] = (ps[e - 1] + " fēn").trim();
      else if (/^[-~–]\d/.test(s.slice(e, e + 2)) && !each && !/[-~–]\d*$/.test(bf) && !/^[-~–]\d+[-~–]/.test(s.slice(e, e + 8))) ps[e] = "dào";
      else if (/^℃/.test(af)) ps[e] = "shè shì dù";
      var un = /^(kg|km|cm|mm|ml)/i.exec(s.slice(e)); if (un) { var us = SYM[un[0].toLowerCase()].split(" "); ps[e] = us[0]; ps[e + 1] = us[1]; }
    }
  }

  /* 一行开头不用念的部分：时间码、谁来说 */
  var LEAD = /^(\[?\(?\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d+)?\)?\]?\s*(?:[-–~至到]\s*\d{1,2}:\d{2}(?::\d{2})?\s*)?|(?:主持人?|嘉宾|旁白|画外音|同期声?|解说|新郎|新娘|司仪|男主持|女主持|男声?|女声?|合|齐|甲|乙|丙|丁|[A-D])(?:[A-Za-z甲乙丙丁\d]|[一二三四])?\s*[：:]\s*)(?=\S)/;
  function annotate(text, opt) {
    opt = opt || {}; var den = opt.density == null ? 1 : opt.density;
    var src = clean(text), given = isMarked(src), starred = given && /\*\*[^*]+\*\*|[^\n]【[^】]+】|【[^】]+】[^\n]/.test(src), raw = src.split("\n"), lines = [], wid = 0, body = [];
    raw.forEach(function (ln, li) {
      var s = ln.trim(), own = null; if (!s) { if (lines.length && lines[lines.length - 1].kind !== "gap") lines.push({ kind: "gap", chars: [] }); return; }
      var kind = /^(【[^】]*】|\[[^\]]*\]|（[^）]*）|\([^)]*\))$/.test(s) || /^\S.{0,24}\s\d{2,4}[\/\-年.]\d{1,2}[\/\-月.]\d{1,2}日?\s+\d{1,2}:\d{2}(:\d{2})?$/.test(s) ? "stage" : /^#{1,6}\s+/.test(s) ? "head" : "text";
      if (kind === "head") s = s.replace(/^#{1,6}\s*/, "");
      if (kind === "text" && s.length <= 14 && !/[，。！？：；,.!?:;]$/.test(s) && /^([一二三四五六七八九十]+、|第[一二三四五六七八九十\d]+[部分章节环节页])/.test(s)) kind = "head";
      if (given && kind !== "stage") { own = readMarks(s); s = own.s; if (!s) return; }
      var b = simp(s), ps = reading(s), ch = [], p = 0, tk = tok(b), cs = Array.from(s);
      tk.forEach(function (w) { wid++; Array.from(w.t).forEach(function () { ch.push({ c: cs[p], py: ps[p], st: own && own.st[p] ? 1 : 0, w: wid, m: own && own.m[p] || "", skip: 0 }); if (w.url) ch[p].url = 1; p++; }); });
      var dep = 0; ch.forEach(function (x) { if (/[（(【\[]/.test(x.c)) dep++; x.skip = kind === "stage" || dep > 0 ? 1 : 0; if (/[）)】\]]/.test(x.c)) dep = Math.max(0, dep - 1); });
      var ld = kind === "text" && LEAD.exec(s); if (ld && Array.from(ld[0]).length < ch.length) for (var z = 0; z < Array.from(ld[0]).length; z++) ch[z].skip = 1;
      lines.push({ kind: kind, chars: ch });
      var nxt = (raw[li + 1] || "").trim(), follow = (raw.slice(li + 1).find(function (x) { return x.trim(); }) || "").trim();
      if (kind === "text" && (!own || !starred)) body.push({ keep: !!own, line: lines.length - 1, ch: ch, tk: tk, flow: nxt && !/[，。！？：；、…—”」』》）,.!?:;]$/.test(s) && cs.length <= 16 && !/^(【|（|\(|#)/.test(nxt), stage: /^(【|（|\()/.test(follow) && /掌声|鼓掌|起立|停顿|音乐/.test(follow), last: !raw.slice(li + 1).some(function (x) { return x.trim() && !/^(【|（|\()/.test(x.trim()); }) });
    });
    if (body.length) whole(body, den);
    while (lines.length && lines[lines.length - 1].kind === "gap") lines.pop();
    while (lines.length && lines[0].kind === "gap") lines.shift();
    return { lines: lines };
  }
  /* 已经标好的稿子（自己标的，或 AI 标好贴回来的）：照着读，不重新判断 */
  function readMarks(s) {
    var r = "", st = [], m = [], on = 0;
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (c === "*" && s[i + 1] === "*") { on = on ? 0 : 1; i++; continue; }
      if (c === "【") { on = 1; continue; } if (c === "】") { on = 0; continue; }
      if (c === "⌒" || c === "‖" || (c === "/" && !/[A-Za-z\d]/.test(s[i + 1] || "") | /[^A-Za-z\d]/.test(s[i - 1] || ""))) { var k = c; if (c === "/" && s[i + 1] === "/") { k = "//"; i++; } while (/\s$/.test(r)) r = r.slice(0, -1); var at = Array.from(r).length - 1; if (at >= 0) m[at] = k; while (s[i + 1] === " ") i++; continue; }
      r += c; if (!/[\uDC00-\uDFFF]/.test(c)) st[Array.from(r).length - 1] = on && !/\s/.test(c);
    }
    return { s: r, st: st, m: m };
  }

  /* 整篇一起看：先切句，记下每个词第一次出现在哪；再逐句定停连和重音 */
  function whole(body, den) {
    var first = {}, count = {}, sn = 0, all = [];
    body.forEach(function (b) {
      var P = parse(b); b.P = P;
      P.cl.forEach(function (c) { c.sn = sn; c.T.forEach(function (t) { if (t.t.length > 1 && !FUNC.has(t.t)) { if (first[t.t] == null) first[t.t] = sn; count[t.t] = (count[t.t] || 0) + 1; } }); if (/[。！？!?；;]/.test(c.p)) sn++; }); sn++;
    });
    body.forEach(function (b) { if (!b.keep) { punct(b); phrase(b, den); } var cur = []; b.P.cl.forEach(function (c) { if (c.T.length) cur.push(c); if (/[。！？!?；;]/.test(c.p)) { if (cur.length) all.push({ b: b, s: cur }); cur = []; } }); if (cur.length) all.push({ b: b, s: cur }); });
    all.forEach(function (x, i) { stress(x.b, x.s, den, { first: first, count: count, prev: i && all[i - 1].b === x.b ? all[i - 1].s : null, next: all[i + 1] && all[i + 1].s }); });
  }
  function parse(b) {
    var ch = b.ch, n = ch.length, cl = [], s = 0, i, pos = 0, T = [];
    b.tk.forEach(function (t) { var L = Array.from(t.t).length; T.push({ t: t.t, p: t.p, a: pos, b: pos + L }); pos += L; });
    var inT = [], dt = 0; for (i = 0; i < n; i++) { if (ch[i].c === "《") dt++; inT[i] = dt > 0; if (ch[i].c === "》") dt = Math.max(0, dt - 1); } if (dt) inT = [];
    var push = function (a, e, p, at) { cl.push({ a: a, e: e, p: p, at: at, T: T.filter(function (t) { return t.a >= a && t.b <= e && t.p !== "w"; }) }); };
    for (i = 0; i < n; i++) {
      if (ch[i].skip) { if (s < i) push(s, i, "", i - 1); s = i + 1; continue; }
      if ((EMO.test(ch[i].c) || /[\s|｜]/.test(ch[i].c) && /[㐀-鿿〇”》]/.test((ch[i - 1] || {}).c || "") && /[㐀-鿿〇“《]/.test((ch[i + 1] || {}).c || "") && i - s >= 3 && !/[是的在和把与给对向从为叫]/.test(ch[i - 1].c)) && i > s) { push(s, i, "", i - 1); cl[cl.length - 1].soft = 1; s = i + 1; continue; }
      if (EMO.test(ch[i].c) || ch[i].url) { if (EMO.test(ch[i].c)) s = i + 1; continue; }
      if (STOP.test(ch[i].c) && !inT[i] && !(/[.,:]/.test(ch[i].c) && /\d/.test((ch[i + 1] || {}).c || "") && /\d/.test((ch[i - 1] || {}).c || "")) || (ch[i].c === "." && (/\s/.test((ch[i + 1] || { c: " " }).c) || /[^\x00-\x7f]/.test((ch[i - 1] || {}).c || "")))) {
        var e = i; while (e + 1 < n && /[，。、；：！？,;!?…—”’」』》）)"]/.test(ch[e + 1].c) && !ch[e + 1].skip) e++;
        var pu = ""; for (var k = i; k <= e; k++) pu += ch[k].c;
        push(s, i, pu, e); s = e + 1; i = e;
      }
    }
    if (s < n) push(s, n, "", n - 1);
    cl = cl.filter(function (c) { return c.e > c.a || c.p; }).filter(function (c, q) { return !(q === 0 && /^(\d{1,2}|[一二三四五六七八九十])$/.test(str(ch, c.a, c.e)) && /^[.、．]/.test(c.p)); });
    cl = cl.reduce(function (o, c) { return o.concat(breathe(ch, c)); }, []);
    var inq = [], d = 0; for (i = 0; i < n; i++) { if (/[《“「『]/.test(ch[i].c)) d++; inq[i] = d > 0; if (/[》”」』]/.test(ch[i].c)) d = Math.max(0, d - 1); }
    return { cl: cl, inq: inq };
  }
  var OPEN = S("大家 今天 今晚 现在 接下来 下面 首先 其次 然后 最后 但是 但 可是 不过 所以 因为 因此 而且 并且 如果 虽然 其实 希望 欢迎 感谢 谢谢 请 让 我 我们 你 你们 他 他们 她 这 这个 这些 那 那么 第一 第二 第三 同时 另外 后来 原来 结果 当 为了 有请 祝 在 从");
  function breathe(ch, c) {
    if (size(ch, c.a, c.e) < 26 || /《/.test(str(ch, c.a, c.e))) return [c];
    var T = c.T, hm = human(T), out = [], a = 0;
    while (a < T.length) {
      var best = -1, bs = -9, l = 0, rest = size(ch, T[a].a, c.e); if (rest <= 12) break;
      for (var k = a + 1; k < T.length; k++) {
        l += size(ch, T[k - 1].a, T[k - 1].b); if (l > 19) break; if (l < 3 || size(ch, T[k].a, c.e) < 4) continue;
        var L = T[k - 1], R = T[k], v = hm[k] + (/^(首先|其次|然后|最后|接下来|但是|所以|因为|而且|不过|第[一二三四五])$/.test(R.t) ? 3.8 : OPEN.has(R.t) ? 2.6 : 0) - (l > 11 ? (l - 11) * .22 : (11 - l) * .09);
        if (/^(了|吗|呢|吧|啊|好|见面|环节)$/.test(L.t)) v += 1.2; if (/好$/.test(L.t) && /大家|晚上|早上|下午|上午|中午/.test(str(ch, Math.max(c.a, L.a - 2), L.b))) v += 2.5;
        if (PREP.has(L.t) || ADV.has(L.t) || OPEN.has(L.t) || /^(的|是|有|和|与|地|得|让|请|能|会|给|到|想|就是|要|在|把|被|跟|对|向|从|为|这|那|很)$/.test(L.t) || /^(的|了|着|过|地|得|们)$/.test(R.t) || /[qu]/.test(R.p)) v -= 4; if (k > 1 && /^(的|我|你|他)$/.test(R.t) && L.p === "v" && L.t !== "了") v -= 1;
        if (v > bs) { bs = v; best = k; } if (v > 1.4 && l >= 6 && OPEN.has(R.t)) break;
      }
      if (best < 0 || bs < -1.6) break;
      out.push({ a: T[a].a, e: T[best - 1].b, p: "", at: T[best - 1].b - 1, soft: 1, T: T.slice(a, best) }); a = best;
    }
    if (!out.length) return [c];
    out.push({ a: T[a].a, e: c.e, p: c.p, at: c.at, soft: c.soft, T: T.slice(a) }); return out;
  }
  function str(ch, a, b) { var r = ""; for (var k = a; k < b; k++) r += ch[k].c; return r; }
  function size(ch, a, b) { var r = str(ch, a, b); return (r.match(/[㐀-鿿]/g) || []).length + (r.match(/[A-Za-z]+/g) || []).length * 2 + (r.match(/\d/g) || []).length; }

  /* 标点处的停 */
  function punct(b) {
    var ch = b.ch, cl = b.P.cl, from = 0;
    cl.forEach(function (c, q) {
      var p = c.p, at = c.at, nx = cl[q + 1], end = !nx, m = ""; if (at < 0 || at >= ch.length) return;
      if (c.soft && !end) { ch[at].m = "/"; return; } if (end && !p && b.flow) { ch[at].m = "/"; return; }
      var sent = str(ch, cl[from].a, c.e);
      if (/[。！？!?.]/.test(p) || (end && !/[，、,：:；;]/.test(p))) {
        m = "//"; if (/[！!]/.test(p) && APPLAUSE.test(sent) && !/^(谢谢|感谢)[^，]{0,6}$/.test(sent) && (end || b.stage)) m = "‖"; if (end && (b.stage || b.last)) m = "‖";
      } else if (/…/.test(p)) m = "//";
      else if (/—/.test(p)) m = /(是|却|叫|做|为|有)$/.test(str(ch, c.a, c.e)) ? "‖" : "/";
      else if (/[：:]/.test(p)) m = end ? "//" : "/";
      else if (/[；;]/.test(p)) m = "//";
      else if (/、/.test(p)) m = nx && size(ch, c.a, c.e) <= 3 && !/^[一二三四五六七八九十]$/.test(str(ch, c.a, c.e)) && size(ch, nx.a, nx.e) <= 3 ? "⌒" : "/";
      else if (/[，,]/.test(p)) m = "/";
      ch[at].m = m;
      if (/[。！？!?.；;]/.test(p)) from = Math.min(q + 1, cl.length - 1);
    });
  }

  /* 真人读到这里会不会停：特征写法和训练时一致 */
  var PW = {}, PMAX = 12; (PAUSE || "").split("|").forEach(function (g) { var a = g.split(" "), v = +a[0] / 10; for (var i = 1; i < a.length; i++) PW[a[i]] = v; });
  function plain(t) { return (t.match(/[㐀-鿿]/g) || []).length + (t.match(/[A-Za-z]+/g) || []).length * 2 + (t.match(/\d/g) || []).length; }
  function human(T) {
    var n = T.length, S = T.map(function (t) { return plain(t.t); }), tot = S.reduce(function (a, b) { return a + b; }, 0), out = [], l = 0;
    var P = function (i) { return i < 0 ? "^" : i >= n ? "$" : T[i].p; }, W = function (i) { return i < 0 ? "^" : i >= n ? "$" : T[i].t; }, B = function (x) { return x > 12 ? 12 : x > 9 ? 10 : x; };
    for (var k = 1; k < n; k++) {
      l += S[k - 1]; var r = tot - l, d = 0, e = 0, v = 0, z;
      for (z = k; z < n && v < 7; z++) { if (T[z].t === "的") { d = v < 3 ? 1 : v < 5 ? 2 : 3; break; } v += S[z]; }
      for (v = 0, z = k - 1; z >= 0 && v < 6; z--) { if (T[z].t === "的") { e = z === k - 1 ? 1 : 2; break; } v += S[z]; }
      var a = P(k - 1), c = P(k), y = PBIAS;
      ["a" + a, "b" + c, "c" + a + c, "d" + P(k - 2) + a + c, "e" + a + c + P(k + 1), "f" + W(k - 1), "g" + W(k), "h" + W(k - 1) + "_" + c, "i" + a + "_" + W(k), "j" + B(l), "k" + B(r), "l" + B(tot), "m" + Math.min(6, l) + "_" + Math.min(6, r), "n" + d, "o" + e, "p" + d + c, "q" + S[k - 1] + S[k], "r" + S[k - 1] + a + "_" + S[k] + c, "s" + W(k - 2) + "_" + a].forEach(function (f) { y += PW[f] || 0; });
      out[k] = y;
    }
    return out;
  }
  var PBIAS = -1.39, K = { a: 1, b: .5, th: .4, c: 1, lim: 7 };

  /* 句子中间的停连：在意思的接缝处（主语和谓语之间、话题后面、长宾语前面），不拆开词组 */
  function phrase(b, den) {
    var ch = b.ch, inq = b.P.inq, LIM = [16, K.lim, 8][den], TH = K.th + [1.1, 0, -.7][den];
    var isV = function (t) { return /[vg]/.test(t.p) && !ADV.has(t.t); }, isN = function (t) { return /[nNeslMgjt]/.test(t.p) || /^(我们|你们|他们|大家|他|她|这些|两位|各位|这个|这种|自己)$/.test(t.t); };
    function split(T, dep) {
      if (T.length < 2) return; var a = T[0].a, e = T[T.length - 1].b, tot = size(ch, a, e), best = null, hm = human(T);
      var lead = T[0].p === "t" || /^(首先|下面|接下来|最后|现在|今天)$/.test(T[0].t);
      if (tot < (lead && T[0].t !== "今天" && !dep ? 7 : LIM)) return;
      for (var k = 1; k < T.length; k++) {
        var L = T[k - 1], R = T[k], N = T[k + 1] || { t: "", p: "" }, L2 = T[k - 2] || { t: "", p: "" }, l = size(ch, a, R.a), r = size(ch, R.a, e), sc = null;
        if (inq[R.a] && inq[R.a - 1] && !/[《“「『]/.test(ch[R.a].c) && !/[《“「『]/.test(ch[R.a - 1].c)) continue;
        if (L.b < R.a) { if (/[《“「『]/.test(str(ch, L.b, R.a)) && l >= 3) sc = 4; else continue; }
        if (L.t === "的" && L2.t && /[《]/.test(str(ch, R.a - 1, R.a + 1))) continue;
        var topic = k === 1 && lead && !(/^[的后之]/.test(R.t));
        if (sc === null) {
          if ((l < 3 && !topic) || r < 3) continue;
          if (/^(的|地|得|了|着|过|们|吗|呢|吧|啊|等|之|里|上|中|下|内|外|时|后|前|间|来说|而言|左右|以上|以下|以来|之间|之后|之前|先生|女士|教授|老师|同学|到|成|给|好|完|见|住|掉)$/.test(R.t) || R.p === "u" || R.p === "y" || R.p === "q" || (R.p === "f" && L.p !== "v")) continue;
          if (/^(地|得|不|没|很|最|更|太|非常|十分|特别|第|每|各|某|该|本|此|多)$/.test(L.t) || ADV.has(L.t) || PREP.has(L.t) || L.p === "r" && !isN(L) || /[dpcbm]/.test(L.p)) continue;
          if (/^(我|你|您|他|她|它|我们|你们|他们|大家)$/.test(L.t) && l < 5) continue;
          if (/[MO]/.test(L.p) && /[nag]/.test(R.p) || /号$/.test(L.t) && R.p === "n") continue;
          if (L.p === "g" && /[ng]/.test(R.p) && k > 1 && TITLE.test(L2.t)) continue;
          if (L.p === "O" && !/[dpv]/.test(R.p)) continue;
          if (L.p === "t" && (R.p === "t" || R.p === "M" && /[天年周月]$/.test(R.t))) continue;
          if (R.t === "是" && /[《“]/.test(str(ch, R.b, R.b + 1))) continue;
          if (/^(到|在|给|成|向|于|把|被)$/.test(L.t) || /\d[年月]$/.test(L.t) && /^\d/.test(R.t)) continue;
          if (topic && (R.p === "O" || size(ch, R.a, R.b) <= 3 && /[nr]/.test(R.p) && (ADV.has(N.t) || N.p === "v" || N.p === "p"))) sc = .4;
          else if (topic) sc = /^(今天|现在|去年|今年|明年|过去|刚才|后来)$/.test(L.t) ? .6 : 4.5;
          else if (/^(这里|这儿)$/.test(L.t) && R.p === "v") sc = 1.8;
          else if (/^(时|后|以后|之后|之前|时候|里|上|中|以来|来说|来讲|而言|当中|期间)$/.test(L.t) || /(后|时)$/.test(L.t) && L.p === "t") sc = N.t === "的" ? 0 : 3;
          else if (/^(是|就是)$/.test(L.t) && l >= 5 && r >= 6 && (L2.t === "的" || /^(因为|为了|把|让)$/.test(R.t))) sc = 3.2;
          else if (L.p === "v" && R.p === "M" && l >= 5 && r >= 5 && L2.p !== "d" && !/[达长]$/.test(L.t)) sc = 1.3;
          else if (isN(L) && (ADV.has(R.t) || R.p === "d")) sc = 2.8;
          else if (isN(L) && PREP.has(R.t)) sc = /^(和|与)$/.test(R.t) ? (l >= 5 && r >= 6 ? 1.2 : -3) : 2.6;
          else if (isN(L) && (R.t === "是" || R.t === "有" || R.t === "来自" || R.t === "分为")) sc = 2.4;
          else if (L.p === "v" && R.t === "是" && l >= 4) sc = 2;
          else if (TITLE.test(L.t) && /[vg]/.test(R.p)) sc = 2.4;
          else if (R.p === "N" && /[ng]/.test(L.p) && l >= 4 && k === T.length - 1) sc = 2.6;
          else if (R.p === "v" && isN(L) && PREP.has(L2.t) && l >= 4) sc = 2;
          else if (isN(L) && R.p === "v") sc = N.p === "M" && r < 6 && R.t.length > 1 && !/达|长|有/.test(R.t) ? .6 : 1.9;
          else if (/^(了|过)$/.test(L.t) && L2.p && (R.p === "M" || r >= 5)) sc = R.p === "M" && r >= 7 ? 2 : .9;
          else if (THINK.has(L.t) && r >= 6) sc = 1.9;
          else if (L.p === "v" && R.p === "M" && r >= 6) sc = 1.6;
          else if (isV(L) && isV(R) && l >= 4 && r >= 4) sc = .9;
          else if (L.t === "的" && l >= 9 && r >= 3) sc = .3;
          else sc = K.c;
          /* 后面很快出现「的」，说明这里是定语内部，别断开 */
          var z = k, v = 0; while (T[z] && v < 6 && T[z].t !== "的") { v += size(ch, T[z].a, T[z].b); z++; }
          if (L2.p === "r" && /^[这那]/.test(L2.t) && isN(L) && /[vd]/.test(R.p)) sc += .6;
          if (T[z] && T[z].t === "的" && !(T[z + 1] && /^(是|不是)$/.test(T[z + 1].t)) && sc < 3 && !ADV.has(R.t) && R.t !== "是" && R.p !== "M" && !PREP.has(R.t) && L.t !== "了" && L.t !== "过" && !THINK.has(L.t) && !(N.t === "了" || N.t === "过")) sc -= 1.6;
          if (L2.t === "的" && l < 6) sc -= .3;
        }
        sc = K.a * sc + K.b * Math.max(-3, Math.min(2, hm[k] + 1));
        if (!topic && sc < 4) sc -= Math.abs(l / tot - .5) * 2.6 + (l < 4 ? .7 : 0) + (r < 4 ? .7 : 0);
        if (!best || sc > best.sc) best = { sc: sc, k: k, l: l };
      }
      if (!best || best.sc < TH) return;
      ch[T[best.k - 1].b - 1].m = "⌒";
      if (dep < 2) { split(T.slice(0, best.k), dep + 1); split(T.slice(best.k), dep + 1); }
    }
    b.P.cl.forEach(function (c) { split(c.T, 0); });
  }

  /* 把每个实词、相邻两三个词也列成候选，写下它的各种线索，交给学出来的权重去挑 */
  var LOG = { on: null }, SW = {}, SB = 0;
  (STRESS || "").split("|").forEach(function (g, i) { if (!i) { SB = +g; return; } var a = g.split(" "); SW[a[0]] = +a[1]; });
  function spans(b, cs, ci, C, old, D) {
    var ch = b.ch, inq = b.P.inq, c = cs[ci], T = C.mute ? [] : c.T, M = {}, i, j, out = [], len = size(ch, c.a, c.e), body = str(ch, c.a, c.e), nt = T.length;
    C.forEach(function (o) { var k = o.a + "," + o.b, m = M[k] || (M[k] = { a: o.a, b: o.b, v: 0, k: {} }); m.v = Math.max(m.v, o.v); m.k[o.k] = Math.max(m.k[o.k] || 0, o.v); });
    var content = function (t) { return /[nvgailbMNeOmjz]/.test(t.p) && !/^(的|了|着|过|是|有|在|地|得|个|们)$/.test(t.t); };
    for (i = 0; i < nt; i++) { if (inq[T[i].a]) continue; for (j = i; j < Math.min(nt, i + 4); j++) { if (inq[T[j].a] || j > i && T[j].t === "到" && /从/.test(body)) break; var L = size(ch, T[i].a, T[j].b); if (L > 8) break; if (!content(T[j]) || /^(的|了|着|过|地|得|把|将|和|与|在|从|向|对)$/.test(T[i].t) || j > i && !content(T[i]) && !/^(不|没|没有|很|最|更|仍|仍在|有|能|会|敢于|为)$/.test(T[i].t)) continue; var k = T[i].a + "," + T[j].b; if (!M[k]) M[k] = { a: T[i].a, b: T[j].b, v: 0, k: {} }; } }
    var top = C.length ? C[0].v : 0, all = cs.map(function (q) { return str(ch, q.a, q.e); }), prev = D.prev ? str(ch, D.prev[0].a, D.prev[D.prev.length - 1].e) : "";
    Object.keys(M).forEach(function (key) {
      var o = M[key], x = {}, s = str(ch, o.a, o.b), ia = -1, ib = -1, q; for (q = 0; q < nt; q++) { if (T[q].a <= o.a) ia = q; if (T[q].b <= o.b) ib = q; } if (ia < 0) ia = 0; if (ib < ia) ib = ia;
      var A = T[ia] || { t: "", p: "" }, Z = T[ib] || A, p = T[ia - 1], n = T[ib + 1], l = size(ch, o.a, o.b), f = function (k, v) { x[k] = v === undefined ? 1 : v; };
      f("v", o.v / 5); if (!o.v) f("v0"); f("gap", (top - o.v) / 5); if (o.v && o.v === top) f("top"); for (q in o.k) { f("k_" + q); f("kv_" + q, o.k[q] / 5); }
      f("len" + Math.min(8, l)); f("nt" + (ib - ia + 1)); f("pa_" + A.p); f("pz_" + Z.p); f("pp_" + A.p + Z.p + (ib - ia)); f("prev_" + (p ? p.p : "^")); f("next_" + (n ? n.p : "$"));
      if (p) f("pw_" + p.t); if (n) f("nw_" + n.t); f("aw_" + A.t); f("zw_" + Z.t);
      if (ib >= nt - 1) f("end"); if (ia === 0) f("start"); if (n && n.t === "的") f("de"); if (n && n.t === "的" && T[ib + 2]) f("de_" + T[ib + 2].p); if (p && p.t === "的") f("afterde"); if (n && /^(了|呢|吗|吧)$/.test(n.t) && ib + 1 === nt - 1) f("end");
      f("share", l / Math.max(1, len)); f("clen" + (len < 5 ? 0 : len < 9 ? 1 : len < 14 ? 2 : 3)); if (ci === cs.length - 1) f("lastc"); if (ci === 0 && cs.length > 1) f("firstc"); f("nc" + Math.min(4, cs.length));
      var fr = 0, cn = 0, od = 0; for (q = ia; q <= ib; q++) { if (T[q].t.length < 2 && ib > ia) continue; var e = LEX.get(T[q].t); fr += e ? e.f : -17; cn++; if (old(T[q])) od++; } fr = cn ? fr / cn : -12; f("rare", (-fr - 11) / 4); if (od) f("old", od / Math.max(1, cn));
      if (FUNC.has(Z.t)) f("func"); if (GENERIC.test(Z.t)) f("gen"); if (LIGHT.test(s)) f("light"); if (/\d|[二三四五六七八九十百千万]/.test(s) && /[Mm]/.test(A.p + Z.p)) f("num");
      var oth = all.some(function (t, w) { return w !== ci && t.indexOf(s) >= 0; }); if (oth) f("rep"); if (prev.indexOf(s) >= 0) f("reprev");
      if (/^(不|没|没有|别)$/.test(A.t)) f("neg"); if (/^(但|但是|却|而|而是|可|可是|其实|只|就)/.test(body)) f("turn"); if (/(不是|不在|不仅|不只)/.test(body)) f("notb"); if (/[？?]/.test(c.p)) f("q"); if (/[：:]/.test(c.p)) f("colon"); if (/、/.test(c.p)) f("dun");
      if (/^(请|让我们|欢迎|感谢|谢谢)/.test(body)) f("polite"); if (A.p === "t" || Z.p === "t") f("time");
      f("pos", (o.a - c.a) / Math.max(1, c.e - c.a));
      out.push({ a: o.a, b: o.b, v: o.v, x: x });
    });
    return out;
  }

  /* 重音：一句话先问「这句要让人记住什么」，再在候选里挑，少而准。
     候选来自并列、对比、呼应、递进、转折、强调、数字、疑问、名称；前面说过的旧信息降分，新出现的、起限定作用的词加分。 */
  function stress(b, cs, den, D) {
    var ch = b.ch, inq = b.P.inq, n = ch.length, sent = str(ch, cs[0].a, cs[cs.length - 1].e), tot = size(ch, cs[0].a, cs[cs.length - 1].e), any = 0;
    if (tot <= 4 && !/好$/.test(sent)) return;
    if (/^(谢谢|感谢)(大家|各位|配合|观看|聆听)/.test(sent) && tot <= 6) return;
    var old = function (t) { return D.first[t.t] != null && D.first[t.t] < cs[0].sn; };
    /* 对比：一句之内，或紧挨着的上一句 */
    var bag = {}, cw = {}; cs.forEach(function (c) { c.T.forEach(function (t) { if (!inq[t.a]) bag[t.t] = 1; }); });
    Object.keys(bag).forEach(function (w) { if (ANT[w]) Object.keys(ANT[w]).forEach(function (o) { if (bag[o]) { cw[w] = 1; cw[o] = 1; } }); });
    var picks = cs.map(function (c, ci) {
      var h, T = c.T, C = [], body = str(ch, c.a, c.e), x, e, len = size(ch, c.a, c.e), pc = cs[ci - 1], nc = cs[ci + 1];
      var add = function (a, z, v, k) { while (z > a && /[的了呢吗吧啊呀.,!?;:\s]/.test(ch[z - 1].c)) z--; if (z > a) C.push({ a: a, b: z, v: v, k: k || "" }); };
      var rest = function (x) { var e = T.length - 1; while (e > x && /^(了|呢|吗|吧|啊|呀|的|来|去|身上|呀|才)$/.test(T[e].t)) e--; return e; };
      /* 从第 x 个词往后，找到真正承载意思的那个词组 */
      var cutTail = function (h) { [pc, nc].forEach(function (o) { var a = T[T.length - 1], b = o && o.T[o.T.length - 1]; if (h && a && b && a.t === b.t && a.p === "n" && h[1] === a.b && h[0] < a.a) h = [h[0], a.a]; }); return h; };
      var headFrom = function (x, max) { var i = x, q; if (T[i] && /^(把|将)$/.test(T[i].t)) { for (q = i + 2; q < T.length - 1; q++) if (/^(到|成|为|给|送到|变成|换成|放到|留给|当成|当作)$/.test(T[q].t)) { i = q + 1; break; } } if (T[i] && T[i].t.length === 1 && T[i + 1] && /^(在|到|向|给)$/.test(T[i + 1].t) && T[i + 2]) i += 2; while (T[i] && (/^(一个|一种|一位|一些|一份|一场|两个人)$/.test(T[i].t) || /^(谈|讲|聊|做|想做|当)$/.test(T[i].t) && T[i + 1] && T[i + 1].t !== "的" || FUNC.has(T[i].t) || ADV.has(T[i].t) || /^(靠|不是|只是|就是|还是|而是)$/.test(T[i].t)) && i < T.length - 1) i++; if (!T[i]) return null; var e = rest(i); if (size(ch, T[i].a, T[e].b) <= (max || 6) && !T.slice(i, e).some(function (t) { return /^(我们|我|你|您|他|她|他们|大家|却|会|要|能)$/.test(t.t); })) return [T[i].a, T[e].b]; if (T[i].p === "M" && T[i + 1] && /[ng]/.test(T[i + 1].p)) return [T[i].a, T[i + 1].b]; var j = i; while (T[j + 1] && T[j + 1].t !== "的" && size(ch, T[i].a, T[j + 1].b) <= 5 && /[ngai]/.test(T[j + 1].p) && !FUNC.has(T[j + 1].t) && !ADV.has(T[j + 1].t) && !PREP.has(T[j + 1].t)) j++; return [T[i].a, T[j].b]; };
      /* 书名、题目、引语 */
      for (var k = c.a; k < c.e; k++) if (/[《“「『]/.test(ch[k].c)) { for (var j = k + 1; j < n && !/[》”」』]/.test(ch[j].c); j++); if (j - k <= 26) add(k, Math.min(j + 1, n), 6, "title"); k = j; }
      /* 问候 */
      var g = /(早上|上午|中午|下午|晚上|新年)好$/.exec(body); if (g) add(c.e - 3, c.e, 5, "greet"); else if (/^.{0,8}[您你师家位]好$/.test(body)) { if (tot < 9 && cs.length === 1) add(c.e - 1, c.e, 2.2, "greet"); else C.mute = 1; return C; }
      if (/^(尊敬|亲爱|各位|女士们|先生们|朋友们|同学们|老师们|观众朋友|听众朋友|家人们|伙伴们|小朋友们|孩子们|各位)/.test(body) && len <= 12 && /[，、：]/.test(c.p) && (/^(尊敬|亲爱|各位)/.test(body) && len <= 8 || !T.some(function (t) { return t.p === "v"; }))) { C.mute = 1; return C; }
      if (/地(说|讲|问|喊|告诉.{0,3})$/.test(body)) { C.mute = 1; return C; }
      /* 「是：」「分为：」引出的并列项，一项一项说清楚 */
      var li0 = ci; while (li0 > 0 && /、/.test(cs[li0 - 1].p)) li0--; var hd = cs[li0 - 1], list = /、/.test(c.p) || li0 !== ci;
      if (hd && /[：:]/.test(hd.p) && len <= 10 && !/^(第|首先|其次|最后|一是)/.test(body) && !/^(把|从)/.test(body) && !/^(还有|以及|请|我|你|您|他|她|杨|各)/.test(body) && (list || /(是|为|叫|环节|事)$/.test(str(ch, hd.a, hd.e)))) add(c.a, c.e, 4.6, "list");
      else if (list && len <= 5 && !/(各位|先生|女士|老师|来宾|嘉宾|朋友|领导|主任|总监|董事长|创始人)/.test(body)) { add(T[0] ? T[0].a : c.a, c.e, 3.7, "list"); }
      else if (list && T.length > 1) { var q1 = li0 === ci ? T[T.length - 1] : T[0]; if (/[ng]/.test(q1.p) && !FUNC.has(q1.t) && !TITLE.test(q1.t) && size(ch, q1.a, q1.b) > 1 && T.some(function (t) { return t.p === "v" || PREP.has(t.t); })) add(q1.a, q1.b, 3.6, "list"); }
      if (/^[一二三四五六]是/.test(body)) { h = headFrom(T.findIndex(function (t) { return t.a >= c.a + 2; }), 9); if (h) add(h[0], h[1], 4.6, "list"); }
      if (/^(是|就是|便是)/.test(body) && pc && /的/.test(str(ch, pc.a, pc.e)) && T.length > 1) { h = headFrom(1, 8); if (h) add(h[0], h[1], 5, "answer"); }
      /* 「从……到……」 */
      var ft = /^从(.{2,7})到(.{2,8})$/.exec(body);
      if (ft) { var pa = Array.from(ft[1]).length, i0 = c.a + 1; add(i0, i0 + pa, 4.6, "pair"); add(i0 + pa + 1, c.e, 4.6, "pair"); }
      /* 「最……的是 X」「影响最大的是 X」：要紧的是 X */
      x = T.findIndex(function (t, q) { return t.t === "是" && q && T[q - 1].t === "的"; });
      if (x < 0) { x = T.findIndex(function (t, q) { return /^(就是|是|便是)$/.test(t.t) && q > 2; }); if (x > 0 && !(T.slice(0, x).some(function (t) { return t.t === "的"; }) && T.slice(0, x).some(function (t) { return /^最/.test(t.t); }))) x = -1; }
      if (x > 0 && T[x + 1] && !(T[x + 2] && /^(什么|谁|哪)/.test(T[x + 1].t))) { var h = headFrom(x + 1, 7); if (h && !/^(把|在|从)$/.test(T[x + 1].t)) add(h[0], h[1], 5.1, "answer"); }
      T.forEach(function (t, x) {
        var nx = T[x + 1], pv = T[x - 1], n2 = T[x + 2];
        if (inq[t.a]) return;
        if (cw[t.t] && !(t.t.length === 1 && pv && /[nvg]/.test(pv.p) && nx && /[nvg]/.test(nx.p))) add(t.a, nx && /^(下来|起来|一点)$/.test(nx.t) ? nx.b : nx && nx.t === "下" && n2 && n2.t === "来" ? n2.b : t.b, /[tf]/.test(t.p) || /^(以前|过去|现在|今天|昨天|明天|昨日|今日)$/.test(t.t) ? 1 : 5, "pair");
        /* 名字：第一次出场要说清楚 */
        if (t.p === "N") add(t.a, t.b, old(t) ? 1.5 : nx && (TITLE.test(nx.t) || 0) || !nx || /^(为|上台)/.test(nx.t) ? 5.5 : 2, "name");
        if (TITLE.test(t.t) && pv && pv.p === "n" && x === 1 && size(ch, pv.a, pv.b) <= 3 && !FUNC.has(pv.t)) add(pv.a, pv.b, 3, "name");
        if (t.p === "e" && /^[A-Z]/.test(t.t)) add(t.a, t.b, old(t) ? 1.5 : /(主持人|我叫|我是)$/.test(str(ch, c.a, t.a)) ? 5 : 2.4, "name");
        if (pv && /^(我叫|主持人)$/.test(pv.t) && !nx && t.p !== "N" && size(ch, t.a, t.b) <= 4) add(t.a, t.b, 5, "name");
        /* 活动名称，第一次说全 */
        if (EVENT.test(t.t) && /(举行|举办|来到|参加|迎来|出席|欢迎|召开)/.test(str(ch, c.a, t.a)) && !old(t)) { var s0 = x; while (s0 > 0 && !/^(举行|举办|来到|参加|迎来|出席|召开|欢迎|的|了|过)$/.test(T[s0 - 1].t) && size(ch, T[s0 - 1].a, t.b) <= 20) s0--; if (size(ch, T[s0].a, t.b) >= 5 && (T[s0].p !== "M" || /^\d{4}/.test(T[s0].t))) add(T[s0].a, t.b, 5.2, "title"); }
        /* 数字：有信息量的才重 */
        if ((t.p === "M" || isNum(t.t)) && !(x === 0 && /^[一二三四五六]是/.test(body))) {
          var weak = /^(一|两|几|半)?(个|位|下|些|点|种|场|次|家|条|份|件|段|句|首|年|群|片|对|座|天)$/.test(t.t) || /^(每|两|几)(个|位|年|天|次|场)$/.test(t.t) || /^\d{4}年?$/.test(t.t) || /^(十分|几乎|千万)$/.test(t.t) || /^[零一二两三四五六七八九十]$/.test(t.t) && !/^(是|第|为|得|考|排)$/.test(pv ? pv.t : "") || [pc, nc].some(function (o) { return o && o.T.some(function (q) { return q.t === t.t; }); });
          if (/^每一/.test(t.t)) add(t.a, nx && /[ng]/.test(nx.p) && size(ch, t.a, nx.b) <= 5 ? nx.b : t.b, 3.8, "all");
          else if (!weak && !(list && ci > li0 && x)) { e = x; if (/(个|大|种|项|位|份|件)$/.test(t.t) && nx && /^(环节|部分|问题|专业|亿|阶段|方面|方向|步骤|关键词|关键|方案|议程|目标|任务|原因|理由|客户|字|月)$/.test(nx.t)) e++;  add(t.a, T[e].b, 4.6, "num"); }
          else if (/^[一两]/.test(t.t) && (/^(只|就|只有|仅|唯一)$/.test(pv ? pv.t : "") || /(只|就)(做|说|有|提|讲|问|要|改|花|写|选|卖|招|见|买|记|看)了?$/.test(str(ch, c.a, t.a)))) { e = nx && /[ng]/.test(nx.p) ? x + 1 : x; add(t.a, T[e].b, 4.7, "num"); }
        }
        /* 疑问 */
        if (!(/、/.test(c.p) && x < 4 && T.length - x > 2) && /^(怎么|怎样|如何|为什么|为何|哪些|哪里|哪儿|多少|什么样|什么|谁|怎么样)$/.test(t.t) && !/^(这|那|没|没有)$/.test(pv ? pv.t : "") && !(/^(什么|怎么)$/.test(t.t) && /^(都|也)$/.test(nx ? nx.t : ""))) {
          e = rest(x); if (t.t === "什么" && e === x && pv && /[vg]/.test(pv.p) && !FUNC.has(pv.t)) add(pv.a, t.b, 4.2, "ask");
          else if (/^(是什么|是谁)$/.test(str(ch, pv ? pv.a : t.a, t.b)) && e === x) add(t.a, t.b, 2.4, "ask");
          else { var mx = /^(怎么|怎样|如何)$/.test(t.t) ? 12 : 8; if (size(ch, t.a, T[e].b) > mx) { e = x; while (T[e + 1] && (e === x ? !/^(让|使|才能|能)$/.test(T[e + 1].t) : 0) && /[vgna]/.test(T[e + 1].p) && !FUNC.has(T[e + 1].t) && size(ch, t.a, T[e + 1].b) <= 6) e++; } if (/^为(什么|何)$/.test(t.t) && size(ch, t.a, T[e].b) > 6) e = x; if (e > x && /、/.test(c.p)) e = x; var qa = pv && pv.t === "靠" ? pv.a : t.a; add(qa, T[e].b, e === x && e < rest(x) && /^(怎么|如何)$/.test(t.t) ? 3.1 : 4.2, "ask"); }
        }
        if (/^有没有|是不是|能不能|会不会|值不值$/.test(str(ch, t.a, Math.min(c.e, t.a + 3)))) { e = rest(x); add(t.a, size(ch, t.a, T[e].b) <= 7 ? T[e].b : t.a + 3, /^有没有(发现|想过|觉得|注意)/.test(str(ch, t.a, c.e)) ? 2 : 4, "ask"); }
        /* 不是 A，而是 B */
        if (/^(而是|却是|更是|正是|反而|尤其|特别是)$/.test(t.t) && nx) { h = cutTail(headFrom(x + 1, 7)); if (h) add(h[0], h[1], 5, "turn"); }
        if (/^(不是|不只是|不仅是|并不是)$/.test(t.t) && nx && (nc && /^(而是|而|是)/.test(str(ch, nc.a, nc.e)) || /^而/.test(body))) { h = cutTail(headFrom(x + 1, 5)); if (h) add(h[0], h[1], 4, "turn"); }
        if (t.t === "靠" && nx && !/^(什么|谁)$/.test(nx.t)) add(nx.a, nx.p === "M" && n2 && /[ng]/.test(n2.p) ? n2.b : nx.b, 4.3, "turn");
        /* 最…… */
        if (/^最/.test(t.t) && t.p !== "t" && !/^最近/.test(t.t)) { e = t.t === "最" && nx ? x + 1 : x; if (T[e + 1] && T[e + 1].t === "的" && T[e + 2] && !/^(是|不是|就是|还是)$/.test(T[e + 2].t) && size(ch, t.a, T[e + 2].b) <= 8) { e += 2; if (T[e].p === "M" && T[e + 1] && T[e + 1].p === "n" && size(ch, t.a, T[e + 1].b) <= 8) e++; } add(t.a, T[e].b, C.some(function (o) { return o.k === "answer"; }) || /时候?$/.test(T[e].t) || T[e].t === "的" && /^时候?$/.test((T[e + 1] || {}).t) || nx && nx.t === "的" && n2 && n2.t === "时候" || x === 0 && e < rest(x) - 1 || nc && /^(是|就是)/.test(str(ch, nc.a, nc.e)) ? 2.4 : 4.4, "most"); if (t.t === "最" && nx && nx.p === "v") { for (var q4 = x + 2; q4 < T.length && q4 < x + 4; q4++) if (T[q4].t === "的") { add(t.a, T[q4 - 1].b, 4.6, "most"); break; } } }
        if (t.t === "同一个" && nx && !C.some(function (o) { return o.v > 5; })) add(t.a, /[ng]/.test(nx.p) ? nx.b : t.b, 4.3, "all");
        if (t.t === "不" && nx && /[a]/.test(nx.p) && nx.t.length > 1 && x + 1 >= rest(x)) add(t.a, nx.b, 3.4, "deg");
        if (t.t === "所有" && x && size(ch, t.a, T[rest(x)].b) <= 10) add(t.a, T[rest(x)].b, 3.9, "all");
        if (t.t === "没有" && nx && /^一个?/.test(nx.t) && size(ch, t.a, T[rest(x)].b) <= 8) add(t.a, T[rest(x)].b, 4.7, "all");
        /* 强调副词、方式状语：怎么做的，比做了什么更要紧 */
        if (MANNER.has(t.t) && nx && !(PREP.has(nx.t) && /^(真正|始终|必须|一定|共同)$/.test(t.t)) && !(pv && pv.t === "的")) { var w2 = /^(从来|从未|必须|一定|永远|唯一|真正|绝对|整整|始终)$/.test(t.t); e = rest(x); if (t.t === "真正" && n2 && n2.t === "的" && T[x + 3]) add(t.a, size(ch, t.a, T[x + 3].b) <= 9 ? T[x + 3].b : nx.b, 4.4, "how"); else add(t.a, w2 && size(ch, t.a, T[e].b) <= 7 ? T[e].b : t.b, w2 ? (/^(一定|必须)$/.test(t.t) && size(ch, t.a, T[e].b) > 7 ? 2.6 : 4.2) : 3.5, "how"); }
        if (t.t === "一直" && nx) { e = rest(x); if (nx.t === "在" || /[va]/.test(nx.p)) { var z = nx.t === "在" && n2 ? x + 2 : x + 1; add(t.a, T[z].b, 3.5, "how"); } }
        if (/^(新|全新|崭新)$/.test(t.t) && nx && nx.t === "的" && n2 && x + 2 >= rest(x)) add(t.a, n2.b, 3.2, "attr");
        if (t.p === "a" && nx && nx.t === "地" && n2) add(t.a, t.b, 3.3, "how");
        /* 修饰语：特别的日子、精彩分享 */
        if (t.t === "特别" && nx && nx.t === "的") add(t.a, t.b, 3.3, "attr");
        if (t.t === "自己" && nx && nx.t === "的" && n2 && /[ng]/.test(n2.p) && x + 2 >= rest(x)) add(t.a, n2.b, 3.1, "attr");
        if (/^(是|还是|就是|叫)$/.test(t.t) && pv && rest(x) > x) { var y1 = x + 1; if (T[y1].p === "M") y1++; var ye = rest(x); if (T[y1] && y1 <= ye && size(ch, T[y1].a, T[ye].b) <= 6 && !FUNC.has(T[y1].t) && /[ng]/.test(T[ye].p) && !GENERIC.test(T[ye].t)) add(T[y1].a, T[ye].b, 3.3, "is"); }
        if (/^(是|都是)$/.test(t.t) && nx && /^(从|在|为了|因为)$/.test(nx.t) && /的$/.test(body)) { h = headFrom(x + 2, 7); if (h) add(h[0], h[1], 3.4, "is"); }
        if (/^(集团|公司|大学|学院|协会|研究院)$/.test(t.t) && x === rest(x) && !old(t)) { var b2 = x; while (b2 > 0 && /[nglbmN]/.test(T[b2 - 1].p) && !/^(的|了)$/.test(T[b2 - 1].t)) b2--; if (b2 && size(ch, T[b2].a, t.b) >= 4 && /[的了到入在自成]$/.test(str(ch, c.a, T[b2].a))) add(T[b2].a, t.b, 3.6, "title"); }
        if (/^(来到|走进|参观|加入)$/.test(t.t) && nx && /[ng]/.test(nx.p) && /^(欢迎|我|今天)/.test(body) && size(ch, nx.a, T[rest(x)].b) <= 8 && !/贵公司|现场/.test(nx.t) && T[rest(x)].p === "n") add(nx.a, T[rest(x)].b, 3.4, "title");
        if (/^(和|与)$/.test(t.t) && pv && nx && /[ngva]/.test(pv.p) && /[ngva]/.test(nx.p) && pv.t.length === nx.t.length && pv.t.length > 1 && !FUNC.has(pv.t) && !FUNC.has(nx.t) && !old(nx) && (!n2 || n2.t === "的")) add(pv.a, nx.b, 3.5, "list");
        if (/[ail]/.test(t.p) && x === rest(x) && x && t.t.length > 1 && !FUNC.has(t.t)) add(t.a, t.b, 3.1, "deg");
        if (/[abil]/.test(t.p) && t.t.length > 1 && nx && !FUNC.has(t.t) && !/^(尊敬|亲爱|主要|一般|相关|有关|大家|同样|所有|全部)$/.test(t.t)) {
          if (nx.t === "的" && n2 && /[ng]/.test(n2.p)) add(t.a, GENERIC.test(n2.t) || size(ch, t.a, n2.b) > 6 ? t.b : n2.b, old(t) ? 2 : 3.2, "attr");
          else if (/[ng]/.test(nx.p) && x + 1 >= rest(x)) add(t.a, nx.b, 3.1, "attr");
        }
        /* 补语：提到前面、做好、做大 */
        if (t.p === "v" && nx && /^(到|成|在|给|出)$/.test(nx.t) && n2 && x + 2 >= rest(x) && !/^(我|你|您|他|她|我们|你们|他们|大家|这里|这儿)$/.test(n2.t) || /^(提到|来到|走到|放到|变成|转到)$/.test(t.t) && nx && x + 1 >= rest(x)) { e = rest(x); var s1 = /^(到|成|在|给|出)$/.test(nx.t) ? n2 : nx; if (s1 && s1.b <= T[e].b) add(s1.a, T[e].b, 3.2, "comp"); }
        if (/^(把|将)$/.test(t.t)) { h = headFrom(x, 5); if (h && h[0] > (T[x + 1] || t).a) add(h[0], h[1], 3.6, "comp"); }
        if (/^(把|将)$/.test(t.t) && T[rest(x)] && rest(x) - x >= 2) { var y = rest(x), Y = T[y]; if (/^(好|大|小|强|透|清楚|明白|干净|完|准|稳|快|慢)$/.test(Y.t) && T[y - 1] && T[y - 1].a > t.b) add(T[y - 1].a, Y.b, 3.7, "comp"); else if (/[va]/.test(Y.p) && Y.t.length > 1) add(Y.a, Y.b, 3.4, "comp"); }
        if (/^(很|太|非常|十分|特别|真|多么|更|越来越|这么|那么)$/.test(t.t) && nx && /[avil]/.test(nx.p) && !/^(多|少|久)$/.test(nx.t)) add(/^(很|这么|那么)$/.test(t.t) ? nx.a : t.a, nx.b, 3, "deg");
        if (/^(只|只有|仅|仅仅)$/.test(t.t) && nx) { h = headFrom(x + 1, 6); if (h) add(h[0], h[1], T.slice(x).some(function (q) { return q.p === "M"; }) ? 3 : 3.8, "only"); }
      });
      /* 递进、排比：和前后小句开头一样的，重在不一样的地方 */
      var same = function (o) { if (!o || !o.T[0] || !T[0]) return 0; var i = 0; while (T[i] && o.T[i] && T[i].t === o.T[i].t) i++; return i; };
      var when = /(之前|之后|以前|以后|时候|时|后)$/.test(body), sm = when ? 0 : Math.max(same(pc), same(nc)); if (!sm && pc && T[0] && /^(他|她|我|你|我们|也|还)$/.test(T[0].t) && (T[1] || {}).t === "也") sm = 1;
      if ((sm && T[sm] && !/^[一二三四五六]是/.test(body) && T[sm].p !== "O" && T[0].p !== "O" && len <= 13 && !/^(请|我们|我|他|在)$/.test(T[0].t)) || (/^也/.test(body) && T[1])) { h = headFrom(sm || 1, 6); if (h) add(h[0], h[1], 3.5, "para"); }
      /* 说法一样、主角不同：「A 不会…你，会用 A 的人才会…你」，重在主角 */
      var tailSame = function (o) { var i = 0; while (o && o.T.length - 1 - i >= 0 && T.length - 1 - i >= 0 && T[T.length - 1 - i].t === o.T[o.T.length - 1 - i].t) i++; return i; };
      var ts = Math.max(tailSame(pc), tailSame(nc));
      if (ts && T.length - ts > 0 && !when && !/(不是|而是|是|^但|^可)/.test(body) && !T.some(function (t) { return /^最/.test(t.t); }) && size(ch, T[T.length - ts].a, c.e) >= 3 && !/[怎什哪谁吗]/.test(body)) { var de = T.findIndex(function (t) { return t.t === "的"; }), u2 = de > 0 && de < T.length - ts ? de - 1 : 0; if (!u2) while (T[u2 + 1] && u2 + 1 < T.length - ts && /[ngab]/.test(T[u2 + 1].p) && !FUNC.has(T[u2 + 1].t)) u2++; if (size(ch, T[0].a, T[u2].b) <= 8 && !/^(我|你|他|她|我们|你们|他们)$/.test(T[u2].t)) add(T[0].a, T[u2].b, 4.6, "para"); }
      var ly = T.findIndex(function (t) { return t.t === "也" || t.t === "还"; }); if (ly >= 0 && ly <= 2 && T[ly + 1] && size(ch, T[ly].b, c.e) <= 4 && (nc && /[也还]/.test(str(ch, nc.a, nc.e)) || pc && /[也还]/.test(str(ch, pc.a, pc.e)))) { h = headFrom(ly + 1, 4); if (h) add(h[0], h[1], 3.5, "para"); }
      /* 没有特别线索：落在最后一个带新信息的实词；后面跟着泛泛的名词，就落在它前面的修饰语 */
      for (x = T.length - 1; x >= 0; x--) {
        var t = T[x]; if (inq[t.a] || FUNC.has(t.t) || ADV.has(t.t) || PREP.has(t.t) || /[uypcqfrtwO]/.test(t.p) || x === 0 && /^[一二三四五六]是/.test(body) || (/^(多|大|小|好)$/.test(t.t)) || GENERIC.test(t.t) && !(x && /[ng]/.test(T[x - 1].p) && T[x - 1].t.length > 1 && !FUNC.has(T[x - 1].t)) || LIGHT.test(t.t) && x < T.length - 1) continue;
        var s2 = x; if (x && /[nabg]/.test(T[x - 1].p) && /[ng]/.test(t.p) && size(ch, T[x - 1].a, t.b) <= 5 && !FUNC.has(T[x - 1].t)) { s2 = x - 1; if (/^(情况|工作|计划|成果|能力|方向|安排|流程)$/.test(t.t) && T[x - 2] && /[ng]/.test(T[x - 2].p) && size(ch, T[x - 2].a, t.b) <= 6) s2 = x - 2; }
        var turn = /^(但|可是|然而|不过|却|其实|结果|原来|谁知)/.test(body) ? .9 : 0, lastc = ci === cs.length - 1 ? .5 : 0;
        if (s2 === x && x && T[x - 1].t.length > 1 && T[x - 1].p === "v" && !FUNC.has(T[x - 1].t) && !LIGHT.test(T[x - 1].t) && t.t.length > 1 && (t.p === "v" || x > 1 && /^(了|过|的)$/.test(T[x - 2].t))) s2 = x - 1; add(T[s2].a, t.b, (old(t) ? 1.2 : 2.4) + turn + lastc - (when ? 1.2 : 0), "end"); break;
      }
      if (/^(但|可是|然而|不过)/.test(body) && len <= 7 && T.length > 2) { h = headFrom(T.length > 2 ? 2 : 1, 5); if (h) add(h[0], h[1], 4, "turn"); }
      C.sort(function (p, q) { return q.v - p.v || p.a - q.a; });
      return C;
    });
    var rows = picks.map(function (C, ci) { return spans(b, cs, ci, C, old, D); });
    if (LOG.on) rows.forEach(function (R, ci) { R.forEach(function (o) { LOG.on.push({ line: b.line, s: cs[0].sn, c: ci, a: o.a, b: o.b, x: o.x, v: o.v }); }); });
    /* 一个小句最多两处；整句一处都没够分的，留分数最高的那处 */
    var T1 = [.62, .4, .24][den], T2 = [.85, .6, .42][den], best = null;
    rows.forEach(function (R, ci) {
      R.forEach(function (o) { var z = SB; for (var k in o.x) if (SW[k]) z += SW[k] * o.x[k]; o.q = 1 / (1 + Math.exp(-z)); if (o.x.k_pair && o.v >= 4.6) o.q = Math.max(o.q, .61); if (!best || o.q > best.q) best = o; });
      R.sort(function (p, q) { return q.q - p.q || p.a - q.a; });
      var got = []; R.forEach(function (o) { if (got.length >= 2 || o.q < (got.length ? T2 : T1) || got.some(function (g) { return !(o.b <= g.a - 1 || o.a >= g.b + 1); })) return; got.push(o); });
      got.forEach(paint);
    });
    if (!any && best && best.q >= [.45, .2, .12][den] && tot > 5) paint(best);
    function paint(o) { for (var z = o.a; z < o.b; z++) if (!ch[z].skip) ch[z].st = 1; any++; for (z = o.a; z < o.b - 1; z++) if (ch[z].m === "⌒") ch[z].m = ""; }
  }

  /* ---------- 时长 ---------- */
  var BEAT = { "/": .35, "//": .8, "‖": 1.8, "⌒": 0 };
  function digits(s) { return s.length; }
  function timing(doc, rate) {           /* rate：每分钟多少个音节；返回总秒数，并给每个字写上开始时间 t */
    var t = 0, per = 60 / (rate || 220), syl = 0;
    doc.lines.forEach(function (l) {
      l.chars.forEach(function (x, i) {
        x.t = t; if (x.skip || l.kind === "stage" || l.kind === "head") return;
        var v = han(x.c) ? (x.py === "r" ? .2 : 1) : /[\d.:%￥¥$\-~–]/.test(x.c) ? (x.py ? x.py.split(" ").length : 0) : /[A-Za-z]/.test(x.c) ? .38 : x.c === "%" ? 3 : 0;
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
  return { clean: clean, reading: reading, _log: LOG, _tok: tok, _K: K, _human: human, annotate: annotate, pinyin: pinyin, words: words, timing: timing, toText: toText, alts: alts };
});
