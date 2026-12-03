/* 听歌台 MV ·《不按剧本》(f=11)
   纯 canvas 动画，不是视频文件：每一帧只由歌曲时间 t 决定（可随意拖动进度），跟着 au.currentTime 画。
   设计坐标 1920×1080，画的时候整体缩放。颜色只用三种：赭金 / 灰蓝紫 / 骨白，黑底。
   歌词时间用页面里已有的 RADIO_LYR["11"]，这里不另存一份。 */
(function(){
"use strict";
var W=1920,H=1080,GOLD="201,161,90",VIO="138,143,196",BONE="233,226,214";
var SERIF='"Noto Serif SC","Songti SC","STSong",Georgia,serif', MONO='"DM Mono",ui-monospace,Menlo,monospace';
var PI=Math.PI, TAU=PI*2;
function cl(x){return x<0?0:x>1?1:x}
function ss(a,b,x){x=cl((x-a)/(b-a));return x*x*(3-2*x)}
function eo(x){x=cl(x);return 1-(1-x)*(1-x)*(1-x)}
function win(t,a,b,fi,fo){return ss(a,a+(fi||.8),t)*(1-ss(b-(fo||.8),b,t))}
function rng(seed){var s=seed>>>0;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function col(c,a){return "rgba("+c+","+(a<0?0:a>1?1:a).toFixed(3)+")"}
function pad(n,w){n=String(n);while(n.length<w)n="0"+n;return n}

/* 这首歌本身的数据（每秒 30 格，0–63 压成一个字符）：v=人声响度 p=人声音高 k=底鼓/低音的一下一下 h=高频（镲、空气感） e=整体响度；
   bpm/b0=节拍。来自分离出的人声轨和伴奏轨，离线算好放在这里——画面就是照着这些数动的，所以每一下都踩在这首歌上。 */
var F={"fps":30,"bpm":99.8,"b0":0.025,"db":1,"v":"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFPWZZXQFFVt7____-97657-_-743zy0011yy1479-97xjfoxxspx8_86761wsldZdq278-_4uw58655695x1653zy0353ujkv5-_______-88642xqmnpqrstuuttrqprsstuvusonrvvtlVFAAFRYZXRTr9_______-___99984114678972z5-___9522233xmn198531zyxjUfvyz0weJJgz7889-9412565579-__-986zmkx9-83tkhiow0zwoXGAGXmsstttvvvtsrssssttsqrrrqcIGUabaRMYr6-75786ysz8_____-9--3iPQVZlx0uqtyz1452snuzunjikmpppmZQerrpmkighs58788558962yyzzz0zyyz01ysu01ysmjihn2982tnlnnlkjlrurmifbaZRFAJgvvsneZdfhpy00124ztuzz0220110xslfeedchooljklmnkdRFAHWdfpy0zkLAAIamrux1575zsjebaXVamtuthLAALiwxvrolkifcUHHUTPcpvwvutpjdYQFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGRXRFAHcz7542zy17--9-8zqkhmz8743333578865430yyxundaegfmw02478-6zvuronmkhlx3341wrmfYPKRbjnoopppqsutsrrqrrsuspnnnmkjgbRFAAAAAAAAAAAAAAAIcrwvqonnorx24455435534457640rlmnmmmr19-7577873zwsommdKMky39_____-9976631zxwyzzyyyz488642rggs36664teadcfptrrtvxz0011231yyyz0111zyyyz0110xwy001245201zz48--61232234579965785324447-__92vy5766763zy28____966--9-__-7431zzztov4652xiLAKesy59___-988664vkkpstsssoltzyxz2ypjksz24541zyxvqnrxwsvz158899-6ywvfOLOg2765577421143wrtsmjfSFFLFIdx36990gJAFOOFAAAAAAAAHYkjddpz10yzz0466555422201452ucTl100242reckty1zz022zxxvnecgltyzyyz0zvrolhfecbgs362363134543ueXZfr4-___-60xtnmrx20wwxkMAAAALm6720254zwwwx044vnmaHAAAFRZbaaUHJds1430xx153000z134wkksz42rebdcfmprwulgnxyvpgehimw35897558854662xuvxy01yx14552pWNYghnx22330vsvxuttsrrrsxzyxxyyyxuuwyzyxvx1358798ynovyyz03520zyuoiedit1100231ywvromlms265202uXMWiqvvrcRaiinqu034760y0231yvskcdihdhkgitxvvvwxwvx0yvwyz010yrZGANn353z023wcHAGRZUHGXt7_6wtpWFFPVVQFAAQv_-95wjbfmtxyzzunmtyxwwviLJbmpolkgccbdnsrponoqrqnkhebZXPJJLTYdkmorroljifaRFAAAAAAAAAAAAAGUVIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFQWWRGAMlzzzxutsnipx1120qltywwy3881vw123453wrsx23zrbPZpuxz1222332ypgjpsuwxvx28_93zyyyzzxrjfhklkhdRFAAAAAAAAFRacbbZQPj36443ypedlty233wpoqrqkflsqnt00wtrpqqqomjikkfckrsrqkgmniikieTRhruzytv1300zvqiVOakgfmpcScouxz110xtobJHVdfeVGOq4202794wtx235661yyzz1356676336530uqtyzysmosqhbfkmnpstsrsrokdckt03575ukkosx0243451xz3565yrprutqrrommt26632330xvtqpnnpprssstuqns142zzzxqieebZabaYWXXWQFAFPOFAAAAAAAAAAAAAAAAAAAAAAAFWrzyz0100zvtsttqnmjgnuwxzywtw01vomnopkinsssssrrpnljYNUgdahkijklmkinttpmidTGAAAAJdnoonjWOYeaRLUefefghjkifcaYQFAAAAAAAAAAAAAAAAAIZq1323556740013322zvqomljhgfeccdcdgjhekssppswyzywvtsrstuuwxyxvsrwyxuqnlkkpwxwpcbjsz247984xojjllox6--____820148-________--99-_______________________-___615623775455544544661y1468872tpv02468999-_-8-_84148988861265005750x152z34ulow24447-_9546774wsvy00131uu383vokklmt23111yxxrZHJcoqppv00zvy698763ziKFQgw67645883xuxtjmy3vgZbfgfXQcpty479-6ypiWMSbeXNRWZbTQgnnz534564zvy2200121xy1231kLQt4zz12xfOWp045214630zxsndYdmswwwwvwxxxupjhgedht11586546-_80kSWeir242685573qffny77zsjTFAAAGYu545789-85322551uljjfTFAAAAGRXRGKdr03zxxvttv0110142rhlv34wqeTZfjpqruslku330wgTeory14862138967632211yx273z11xvvlNJcmosvy0zzzyrlpvuttsuusuz320011yussuwy0ytv39973wrigpuvx05852zvttqnnov23210121zyxw05879-74144qefmv1241rmptuqnpy795331zz123430xwvrnkis5852221zusvwvtuy20y11lLANp650zzz41pnpkjkkaSj5___4iJAAAAAFKFAOo27-875zrqw4-_-95wqv6--981fUlvsqrrnilkgnx1zxwx0zwwwurommkfbfkimqokfZWPFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMn454333tddsyy01210231zxwwz131yxwhKHWgoz3200576654200wngis0245751389768-97422341snmr4-9634898751000zywvtqmjjlonls230zzzz0zwuuw28-5ytsrqqpookXHAIar034553zwz5752zuomkmu01ytlm094xvxz2443zvrnkgfhp1666661x38873lTVcisz0zxwtjbZdlpqtw0001366662xuutttrmgcaXPFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFYw9---____-9-__90qrz4651wsqqv1431zzxxyyyz133yrt156687766545xiehlu133568-_-768997541ykMGWilms15776530zyuqqsxxw1689-82sov243123116961uqqqsz687-_-98999986543322yrqpqty53toprrsz8_____-83z268-_-7558-__-85236875675358999986557889--75676569-744667785zz3687677547---__-742148__941247-__--9--9779-647987666433335666437--8884ywz122024226841352z3641xwzxv5_---_5sjny236-____-9--996zz2579-9537952471rnu36531yy12xtwupv1z06756872121nOAAAGZv53020y04653vnqy0tcIFKFAAGZu579__-7vYLQVUUPFAAAAFVmsonx6986640268977986522465yfXr433320pZYnz4410111244ylcejq0457-95342ukfedaajz658_754ywxz1rcbhnw688-_7465xnhkw78xbHAAAAALl3347855863673xsldSFAAAAAAAAAAAAGXnv39-9-_92vw279--81ts089565seagpstutomrxywpXPclpz8989_9789878988889-831343313yhcjmlov134663wtxywrlmqrqu034212430yxy11xsqsz479742wtz323589631yurqqpqv00z0365211xvy4658-60066ukkpuxy10qmoqrqnnu69401323569-70uqppolegt1343331vtuwvux251z33lLAOr99633460iXXahlmcRf2____4rfSFAAAAAAKgy89664yrqv267785zux6____3fWpzurrsoltvos3630yz35531yuspnkZThrnosuuslbQFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAALm465457970w3-____95zxzzzzxiLIbqvwukfpsqz71hSbmmhiu6-__80uvyzxwuqkhhghnx5-_-_-63369--61rYNWhhhmtwxxvgKJew0yyyyxurrqpnjjklllnpqrrolmqrqqruxz21yw0550vvy0355545444322zqjkrwz0234321zvrruvtsrstuwyzxvutrokhgfdbaYXWWWYhu5878-5wx2210ywtoicbfp36vs141xwxy0yurruuqlgfijijjjifefgebaaZYRGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA","p":"qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqrstuwxzz00zyxwvutsrqppooooopqrstttsrqpooppqrsuuuuuuutssrqpoonnnoqqstuvutsrqpppqrstuuuuuuuuuvvwxyyz0zywtqnkhfedddddddddddddddeefgijkmmnnmmmmmllllmoqsuxyz010zyyxwvutrqponnoppqrstuutssrqppqrstuuuuuuutsrqpooopqlhcXSMMRWbgkpppqrstuuuuvuuuuvvwxyz000zxuqnkhfdddeeeeddddddeeeeeefghiklmnooppppppqqrstvwyzzzzyxwwwvutsrqppqsvxz1356789-____--987653211111111100zzyxwvvvuuuuuuuuvvvvvvvvvvvutsrqponmkijklnpsvwxyzzzxurpligfeeeeeffffeeeeefghjklmnnopqsuwwxxxwvvuutrqomljigffeeeeeeeeffffeeeeeddddddddddddcbacipv0341wpjgeeffgghijjlmnnooooooooooonoonnnnnnnmmmlllkkkkjjjiiihhhggggfffeeedddcccbbbbbbcdfhjklmnnnnnnnnoolllllkknnnoopqrsstuuvuuuuuuuuuuuvvutsrqpnlieZUQMJNSYflrwvuromjhgfedddddeefghiklmnnnoooooppqrstuwxz0134679-_______83ysokhfeeeefgikmpsvxzxvtrqonprprrrsrruuuuuuvuutsrqppoooopqrrstuuutsrqpoooopqqrpklllmmpvwwxyxwuroligeedddeffghiklmmnnhcWRLGAAGLRWcinnnnooooooooonooonnooonnnnnnnnoonooooooolifeghjotz2356889-_________________-9641zxxxxyz00zzzzzz000zzzzzzzzxwurnkigeedeeeeeeeeeeeeeeddeeddefffhlpty37____________________-9876432111111111111111111000000zzyyyxxxwwwvvvuuvvwxyzzzzzyyyzz00zzzzzz0zywtqnligfeeeeeeeedeeddeeeeeeeeedddddddhlptx156789-_____________________-986532111111100000z00000011000zzyxxtqmkhfefhjlnprsstssrrstuwxzzzyyyyyz000zzzzzzzzyxvspmjhfedddddfinsx27_________86ywvvvvv1111111111110yyyz13578751xtpljgfeeeeeeeddddddeeedkrw05________86411111111100zyxwvvvvvvvvvvvvvvvvvutsrqqqljjijgehjikjlmnooonllllllmnnqx39____5ysmigeedeeeedeeeeegjmpsvxxxwwwwxyz000zyyxxwvvvuuuuvvvuttsqponmlkklmoqstuutoiccccdiouwwxyyxwtqnkigfeeeeeeedccbccdegiklmmmmlkihgffeeddeeeeffghiklnoqstvwy01234444433332222211110000zzzzzyyyyxxxxwwwwwvvvvuuuutttttssssrrrrqqqqpppppoooonnnnmmmmmllllkkkkjjjjjiiiihhhhgggggffffeeeedddddccccbbbbaaaaaZZZZYYYYXXXXXWWWWVVVVUUUUUTTTTSSSSRRRRRQQQQPPPPOOOOONNNNMMMMLLLLLKKKKJJJJIIIIIHHHHGGGGFFFFFEEEEDDDDCCCCCBBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABCCDEFGIJKLLLLKJKKLLMNONNNNNNNNNNMMLLLKKJJJIIIHHHHHIJKLLMMLKJIHHGFEEDHSdqxyzujYMGFEEDCBBBBBCDEFFGGGGFEEDCBBBBCDEFGHIJKLMNMLKJHGFEDCBAAAAABCDEFGGGGGGGGGGGHHHHHHIJKLLLLKJIHHHHGFDCCBAAABCDEEFGGGGGGHIIIHGEBAAAAAAAAAAAAAAAAAAACDFFGFFEDCBAAAABBDDEFGHGFEDCCBAAAAABBCDEEFGGGFECAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBCCDEEFFGHHIIJKKLLMMNOOPPQRRSSTUUVVXYadfikmnnooonnnnnnnoooooooopqrstuuutsrqppooopqrsttutssrqppopppqsttuvwxxxxwvtqoljhgfeeeefghjklmmnnnooooooooonnnmmllkkjjiihhggfffeeeeeeeeeeddddddefgijlmnnnnnnnoprsuxz12456789-_________________________________________-987543221110zyyxwwvvvvvvvvvvvvpjeYSSSYYYYYSMMSYejppjeYSSSYejpvvvvvvvvvvvvvwwwwxxxxxxxyyyyzzzzzz000111111111111111111111111111111116666665zzzzzz00zzzzzzz0zyvspmigfeeeeeeedddddddeeeeeeeefffffjnsw17_____________________-98764321111111111111111111111111111111111100zyyxxxxxyyyyyyyyyyyz001111zxuspmjhfeeeeeeeeedeeeeeffffffeeeeddeddddegimqvz368-____________________--98653211111111111111111111100zyyxwwvutrqponnnooooppppqqstvwyzzzyyyyyzzzzyyyyyzzzxwuroljgedddddddglpuz4-________8642111111111111111100zyz02368999740wrnkhfeeedeeeddeeeeeeedglpu06______96421111111100zzyxwvvvvuuuuuvvvuuuuuttsrqqrrstuvvvutsrqppoponmlkkkkkllmllkjigfeeeeeefeeefeeeefeefhknqtwyyyxwwxxyzyxvtsqppqqrsttuuvvvwxyz12457-97531zutttuttsssrrrrtuvxyzzywtqmjgedccddddcbaaabcegiklmnnnnmkjhgffffffggffffffffffffeeeeeeeeeeeddddddddddddccccccccccccbbbbbbbbbbbaaaaaaaaaaaaZZZZZZZZZZZZYYYYYYYYYYYXXXXXXXXXXXXWWWXXXYabccdeedddddddcbaZYYXXYZabcdefghjkmnnoooooooooonnlkihgfeeefhjmpsvxz0011111000zzyxwwvvvvvvvvvvvuvvvvvvvvvvvvvvwwxxyyxxwwvvvvvuuvvvuuuvuuuutsrqqpoonnnnhbWQLHEIOUZfkmnnnpsux15yriaSJAAAAAAAAAGLRXdjpjdXRMJIOTZflooonnmkjihgfeeeeeeeeeeeffghjklmnnooooonnnnmmlllkkkjjiiihhhggfffeeeddcccbbbaaZZYYYYZabcdeeeeeedcbaZZYXXXYZabcdeeeeeffeefedcccccccdddddddddddfijmoruwxyz011110zzyxwvuuuuuuvuuuuuuuvvuuuuutsrleXRLIJPVcjptuuoicWPICCEINUbhnqtuutuuuuuuuuvvurmgcZYYWYZZYXUXbfjnpstuuuuuuvvvvvvvvvvuupjjjkfaaaVQLMMMNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNPQQQQQQPOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOMLKIIIIJLMNNNNNNNNNONNWfox6_________84000zzzzyyyzzzyzzzz0zzxvspmkhffeeeeeedddddddeedddddddeefgkpuy38____3vnhcZbksz48____--9764321111000000zz00000111100000zzzzyyyxxxxwwwvwwxxyyzyyyyyyyzzzyzzyxxxwusqnligfdddddeeeeeeeeeeeefffeeeedddddefilqw058-______________________--98754321111111111111111111100zyyxwwxxyyzzzyyxxwwvvuuutttuvwxz000zzzzzzz0zyyyyyyz0zywtqnkhfedddegimrv048_________864211111111111111111100012458999740vrnkgfeeeededdddeeeeeeeinrx28______8531111111110zyxxwvvvuuuuuuvvvvuuuuuttsrqqrrstuvvvuutsrppoonmmllkkklmmmmllkjihhhggfffeeeeeeeeeeefhknquwyyyxxxxyyzzzyxwvuutttttuuvvvvwxyz12468__9642zuttuoicXRPOTZflrvxyyxvtqmjgfddccccddcbaaabcegiklmnnnnmkjhgfeeeeeeeeeeeffffffgggggghhhhhhiiiiijjjjjjkkkkkkllllllmmmmmnnnnnnooooooppppppqqqqqrrrrrrsssssstttttuuuuuuvvvvvvvvvvuuuuuvwyzzzzwuqnkhfedeeeeefghiklnoppqqrsstuuuuvuuuvvvuvvvvuuvuuuuvvvwxyyyyxvtrqpoooonnmlkihgfeeeeeeedddeeeefghhiiihggfeeeeeeddddeefghiklmmnnnnnnnnnnnhccbbbaejhhfeedcbaaZZZbccdeeeeeeeeeeddddeeeeeeedddcbaaZZZabcdeeeeeddddddeeeeeeffghijklmnoooonmkjhgfeeddddeedcbZWUSQONNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN","k":"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEEDDCCBBCBBBBBBAAAAAABCCCBBBBBBBBAAAAFEDDCCBBBBBBBAAAAAACCBBCBBBBBBCFEDDCCBBBBBBBCBBBBBBBAABBAAAAABAABBAAAABBBBBBBBAABAAAAAAAAABBBAAAAABBBABBBBBBBAAABBBAACCBBBBBCBBBCBBBCBBBDCCBBBBBABABBBBCBBBBBBBBAAAAAAAABAAAABBAJHGFEGFEDCCBBBBBBBBAAAAAAAAABBBBBBAABAAAABBBAABBABBBBBBBBBAAAAABBBBACBBCBCCC_yogaVRNLIHFEDDCCEfZUQNKIGFEDDCDCCBBphaVRNLJHFEEDCCBBBjcWSOLJHGFEDDDCCFEwmfZUQNKIGFEDDCCEDsjcXSPMJIGFEDDCFEDmeYTPQNKIHFEDDCCCB9xnfZUQNKIHFEDDDCJvleYTPMKIGFEDDFEDF1qibWROLJHGFEDEDCD3sjcXSOMJHHFEGEEDC_yogaVRNLIHFEFIHFEzphaVRNLJHFEEDCCDFuleYTPMKIGFEDDCCCGogaVRNLIHFEDDCCCCCaVRNLJHFEEDCCCBCCB9xnfZUQNKIHFEDDCCGYTPMKIGFEDDCCBDCCB2ricWSOLJHGFEDDDCCsjcXSOMJHGFEEFEDDCgaVQNLJHGFEDCCCBBBkdXSPMJIGFEDCCCEDC_yogaVQNLIHFEDDCCF1qibWROLJHGFEDCCBBsjcXSOMJHGFEDCCCCHvmeYTQMKIGFEDFEEEDicWSOLJHGFEFEDDCCTfZUQNKIGFEDDJHGEFEogZUQNKIHFEEDCCBCIWROLKIGFEDDCCBBBCCyogaVQNLIHFEDDCCBEogaVRNLIHFEDDCCBGIOLJHIHFEDDCCFEDDCL2rjcWSOLJHGFEFEDDC9xnfZUQNKIHFEDDCCYxnfZUQNKIHIGFJHJHGsjcWSOLJHGFEDCCCCLtkdXTPMKIGFEDCCDCFyogaVQNLIHFEDDCCBNvmeYTQMKIGFEDDCCDC0phbVROLJHGEFEDEDD3sjcbWROLJHGFEGFED_yogaVRNLIHFEEDDCCyogZUQNKIHFEJHGEELdXTPMKIGFEDDDCCCCBnfZUQXSPMJHGFEDCDD8wmfZUQNKIGFEDDCCBeYTQMYTPMKIGFEDDCEcXSOMJHGFEDCCCBBBV2ribWSOLJHGFEDCCCW_yogaVRNLIHFEDDCCU_yogaVRNLIHFEDDCCP_yogaVRNLIHFEDDCCb-xngZUQNKIHFEDDCCQ_yogaVRNLIHFEDDCCa6uleYTPMKIGFEDDCCR-xogZUQNKIHFEDDCCMricWSOLJHGFEDCCCBT4tkdXSPMJIGFEDCCCT_yogaVRNLIHFEDDCCgzphaVRNLJZXSPMJIGIvmeYTPMKNkdXTPMKIGeYTPMKIGFdXTPMKIGFZUQNKIHFEicWSOLJHGzogaVRNLIhaVRNLJHIaVRNLJHFETPMKIGFEDYTPMKIGFEDDCCBBBBBAAAAAAAAAAAAAAAAAd1ribWROLJHGFEDCCBBhaVRNLJHFEPMKIGFEDfZUQNKIGFEEDCCDCEDwmeYUQMKIGJHFEEKIJkdXSPMJIGFGEEDCCCBhbVROLJHGFEFEDCCCCqhbVRONLIHFHGFEDCCxnfZUQNKIHFEDDCCBB_yogaVRNLINLJHFEEDfZUQNKOLJSPMJIGFEDtkdXTPMKIGGFEDDEDC5tkdXTPMKKIGFEEEFEkdXSPMJIGFIGFEDDCC7vmeYTPMKLKIHFEDDKgZUQNKIHFEGFEDEDCChaVRNLJHGEEDCGFEEDxnfZUQNKIHFEDDEHGFogaVQNLIHFLJHFEEDC2ribWSOLJHPMKIGIGFricWSOLJHIHFEDDFEDkdXSPMJIGHGFEDCCBBtkdXSPMJIJIGFHGFEDnfZUQNKIGFGFEDCCBBnfZUQNKIHLJHGFEDCC9wnfZUQNKVROLJHGEE8wnfZUQNKIMKIGFEDDkdXSPQNKINLIHFEEDC4skcXSPMJHOLJHGIGPjcWSOLJHGFEDCCCBBBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAV_yogaVRNLIHFEDDDDCjcWSOLJHGFEDCCCCCFmeYTQMKIGFFEDDCCBBhbVROLJHGEEDCCCBCGogaVQNLIHFEDFEDCCCngZUQNKIHFEDDCCBDGqibWROLJHGFEDCCEDDhaVRNLJHFEEEDCCCCB9xnfZUQNKIHFEDDCCB0qhbVROLJHGEEDCCCH5tkdXTPMKIGFEEDCCDrjcWSOLJHGLJHGFEDF_yogaVRNLIHFEDDCCEuleYTPMKIGKIGFEDEL2rjcWSOLJHHGEEDCCByogaVQNLIHFEDDCCBE9xnfZUQNKIHGFEEDDCxnfZUQNKIHFEFEDCCI1qibWROLJHGFEDDDCCsjcXSOMJHGLJHGFEHIZUQNNKIIGFNLIHFEDDvmeYTQMKIGTPMKIGFE8wmfYUQNKIQNKIHFFEldYTPMKIGFGFIGFEDC7vmeYTPMKIPMJIGFED0qibVROLJHKIGFEDDCribWSOLJHGKIHFEDDCibWSOLJHGFUQNKIHFE_yogaVRNLIHFEDDCCFkdXSPMJHGFEDEDDCDCyogZUQNKIHFEDDCCBBskcXSPMJHGFEDCCCCC_yogaVRNLIHFEDDCCFqhbVROLJHGFEFEGFEEribWSOLJHGKIHGFEGFVRNLJHFFEDQMKIGFFE5uldXbVROLPMKIHFEDnfZUQaVROLMKIGFEFE3sjcXSOMJHGFEFEDDCNLWROLJHGFTPMJIGFEDDCCBBBBBBBAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDDCCBBBBBAABBAABBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBABHLsjcXSOMJmeYTPMKIGZUQNKIHFEqibWROLJHbWROLJHGFuldYTPMKIwmfYUQNKIogaUQNKIHZUQNKIHFE0qibVROLJtkdXSPMJIkdXTPMKIMmfYUQNKIGFEDDCCBBBBBAAAAAAAAAAAACEDc4tkdXSPMJIGFEDCCCCfZUQNKIGFEDDEDCFEDribWSOLJHGFEDDDDCCleYTPMKIGFEDDCCEDIyogaUQNKIHSOMJHGFEUQNLISOMJNLIHFEDDFhaVROLJHGEJHGEEDIGtkdXTPMJIGJHGFEDCDtkdXTPMKIGHGGFEDCEgaVQNLIHFEKIGFEDCKogZUQNKIHFMKIGFEDD1ribWROLJHQNKIGFED4tkdXSPMJHKIGFEDDCuleYTPMKIGIHFEDDCCrjcWSOLJHGLJHGEEDDribWSOLJHGFEDFGFED_yogaVRNLIKIHFEGFEdXTPMKIGFEGFFEDDCC5tkdXTPMKIGFEDCCCB8wmeYUQMKSOLJHGFELvleYTPMKIGGFEDCCBBribWSOLJHGFGFEDCCJxngZUQNKIHFEDDCCBBtkdXSPMJIGFHGEEDCH2ricWSOLJHGFEDDDCCribWROLJHGIHFEDDCC0phbVROLJHIGFEDDCCzphaVRNLJHJHGFEIGJ4tkcXSPMJHGFEDCCCBBBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAm_yogaVRNLIHFEDDCCl6uldYTPMKIGFEDDCCh_yogaVRNLIHFEDDCCm7vmeYTPMKIGFEDDCCj_yogaVRNLIHFEDDCCk4tkdXSPMJIGFEDCCCm_yogaVRNLIHFEDDCCh1qibWROLJHGFEDCCBBFEDCCCBBBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAo2rjcXSPMJHOLJHGFEQ5uldXTPMKIGFEDDCCSyogZUQNKIHFEDDCCBW1rifZUQNKbWROLJHGH4tkdXSPMJIIGFEDDDGibVROLJHGEEEDDCCBMwmeYTQMKIGFHFEDEDRaVRNLJHGEEHGFEDDFEkdXSPMJIGwmfYUQMKbXTPMKIGFEleYTPMKIGjcWSOLJHGzphaVRNLJrjcWSOLJHogZUQNKIH0qhbVROLJ_yogaVRNLwnfZUQNKIvmeYTPMKI2ricWSOLJ4tkdXSPMJZUQNKIHFEqibWROLJOpgaVR_yog1ribW3sjcZUQNK5tkdXTPMK1qibuleYTPMKIGFEDDCCBBBBBAAAAAAAAAAAAABY_yogaVRNLIKIGFEDDCogZUQNKIHFFEEDDCCDphaVRNLJHGEEDDCCBBribWROLJHGGFEDCCDE1ribWROLJHGFEDCCBBribWROLJHHIGFEDDCC7vmeYTPMKIGFEEDGFEjcXSTQMKIGKIGFEDCC_yogaVRNLIHFEDDCDCgZUQaUQNKIJHGFGFEE0qhbVROLJHHFFEDFEDibWRXSPMJHGFEDGFEJ5tkdXTPMKIOLJHGFEDibWROLJHGFEDGFEDEEjcWSOLJHGFEDCDCCBBsjcWSOLJHGFEDDCCCB_yogaVRNLIHGFEDCCBgaVQNLIHFKIJHGFEDC_yogaVRNLIKIHFEDDCkcXSPMJHGKIGFEDGFE5uldXTPMKIGFEDDCCBaVROXTPMJIGFEDCCCB-xogZUQNKPMKIGFEDDibVROLJHGEFEDDCCBJ_yogaVRNLIHFEDDDCC3sjcXSPMJHHFEDDCCDzphaVRNLJHFGFEDCCBqibVROLJHJHGFEDFENsjcXSOMJHGFEDCCCBBBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZ_yogaVRNLIJHGFEDCCaVROLJHGEEJHFEEDCL1ribWROLJHGFEDCCBBkdXTPMKIGFHGFEDCDPvleYTPMKIGFEDDCCCDibWROLJHGFKIGFEDEEzphaVRNLJHKIGFEDDCrjcWSOLJHGFEDCCCBN_yogaVRNLIHFGFEIGFogaVRNLIHFHGFEDIGF2ribWSOLJHMKIGFEEDribWdXSPMJJIGFEDDDzphaVRNLJHKPMKIGFEXTPMMKIGFELJHGFEHG2ricWSOLJHLJHGEEEDWSOLJHGFEDNKIHFEIJHGFEDCCCBBBCCBBBBBAABAAAAAAABBBBBBBBBBCCBBBBBBBAAAAAABBBCBCBBBBBAAAAAAAh_yogaVRNLILJHGFEDJjcWSOLJHHGFEDDCDDD_yogaVRNLIHFEDEDDIogaVQNKIOLJHGFEEERphaVRNLJHFEEDCEEDHpgaVRNLJLJHGFEDEFMzphaVRNLJHFEDDFEDEqhbVROLJLJKIGFEFEQNLIHFEDDCCBBBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA","h":"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHBAAAAAAADAAAABEAABAAAAACAADAAAAABAAFBBAAAAAAEAAAABEBBCBAAAACAAFBAABABBBEBAAAAAABEAAAABEAADAAAAACABFAAAAAAAAFBBAAAAAAEAAAADBAABAAAACBAAEBAAABBAAEAAAAAAAAEAAAACEAABAAAAABAAEAAAAAAAADAAAAAAAADAAAAADAABAAAAACABGBAAAABBBFBAAAAAAADBAAAAAAABAAAAAAAAFBAAAAAAAFAAAAAAAAFBAAAEEAACAAAAADAAFBAAAABABSIHEDDCCCLIGGFEGDDQJFDBBBBCKIGFEDDCCPJGCCBBBBJIGGEEIFFQJGEDCEDDMLJHHGFFETKHFEEEEEOJIHGFFFFPKGFEDEEEMKIGFEEDDTJGDCCBBBMJIHFEJFFOKHGEEFEFPKIHHGFEDVJGDDCCCCNKIIGFGEEQLGECBBBBOJHGFEDCCRIFDBBBBAMJHHFEIEFQKFECBDBBPJIHFEDDEVIFDCCBBBMKIGFEDDDSJFDCBBBBOIGFEDCBBNFCBBBCCBCBBBBBGCCOJDCCCCBBEEDCCBBBCZGDCCCBBBCBBABBBBBRKDCBBBBBCBBBBBBBCQFCBBBBBBNDBBABCBCJDBABBBABGBBBBBBBEbEBBBAAABLBABBBBBDbHBBBBABCLCBBBBBBCZGBABBBABCBBBABCBBOEBBBBBBBBBBABBBBCiGCDCBBBBINIGDBBCBMFDDBBBBBGBBBBBAABTFCBBBBBBGCBAAIEBBKECBBBAABABAAABBBBJCBAAAAABQCCBBBBBCSFBAAABBBCBBABAAABbIBBBBBABBBBBBBBBBNECDEDCBBDFEEDCBBCgLGEEDBBCGCCDFMMOOQIEDDDEEEKDDEGEBBCOECCCCBCBNCCCBDKCCOFDCBBBBBEBBABBBACMDCBCBCCCJCBBAAAABSIDBAAAABFBBAAAAACTHCBAAAAANDDBACEBBSHDBABAAABAAAAABACUIFCBBAAAFBAAAAAABOFBBAAAAAIAAAAAAABTEBAAAAAAJBAAAIJABQJECBBAAAIBAAAAAACVIFCBAAAAKBAAAAAABQJECBAAAALAAAAAAABRGBAAAAABBBAAAFJABRJEBBBBBBBBBABAAABVFCBBBAAAAABAAAAABLFDCBBAAAAAAABABBBRICBBBBBCCDCBAAAABTGCBBBAAAAAAAAAAABVIFEDDDCBBBAAAAAACSLDBAAAAAAAABBBBBDRECBBBAAABBBBBBCDELECBBBBAAAABBBAAACXECCCCCCBBABAAAAABQGCBBBBBBBBBBBBBBCWGDBBBBBAAAAAAAAABOHECBCDDDDEFEDDCCEUMMJHFGIIMQPOLIHGGVYTMJIGEFSgdYYWUVSfklgdcbXYimhedfcaXeljgcXTRShqqicWWXYjdedYZZdYfheeailnihmjiknysswurmiww0n902wpidedWOMLKKJDBBBBCEEEDDCBBEFCBAFjoyxx03yx13zysupom40snfbYZZjicaZZaUSlYTPRRRPPijaYXXYYV04y8yqmZSflcXXWZVPgZVTTTROPiqkcTOKPa14xodZXRQYgYUPNONOgYRNQSRPNaZZXUYXTQ491pfcZTSdhdXbebWTmaWTSTRSSgibZSVVXXu5ticWTRPZeXVYZgXQhaVQORROSorjecbebU37toow32ztqfYWXYVQeYUSOKIGHcdhjhfdcZ5__9yiXOMhwjcabfZUlaWQNMPRQUhecXenXO4_vogbbebophacWQMMrjklmprvvw2pnhjonh7-sjgdcXVlnghgdaQQjXWPPPSRPkmecZedZT27ticaYTRlxkcccefaheSLKLJINiogaWWZZU1_sgaZWYZlrfYXWZWSiccWUTTSQmrfYUYYZYr4skdaibVhrjkphdZTmZXUUTTTWtslhfhjZVx4zqiiihfuztjgdcXTjZUPMPPNMmndZWSSQN1_70miaURhjaTSUVROfPLLMRTPKIDABBBBCBBBAAAAAAABAAAAAAAAAABDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABbNNKJIHGEXGDDCPQIGVIFFEFGGGULHHHHIEDVKIGFHFFETGDCCMQIHTJFEDCDDEYNIGFEJFFWKHFFFEFERFEDDNOGFWIFEDDEEDWMGFEEHCCZKIGFHFEDNHEEENTKIYIFEDDEEFZOGFEEIDDYKIFEDDDDTGDCCQOEE-_xnaROKJZMFDCCHCDYKHFDGECCWGDCBNTIF__ylaROKIcOIFEEKDDTJHFEFEEDXGDCCUNDC__wjZSOKIaKFDCCICCaKGEDGEDCeHEEDPSIG8_zlYQOLLaMGDDDHDDaHDBAAACBBBBBBCCBG6_sZQLFEKIGCCGBABMPFCBBBBBBGCBAAKKDC8_viXMHDCRKFCCCBBBLIGFDDBBBREBBBJLCD8_xjYRMJIeKEDCCCCCZGBBBBABBGBBBBOQDC7_tlbURMEDCBBBBCCCSECBBBBBBCCBBADEBH6_rfUMKJEHECBBBBCCPLQNOKKLIUICCBLSGE-_shTLDCDRPKJIGFDCcJCBBBBCBDBBBAJUFE6_nXQJHGFSJGEDBBABVMOIFDDDCFCBBBJJCE6_ufTMKIMWHEDCCCBCNDBBBCDCBCCCBBJPDDt_gQLJIHFIEDCCCBBBMGDDCDCCCUICBBJOEG5_ukXPNMLXLFGNLKLKZLKIHFEDDYGDCCOTED__0nZSNKIdKGEDCEBCZHFCBAAABOCBABSVFD6_yiYJCBFUHEDDDEDCBBBBABBBBBABBAAAAAAAAAAAAABAAAAAABABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBAAABBAAAAAAAAAABBBBBBBBBBBBABHjIBBBBBBBBBCDHHIJGHJKKKKKMPSTVWWYYaZbcbZYUQQPOPQSPNMMMLKLQbQLJIHIIMXSNMKJJJRbVOKJHHFTeUOLKJIHRoYTPLKIIVmaSNKJHHZjaRNihWOincXSotgadrebYkqigkojdcpwnXkyuidbabSOIIIIGEDCCBCDDEEEFFEDEEFGEEqv2016_______5853y-9rlieeZWqtqrroohcldZPOSSOMyyrrnqvtk8___volZSosooieeaXkedVUVbcU3621sqmab64ukecdZXr0tmkkmliqdWUUTSNMtspomonhf__3shbbXVu2rlpptmeihdXZXXVUvzsxuusmc43rlbXaXVsyurooqlgnnhXSQTURrxyzuxsne8_1______94siehheXhhhaYWVVXz0yvqtqpp___82ldXgrytomtrkcxjeWQQRSSlwoppurhX4_ztjhmolx0wsumhVVsrxz16633--4xszwvr__1roljhfszwvtldXUnfYRRQQPOw53xttqmc-_3sjebZVu0wuursogwogbVRQQSy00tpornk7_0xnjbORj2unonpfctkhbZXXXTyvnqnoqleu72zvusmry33052wli0volnqmll17yxv0uii76wpjilkl15yxurplgyieaYYSQNxzsmhijgf2_8vfaWTUs4unmkkdd0q460teTLHFFHLONNEEIYaVMGDBBCGIIFEDBAAAAAAAAABBAAAAAAAAAAAAAAAAAAAAAABABTHCBBAAABPBAAAJPBBXQCBAAAAARDAAAAHABTIDBADAAAPBAAAJKBBXRCBAAAAAOFDCCCEBDRKDCBBBBBNBAAAJMBAXSCBAAAAAPEAAAAHBBXJCAAAAABRCAAAHJBBYLBAAAAABHDBAAAAAABBBBBBEBBBABBBBAAAACBBBAAAABAAAAAAAAAABABBBBAAAABBAABBBBAAAAABBAAABCEHGFFHIJJLIDBBBBCCCCCCCCBCCCCCBAABBBBBBCDEDDBAAAAAAAAAAAAAABBBBAABBAAAAAAAAAABBCDHIMPQWbebXXOECCCAAAAAAABAAAAAABABBBABBBBBAAAAAAAAAAAAAAAAAAABAAAAAADCBBBAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAABBBBBBBAAABBAABCDMGGIJJIJGEDCBBBAABHCCBBBCBBBCBBCCBCCMMTKGDFGFHLNRQMINMUUTNHGEDELUYaYSQSPWUYYXYXYSOaeddecbYWWaaZYZacWZVSSKDCETXcgebbdddcbYYZWZYcdfhfefVUVhjebRMKMilrnmmmkjolmsttyrllmmmjijnpkpnkkgiffklmjheeiejunsoifeaismjkjfiiw3yqpkggg12urnpooj53xvsrtnn9_yuurrmkz1xuvtqln6y0yrppoi_4zxutsmq66wuwsosr_94403wuv_6wu00vus-3wzr91y5-61635333979855-78___960yzuhbZbXYbcWNZYaWUZbZXWXXYaZXdxt065______-99_420__vhcaYXYmsqppnpjevfWQPORTVopptrz0yv________kqytnjhmii2hVQOOMNO230tnnYYi__tkaYWUTtxmkhgjeeymaSRROOI1tqqjqupl__7thXTRStzronsihemdVRPQPNP40tx5479___wlbURQOsmklkmqlfjdVQPPQQQutororqll7____881wqojdcaZaXtcYTUZaaewvrrovysw___5nYUTdrtqqonoplvfZSSTRVcfpqpouwvw__6vmnrus01zv2tqnnqjoiksvww570zz3zxs__7snjhgg00vtrkcfhveYRPOPNQ121xr1xwt__2pfaYXZrtmnqmwtl2ndTSQNOQwrolgmtrn__0qpmucgmuqusntnlvkijXWWUU8yourvvrm9__4ztrojsyx5962qm2kcYYaYXXy1vuwxupo__4rnlmlo33xwpsrlkygbWVVTRO1smlglmlk___4haXdXy2tnsnojh6sx0zpaUNKKKMPQQPGIKPROIEECEGGGGHGFDDFGHGIHEDDDCCCCCDDDDDEDEFEEEDDRHEEDEqZNHFEEDFtsmljprhj__5sbRNJJosmmjiuidqbRHEEDDFrvnkktsmg__5rbQMJJqymnnkthbpaTIEEDDDxrookqwoj__8tfUQNRu10wulvmhtebWXZbaazxxvqtqmi__-zkZTRLx0qomnwiildaSPeONOalolrturq__6ypigecyvpoojrhdvjeYdiime3rnposnue__7qfXXUUvtpptvvsk5gYUQQMNM4wjnhnnjh__8wfUPLLuxojigshevbUOMMLMK2vkmjqrjj___shXZXXxupnkhXRPQQSOJHECCBBBBBBBBBBBBBAAAAAACCBDDEDDEGLKOLKLJGDFFEFFGGGHILKIHHIFFEEFDEGGSHLHIIGIHaRJHGHSECPCCBBBBBCYJBAABEBBMCBBABAACUNBAAEVNCPCBAAAAACfMCBBBHBBOCBAAAABCURCCCFYLCSECCCDDDEaOEEFEIEDREEEEEEEEUUEEDFZLCLEEEDDDDEaPDDEEIDCDBBBBBBBBBBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAA","e":"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAABCDEEEDCCDDEFGGHGFEDCABBBBCCDDEDDEGGHHHIJKKJIHHGFDBAAABCDEFFGGFEEEDBAAABCDEEFGHIIJJKKLLLJHEAAAAAAAAAABCBAAAAAAAAABDDDDDEDDCBAAAAAABDFGGIIIJIHGGGGGGGGGHIJKLLMNOONMLKJIHHIIJKKLLKKJKKKKJJKKLKJIIIIIIHGGFFEEDDCDCCBAAAAAAAAAAABCCDDDEEEEFGFEFFFGHHHHHGFEDAAAAABCDEGHJOXZcegikmjdcbaZZZZdimoqrsstqmjiggfffilmnoppqqokkjhgfffiloprssssqmjihghhilqrstttttrnmlkkjiikorprssttsolmlkkkkmqtssrsrqojfffedeegmqqrttuvupmnlkjigjoqrsttstokfdbZYYXafkmoqrtusnkihedcadhjjkkkkkgaXXWWWWXahlmnooopmgcccbcdehmoprtvvwuqponljiimqstvvwwwtpmljiihhlprstuwxxvuuwxz01357999987640xutrqporvwz023331ywvsrsuvxz235542zwsppppqttw234443363zyxxwwvux0223467874344544468---99986410zzyyyz35679-9-85310yxwuvz0000000zwvwwxy024799-____8422000002578-____96320wtsrtxyyy03421yxxxwvuuwz01123553zxxxvvvx0467777630ywvutttuwz12356663yvtsqppquy1223322zwsrrqpqqrvwxyyzyywstssstuvxz135789-9743zuqmikmooqtx031zxwtsqpmnqqrtuuttrmljihgggkptxx023430xutqppoqtwwxzzzyvqnmljhggkquw023452xtqmlkkkmqstutrpnlheecddefjnqstvyz1yusrqqpoorwzz0zxxwtnkjjjjjjmswwyz1120wtttrpnmnsvwxz35772yvtpmkhiortvvvtsoihgfhijlosvusttsspkgghfghilquwyz000yvrpnlkjijmpqqprrrojgeccaZZckoqrssrqojhhiiknqvx02455530xwvttuuvx01111000xtqnljfdachkmnruwzzuqolifcZbinruxz01wogaUNIGGKUbfjmoqqohbaYWVVVZhmoqstutphbXTQMKIOXdehjkkjeXTTSRRSUainpswy02ztpnmkjjknrvvvwusqmjhhhhilnquwyzzzzxuolklmmoswz1332210xtqomljihlqsvwyyywrljhhgfffjpsrrsrrsqkggfeeefkqstvxyzzwtuutsssstuvvvvvwwxxxxwxxxzzzzz112100012222222110000011100100zzz0122467887887765555555554333333344322232101320yxwurpmhecZYWUSSRTUVVWYZYfmnqtwy020wvusqpoosvxxz0011zwvuutrqoosvwwxz132ywvwvtsruyzxwwxxwrmmortuvv044543100wrpnmklllqvwz00112zwwvvvvvwx113565541zxvsrsssvz1110012zuttssqomotvwxy1252wtrpolkimrtvxz1330xwvvusqqswxz1368-830xtqonmotuxyyywvqmnnnnoqtx0zyz1111yutspnkiglrtsuvvwxuppqqrstvx01112331ytrsrpnlmqvyyy02330xvvtrponpsvxz1457632000z0z2566654330vutqponmotuwz12341wusqpooptx0122323zvtttttutw012334541xwvuutsty2333321yurqqrrrtw03343221zzwwvvxxwwx012334430wusqqpqrv01222221xtsppnlkkotvxz02330vttsssstx134421zwtqpporsuy0332320zwtopstuuvw044322223zwtsrqolgdZXUTRSTVVWXXXWWVTRQNNLKIHHKIGGHIJKMNPRRQPPNLKHDAAAAAABQXekrvz20tromjihhkooooppppniihggfedfklnpqrstrnljgffghjnqtvvutsrnkjiijklmqrttuvvvtoomlkjjjlprstuvuvtoljhfdcacijlnprstqlkjhgffgjoqstuuttrnkjigffegmooppqqqngdcbaaabgortuvvuvqkigeeddcfmnpqstuurkjhfeeeekrvxz0011wpmkhgeedfnoqrtuwxvonlkiiihntxy01112wqljhedbadlmoqstuvskkigffeejqstuvvvwslkjihgffiprtuvwxxvponnmnootz34578874yvssrrsuw246788874xvuusrppszyzzzz02zuutsrppprvz12679-94200yzywy44666544zsrnmlkkkowz0124553xwwwxxxwz343434452xwvutrrrsy01233320trqpoppou134576661vspomlllotwxyz1331xuvutsqquy23444551wtttuvuuv3554320zxqmmmosuvz379-_--961yvusrstvz1234442zwvusqqqrvz34689-_82zxusrpopxz0234320trqppprsw123444430vutssrstw24799___95320zzyx1454555551xxwvwwvwy3333110zwomlklllmrz0342210wonkklkkknvuwxxxxwuopopqtuwz235544331xxvwxy01231zvrnifaWUTTUVVVWXXWVURPONKKKJJLMMNNOPQRRQPNMJEAAAAAAADGHIKJGEAAAAAAAADILMOQRRSQOMLJHGFFEEDCCBAAAACIMQUYcgjkjiiiihhfedcaYVSPNKIGGEDDDEDFIKLNPQSWYZabccccbaaabbbbabbbbaZYWXUVVVWUTSTVVWXZdghhecaXUSTVYcgjmpponnmmnoqtwy136655433343334444444445666778777887665564214466655565533445555666655455666779----_----98876655554566677778554445433541ywtsqomhffeedddeefhhhgfddioqtx158-842zwutssuy0345577521zyxwtrtxz0013464zxwwvvvxz3322210xvrqqqrsuvw144454330vsssrrssw14677998411zzzzz035767876541yyxwwwwx2334556750zzxvvtrtyz0122230wutrpomlosuvy01453100ywurqrvwxy1467620xusrrsuy0134310wsssstuwx1766667661vttrpnmmrwz0233431xvutuuvvx0122110zvrqqqponosxyy023442zyxwvtttvy013456774210zyyyz22244433yussommlknsuvxz022zutsrqpopu013445540utrppppqty01467774zyywvvwx1678777541xvvwwwxx0444344544212223222567887652xwutrrtvy345666552zyxwwutsvyz1345674zxvtutttw02344321zvvtsssuwx0112121zwttvwzyxx1552zxxxwupopopoonkigfgghhiiijjjjijhfgcaXVTQQSQONPQRSVVYabbaZZYXUTRNLKJIRbglprrstlbUNJFDAALVdfillmmgYQOLIHFDMXchjkmnpiXQKHEDDDNYgiloopoibUTSRRRTahmpqqrrrlcVQNLIHFOXegiklmlgXPMIFCAAKYfknprstphdbbcdfeinrrstuvxvqmljhgfefgghhigfecZaaaacfikmmnoopomlihhhhhiklmnonnnnnoonnmnmkifdeffffgilnnmlkkkihgggghgfeeedcdefhijkllkjjjjklmmllkiheaYWUROMLLNQSWaeghiijjiihffdaZYYYXXVYdfffghkonmkkjhfcZWUVWYbdgjknnnnmlhecZXWVUVYZaZWTSSRRSUYadeghjjkjihgecaYWVUUTTSRRQQOOMKJIGFDCAAAAAAAAAAAAAAAAAAAAAAAAACJPUZejpttttttsrnkiihgfdbciptwx02574zwuuttssuz22344453ywvutrpnqvy0z035862zyzyyxwy1334100zvqopprstuz34433223yuttuvxxw0366654451zxwxwvvuy134569-_-643220zz1478877763zwwvwvvwy2468-_____________________98887877888888898889_________98888777999-____--99887666778889---998888999-9999887778-_______________________________------_________________________________________75321yvvsrqppoopoopqpooomlotux0235763200zyxy0357779-97420yxvttvyzz145565210zxxxy045444421wssstvxz15989997762xxvtrrrrv1457-___-656543447________-5432000026777989-73110xutqsxxz03569842zwusqpswy14799_730zxvttqsxz2246899531zxvvwy13445430xvttuuvwx0456655552wutsrrrqv01333333zwwvwxzz02556787874011zyzyw0444554452ywutqonmntwz158___986543235789-998740zzxvuttuz00134563zyxvutrsvz014567863220000z0333444554zyzzyxyz3799999872zxwvuuvwy244455655222000zyz224677773yxvtqopsuz1456888732zxxvusuyz145678610zxxxxxz33454421zwwvttuvxz322210yvroqtx1346-__853211xsstrqpnljigfgfgijjjlllllljgifdaXVSSWVTSVXYZcccfhggffeecaXUTSRQVfjpvy1475yyvtrqpnswyz022340vtsrponmovvyz13464yyvtrpqptx02467762xusqnmmmpvwz2467850zwtromlpvy0245662wtrponnot0147-____776544338_______-5zwutrqoory14778--830ywxz137_______-50yvtrstvz58________-752yvtvz02268__-5323110027-_______74310zxx0589---__95322122349________9776543269________75443210110ywutsrponnnnmkigfdcbZYYYXWXYbdgilopqrpoomkihfcZXUVZYXadfghgdefecaaZYXclntz48___88520yxvy5-_______60yurpppqz035799-80zwvtssru1578---97zuspnlllnwy2357785xwtrpooory35789996ytqomlklnxy1357886xwtqonmlouy0244564xtrpnmlllkgcXSNGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"};
var AB="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_",DEC={};(function(){for(var i=0;i<64;i++)DEC[AB.charAt(i)]=i/63})();
function trk(str){var a=new Float32Array(str.length);for(var i=0;i<str.length;i++)a[i]=DEC[str.charAt(i)]||0;return a}
var TV=trk(F.v),TP=trk(F.p),TK=trk(F.k),TH=trk(F.h),TE=trk(F.e),PER=60/F.bpm,B0=F.b0,M={lv:.4,k:0,h:0,v:0,p:.5};
var CV=(function(){var a=new Float32Array(TV.length),c=0;for(var i=0;i<TV.length;i++){c+=TV[i];a[i]=c}return a})();
function at(T,t){var x=t*F.fps;if(x<=0)return T[0];var i=x|0;if(i>=T.length-1)return T[T.length-1];return T[i]+(T[i+1]-T[i])*(x-i)}
function bi(t){return Math.floor((t-B0)/PER+1e-6)}      /* 现在是第几拍 */
function bt(n){return B0+n*PER}                          /* 第 n 拍的时间 */
function nb(t){return bt(Math.ceil((t-B0)/PER-1e-6))}    /* t 之后最近的一拍：画面里的"一下一下"都对到拍子上 */
var NB15=nb(15.5),NB20=nb(20.3),NB39=nb(39.1),NB43=nb(43.7),NB89=nb(89.35),NB95=nb(95.35),NB130=nb(130.8);

/* 柔光：预先画好三张小图，之后只 drawImage（手机上比 shadowBlur 快得多） */
var SPR={};
function sprite(c){var cv=document.createElement("canvas");cv.width=cv.height=128;var x=cv.getContext("2d"),gr=x.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,col(c,1));gr.addColorStop(.25,col(c,.55));gr.addColorStop(.6,col(c,.14));gr.addColorStop(1,col(c,0));x.fillStyle=gr;x.fillRect(0,0,128,128);return cv}
function glow(g,x,y,r,c,a){if(a<=.004||r<=0)return;if(!SPR[c])SPR[c]=sprite(c);g.globalAlpha=a>1?1:a;g.drawImage(SPR[c],x-r,y-r,r*2,r*2);g.globalAlpha=1}
var GRAIN=null;
function grain(){var cv=document.createElement("canvas");cv.width=cv.height=160;var x=cv.getContext("2d"),d=x.createImageData(160,160),r=rng(77);
  for(var i=0;i<d.data.length;i+=4){var v=r()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=r()*46|0}x.putImageData(d,0,0);return cv}

/* 一条线画到百分之几：先把曲线采样成点，记下累计长度 */
function mkPath(fn,n){var X=[],Y=[],L=[0];for(var i=0;i<=n;i++){var p=fn(i/n);X.push(p[0]);Y.push(p[1]);if(i)L.push(L[i-1]+Math.hypot(X[i]-X[i-1],Y[i]-Y[i-1]))}return{X:X,Y:Y,L:L,T:L[n],n:n}}
function bez(a,b,c,d){return function(u){var v=1-u;return[v*v*v*a[0]+3*v*v*u*b[0]+3*v*u*u*c[0]+u*u*u*d[0],v*v*v*a[1]+3*v*v*u*b[1]+3*v*u*u*c[1]+u*u*u*d[1]]}}
function strokePath(g,P,p,dx,dy){if(p<=0)return null;var lim=P.T*cl(p),i=1;dx=dx||0;dy=dy||0;g.beginPath();g.moveTo(P.X[0]+dx,P.Y[0]+dy);
  for(;i<=P.n&&P.L[i]<=lim;i++)g.lineTo(P.X[i]+dx,P.Y[i]+dy);
  var hx=P.X[i-1],hy=P.Y[i-1];if(i<=P.n){var k=(lim-P.L[i-1])/((P.L[i]-P.L[i-1])||1);hx+=(P.X[i]-hx)*k;hy+=(P.Y[i]-hy)*k;g.lineTo(hx+dx,hy+dy)}
  g.stroke();return[hx,hy]}

/* —— 预先算好的东西（只依赖固定种子，每次打开都一样） —— */
var CLIMB=mkPath(bez([470,600],[520,830],[640,540],[760,858]),60);
var dance=function(d){return function(u){u*=TAU;return[1180+330*Math.sin(2*u+.3+d*.06)+110*Math.sin(5*u+d*.11),560+215*Math.sin(3*u+d*.05)+60*Math.cos(7*u+1+d*.09)]}};
var DANCE=[mkPath(dance(0),720),mkPath(dance(1),720),mkPath(dance(-1.3),720)];
var D0=dance(0)(0), LINK=mkPath(bez([760,858],[960,858],[1130,780],D0),40);
function nOn(q,t){var b=NB20+((q.o*8)|0)*PER;return t<b?0:1+1.8*Math.exp(-(t-b)*5)}
var NIGHTS=(function(){var r=rng(1000),a=[],ord=[],i;for(i=0;i<1000;i++)ord.push(i);
  for(i=999;i>0;i--){var j=r()*(i+1)|0,q=ord[i];ord[i]=ord[j];ord[j]=q}
  for(i=0;i<1000;i++){var cx=i%40,cy=i/40|0;a.push({x:260+cx/39*1400+(r()-.5)*24,y:170+cy/24*640+(r()-.5)*20,o:ord[i]/1000,p:r()*TAU,s:2.2+r()*2.2})}return a})();
var SPARKS=(function(){var r=rng(15),a=[];for(var i=0;i<70;i++)a.push({b:(r()*7)|0,x:300+r()*1320,h:200+r()*330,s:2+r()*2.5,c:r()<.7?GOLD:BONE,w:r()*TAU});return a})();
var EMBERS=(function(){var r=rng(55),a=[];for(var i=0;i<230;i++)a.push({x:(r()-.5)*560,per:2.2+r()*1.7,ph:r(),h:520+r()*330,w:r()*9,s:12+r()*18,f:r()});return a})();
var RAYS=(function(){var r=rng(50),a=[];for(var i=0;i<54;i++)a.push({a:i/54*TAU+(r()-.5)*.08,l:260+r()*760,c:[BONE,GOLD,VIO][i%3],d:r()*.5});return a})();
var BRUSH=(function(){var r=rng(109),a=[],S=[[250,330,900,210],[1680,300,1020,560],[330,780,1000,640],[1560,820,880,380],[420,520,1500,430],[1250,180,1640,720],[700,880,1300,250]];
  for(var i=0;i<S.length;i++){var s=S[i],mx=(s[0]+s[2])/2+(r()-.5)*260,my=(s[1]+s[3])/2+(r()-.5)*260;
    a.push({P:mkPath(bez([s[0],s[1]],[mx,my],[mx,my],[s[2],s[3]]),40),c:[GOLD,VIO,BONE][i%3]})}return a})();
var WRITE=mkPath(function(u){var th=u*TAU*9,e=Math.sin(Math.min(1,u*8)*PI/2)*Math.sin(Math.min(1,(1-u)*8)*PI/2);return[330+1260*u-62*Math.sin(th)*e,560-(64+34*Math.sin(u*7+1))*Math.cos(th)*e+26*Math.sin(u*5)]},620);
var SPIRAL=mkPath(function(u){var th=u*6*PI,rr=th*18;return[960+Math.cos(th)*rr,520+Math.sin(th)*rr]},300);
var PLANE=mkPath(bez([420,860],[900,880],[1300,300],[1640,180]),80);
var SNOW=(function(){var r=rng(82),a=[];for(var i=0;i<170;i++)a.push({x:r()*2200,y:r()*1200,v:60+r()*90,d:30+r()*40,s:1.5+r()*2.6,a:.25+r()*.55,c:r()<.3?VIO:BONE});return a})();
var CITY=(function(){var r=rng(893),a=[],x=330,i=0;while(x<1570){var w=30+r()*44,m=1-Math.abs((x+w/2-960)/640),h=90+m*250+r()*130,win=[];
    for(var wy=18;wy<h-14;wy+=22)for(var wx=8;wx<w-10;wx+=14)if(r()<.24)win.push([wx,wy,r()*TAU]);
    a.push({x:x,w:w,h:h,st:r(),win:win});x+=w+4+r()*8;i++}
  var o=a.map(function(_,k){return k}).sort(function(p,q){return a[p].st-a[q].st});o.forEach(function(k,n){a[k].st=n});return a})();
var THREADS=(function(){var r=rng(7),a=[];for(var i=0;i<5;i++)a.push({y:180+i*170+r()*60,a:40+r()*70,k:.0016+r()*.0022,v:.12+r()*.2,p:r()*TAU,c:[BONE,GOLD,VIO][i%3]});return a})();
var ACTS=[[380,330,-.05],[830,250,.04],[1310,340,-.03],[610,710,.05],[1260,730,-.04]];

/* 人 = 一根线顶着一点光（和开头那根跳舞的线是同一个）。y 是脚底；ph=0 站着，走路时 ph 跟着时间走 */
function person(g,x,y,s,a,ph){var sw=Math.sin(ph),bob=Math.abs(sw)*4*s,top=y-92*s-bob,gr=g.createLinearGradient(0,top,0,y);
  gr.addColorStop(0,col(BONE,a));gr.addColorStop(1,col(BONE,a*.22));g.strokeStyle=gr;g.lineWidth=2.6*s;g.lineCap="round";
  g.beginPath();g.moveTo(x,top+10*s);g.quadraticCurveTo(x+sw*7*s,(top+y)/2,x,y);g.stroke();
  g.globalCompositeOperation="lighter";glow(g,x,top,30*s*(1+1.1*M.v),GOLD,(.72+.28*M.v)*a);g.globalCompositeOperation="source-over";g.fillStyle=col(BONE,a);g.beginPath();g.arc(x,top,4.2*s,0,TAU);g.fill();
  return[x+2*s,top+46*s]}
/* 一束边缘发虚的光 */
function cone(g,ax,ay,ht,bx,by,hb,c,a){for(var k=0;k<5;k++){var f=1+k*.16,gr=g.createLinearGradient(0,ay,0,by);gr.addColorStop(0,col(c,0));gr.addColorStop(1,col(c,a/5*(1.6-k*.3)));g.fillStyle=gr;
    g.beginPath();g.moveTo(ax-ht*f,ay);g.lineTo(ax+ht*f,ay);g.lineTo(bx+hb*f,by);g.lineTo(bx-hb*f,by);g.closePath();g.fill()}}

/* 贯穿全片的几根慢线：让画面一直在呼吸 */
function sThreads(g,t,lv){g.lineWidth=1;for(var i=0;i<THREADS.length;i++){var q=THREADS[i];g.strokeStyle=col(q.c,.05+.07*lv);g.beginPath();
    for(var x=-20;x<=W+20;x+=40){var y=q.y+Math.sin(x*q.k+t*q.v+q.p)*q.a+Math.sin(x*q.k*2.7-t*q.v*1.3)*q.a*.3;x<0?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}}

/* 0–21 窗：十五岁，从窗口翻出去，跳一支没人教过的舞 */
function sWindow(g,t,lv,o){var a=win(t,.2,21.2,1.6,1.4);if(a<=0)return;var x=300,y=230,w=250,h=520;
  g.globalCompositeOperation="lighter";glow(g,x+w/2,y+h/2,560,GOLD,(.11+.05*lv)*a);g.globalCompositeOperation="source-over";
  var gr=g.createLinearGradient(x,y,x,y+h);gr.addColorStop(0,col(GOLD,.3*a));gr.addColorStop(1,col(GOLD,.09*a));g.fillStyle=gr;g.fillRect(x,y,w,h);
  g.strokeStyle=col(BONE,.6*a);g.lineWidth=2;g.strokeRect(x,y,w,h);g.lineWidth=1.4;g.beginPath();g.moveTo(x+w/2,y);g.lineTo(x+w/2,y+h);g.moveTo(x,y+h*.42);g.lineTo(x+w,y+h*.42);g.stroke();
  /* 窗里的光落在地上 */
  g.fillStyle=col(GOLD,.07*a);g.beginPath();g.moveTo(x,860);g.lineTo(x+w,860);g.lineTo(x+w+330,1000);g.lineTo(x+140,1000);g.closePath();g.fill();
  g.strokeStyle=col(BONE,.16*a);g.lineWidth=1;g.beginPath();g.moveTo(120,860);g.lineTo(1800,860);g.stroke();
  /* 借来的灯 */
  var sp=ss(11,12.6,t)*(1-ss(19.8,21.2,t));
  if(sp>0){cone(g,1560,-40,30,1180,860,400,GOLD,.14*sp);
    g.save();g.translate(1180,862);g.scale(1,.16);g.globalCompositeOperation="lighter";glow(g,0,0,470,GOLD,.5*sp);g.restore()}
  /* 翻出去 → 落地 → 起舞：一根线一直画下去 */
  var fa=a*(1-ss(19.6,21.2,t)),head=null;g.lineCap="round";g.lineJoin="round";
  g.strokeStyle=col(BONE,.9*fa);g.lineWidth=2.4;
  head=strokePath(g,CLIMB,(t-2)/3.4)||head;var h2=strokePath(g,LINK,(t-5.4)/1.1);if(h2)head=h2;
  var dp=(t-6.5)/13.3;
  if(dp>0){g.strokeStyle=col(VIO,.5*fa);g.lineWidth=1.3;strokePath(g,DANCE[1],dp);g.strokeStyle=col(GOLD,.6*fa);strokePath(g,DANCE[2],dp);
    g.strokeStyle=col(BONE,.9*fa);g.lineWidth=2.2+lv*1.2;var h3=strokePath(g,DANCE[0],dp);if(h3)head=h3}
  if(head&&t<20.4){g.globalCompositeOperation="lighter";glow(g,head[0],head[1],46+lv*26,GOLD,.85*fa);g.globalCompositeOperation="source-over";g.fillStyle=col(BONE,fa);g.beginPath();g.arc(head[0],head[1],4,0,TAU);g.fill()}
  /* 台下第一次有人欢呼 */
  if(t>15.4){g.globalCompositeOperation="lighter";for(var i=0;i<SPARKS.length;i++){var q=SPARKS[i],age=(t-NB15-q.b*PER)/2.3;if(age<=0||age>=1)continue;
      var py=1090-q.h*eo(age),px=q.x+Math.sin(age*5+q.w)*18,al=Math.sin(PI*age)*.85*a;glow(g,px,py,q.s*6,q.c,al*.6);g.fillStyle=col(q.c,al);g.fillRect(px-q.s/2,py-q.s/2,q.s,q.s)}
    g.globalCompositeOperation="source-over"}
  /* 片名：只在最开头出现两秒 */
  var ta=win(t,.3,2.5,.7,.7);if(ta>0){g.textAlign="center";g.textBaseline="alphabetic";g.fillStyle=col(BONE,.92*ta);
    if(o.en){g.font='500 76px '+SERIF;g.fillText("Not by the Script",1180,560)}else{g.font='500 120px '+SERIF;g.fillText("不按剧本",1180,566)}
    g.font='22px '+MONO;g.fillStyle=col(GOLD,.8*ta);g.fillText(o.en?"A M B E R":"N O T   B Y   T H E   S C R I P T",1180,628)}}

/* 20–30 一千个夜晚：一千盏灯一盏一盏亮起来，再被点燃成金色。散场后剩下一些，变成回家路上的星 */
function sNights(g,t,lv,k3){var A=k3?k3:(1-ss(38.6,40,t));if(t<20.2&&!k3)return;if(A<=0)return;
  var keep=1-ss(29.2,30.5,t),R=(t-24.5)*250;
  for(var i=0;i<1000;i++){var q=NIGHTS[i],on=k3?1:nOn(q,t);if(on<=0)continue;
    var al=on*(.5+.3*Math.sin(t*2.6+q.p)+.6*M.h*((i*7+((t*12)|0)*13)%5===0?1:0))*A*(k3?1:(keep+(1-keep)*(q.y<560?.3:0)));if(al<=.01)continue;
    var gd=k3?1:cl((R-Math.hypot(q.x-960,q.y-490))/120);
    g.fillStyle=gd>.5?col(GOLD,al):col(i%3?BONE:VIO,al*.95);g.fillRect(q.x-q.s/2,q.y-q.s/2,q.s,q.s);
    if(gd>.5&&((q.o*1000|0)%4===0)){g.globalCompositeOperation="lighter";glow(g,q.x,q.y,13+lv*9,GOLD,al*.45);g.globalCompositeOperation="source-over"}}
  if(!k3){var ca=win(t,20.3,29.6,.4,.6);if(ca>0){g.font='24px '+MONO;g.textAlign="right";g.textBaseline="alphabetic";g.fillStyle=col(BONE,.5*ca);
      g.fillText("NIGHT "+pad(Math.min(1000,Math.max(1,Math.round((Math.floor((t-NB20)/PER+1e-6)+1)*125))),4)+" / 1000",1660,130)}}}

/* 30–39.6 散场以后：路灯一盏盏往后退，一个人拎着高跟鞋走回家 */
function sRoad(g,t,lv){var a=win(t,29.8,39.9,1,1);if(a<=0)return;var hy=760;
  g.strokeStyle=col(BONE,.2*a);g.lineWidth=1;g.beginPath();g.moveTo(0,hy);g.lineTo(W,hy);g.stroke();
  var near=0;
  for(var i=0;i<6;i++){var x=(((i*460-(t-30)*120)%2760)+2760)%2760-400;
    g.strokeStyle=col(BONE,.4*a);g.lineWidth=1.6;g.beginPath();g.moveTo(x,hy);g.lineTo(x,430);g.lineTo(x+46,418);g.stroke();
    g.globalCompositeOperation="lighter";glow(g,x+46,424,170*(1+.25*M.k),GOLD,(.36+.34*M.k)*a);g.save();g.translate(x+46,hy+4);g.scale(1,.14);glow(g,0,0,330,GOLD,.42*a);g.restore();g.globalCompositeOperation="source-over";
    g.fillStyle=col(BONE,.9*a);g.fillRect(x+42,420,8,5);near=Math.max(near,1-Math.min(1,Math.abs(x+46-960)/340))}
  for(var j=0;j<9;j++){var fx=(((j*250-(t-30)*30)%2250)+2250)%2250-160;g.fillStyle=col(GOLD,.35*a);g.fillRect(fx,hy-34,3,3)}
  var ph=(t-B0)/PER*PI,la=a*(.45+.55*near),hand=person(g,960,hy,1.5,la,ph);
  var th=Math.sin(ph)*.5,ex=hand[0]+Math.sin(th)*34,ey=hand[1]+Math.cos(th)*34;
  g.strokeStyle=col(GOLD,la);g.lineWidth=2;g.beginPath();g.moveTo(hand[0],hand[1]);g.lineTo(ex,ey);g.lineTo(ex+15,ey+3);g.moveTo(ex+2,ey);g.lineTo(ex+1,ey+13);g.stroke()}

/* 39–50.4 流程都写好了：一页流程表一行行写满；然后把那一页折起来 */
function sPage(g,t,lv,o){var a=win(t,38.9,50.5,.8,.7);if(a<=0)return;
  var half=1-.5*eo((t-46.6)/1.6),f=eo((t-NB43)/1.5)*330,r=rng(39);
  g.save();g.translate(960,468+ss(47.5,50.4,t)*30);g.rotate(-.035);g.scale(half*.86,.86);
  g.beginPath();g.moveTo(-400,-390);g.lineTo(400-f,-390);g.lineTo(400,-390+f);g.lineTo(400,390);g.lineTo(-400,390);g.closePath();
  g.fillStyle=col(BONE,.045*a);g.fill();g.strokeStyle=col(BONE,.6*a);g.lineWidth=2;g.stroke();
  g.save();g.clip();g.textBaseline="middle";g.textAlign="left";
  g.font='20px '+MONO;g.fillStyle=col(GOLD,.75*a);g.fillText(o.en?"RUNDOWN":"RUNDOWN · 流程",-350,-338);
  for(var i=0;i<12;i++){var y=-282+i*54,p=eo((t-(NB39+i*PER/2))/.35),len=150+r()*370,l2=60+r()*200;if(p<=0)continue;
    g.fillStyle=col(BONE,.5*a*p);g.fillText("19:"+pad(i*5,2),-350,y);
    g.strokeStyle=col(BONE,.5*a);g.lineWidth=1.5;g.beginPath();g.moveTo(-240,y-5);g.lineTo(-240+len*p,y-5);g.stroke();
    g.strokeStyle=col(BONE,.25*a);g.beginPath();g.moveTo(-240,y+9);g.lineTo(-240+l2*p,y+9);g.stroke();
    g.strokeStyle=col(BONE,.4*a*p);g.strokeRect(318,y-9,16,16)}
  g.restore();
  if(f>1){g.beginPath();g.moveTo(400-f,-390);g.lineTo(400,-390+f);g.lineTo(400-f,-390+f);g.closePath();g.fillStyle="rgba(20,18,17,"+a.toFixed(3)+")";g.fill();g.strokeStyle=col(GOLD,.85*a);g.lineWidth=2;g.stroke()}
  g.restore();
  var s=ss(48.6,50.2,t);if(s>0){g.globalCompositeOperation="lighter";glow(g,960,468,60+s*300,GOLD,.75*s*a);g.globalCompositeOperation="source-over"}}

/* 副歌（三次都用这一段，tc 是从副歌第一句开始算的秒数，k=1/2/3 一次比一次满）
   不按剧本 → 先点一把火 → 再学怎么飞 → 想到就去做 → 我的人生自己来写 → 对自己保持好奇 */
function sChorus(g,t,tc,k,lv,beat,o){if(tc<-.2||tc>26.5)return;var i,q,a,c0=t-tc,BR0=nb(c0+10.8)-c0;
  if(k===3)sNights(g,t,lv,.4*win(tc,0,23.5,1.5,2));
  /* 每一拍从中间推出去一圈 */
  a=win(tc,0,23.5,.2,2.5);if(a>0){var n0=bi(t);for(i=0;i<3;i++){var rx=(t-bt(n0-i))/PER/3;if(rx<0||rx>1)continue;g.strokeStyle=col((n0-i)%2?GOLD:VIO,a*(1-rx)*(1-rx)*(.14+.07*k));g.lineWidth=1.5;g.beginPath();g.ellipse(960,520,rx*1150,rx*700,0,0,TAU);g.stroke()}
    g.globalCompositeOperation="lighter";glow(g,960,520,700,GOLD,a*beat*(.05+.03*k));g.globalCompositeOperation="source-over"}
  /* 开场一下亮起来 + 向外的线 */
  if(tc<1.6){var fl=1-cl(tc/1.6);g.globalCompositeOperation="lighter";glow(g,960,520,1000,GOLD,.42*fl*fl);g.globalCompositeOperation="source-over"}
  a=win(tc,0,6.2,.2,1.6);if(a>0){var gp=eo(tc/1.3);g.lineWidth=1;for(i=0;i<RAYS.length;i++){q=RAYS[i];var r0=250+q.d*120,r1=r0+q.l*gp*(.75+.25*beat);
      g.strokeStyle=col(q.c,a*(.2+.22*beat));g.beginPath();g.moveTo(960+Math.cos(q.a)*r0,500+Math.sin(q.a)*r0*.62);g.lineTo(960+Math.cos(q.a)*r1,500+Math.sin(q.a)*r1*.62);g.stroke()}}
  /* 大字 */
  a=win(tc,.05,5.6,.3,.8);if(a>0){g.textAlign="center";g.textBaseline="alphabetic";var S=o.en?["NOT","BY","THE","SCRIPT"]:["不","按","剧","本"],sz=o.en?150:300,gap=o.en?0:330;
    g.font='500 '+sz+'px '+SERIF;var xs=[],tw=0;
    if(o.en){var sp=g.measureText(" ").width;for(i=0;i<4;i++){xs.push(tw);tw+=g.measureText(S[i]).width+sp}tw-=sp}
    for(i=0;i<4;i++){var ca=ss(.08+i*.34,.08+i*.34+.3,tc),sc=1+.22*(1-eo((tc-.08-i*.34)/.5))+.035*beat;if(ca<=0)continue;
      var cx=o.en?(960-tw/2+xs[i]+g.measureText(S[i]).width/2):(960+(i-1.5)*gap);
      g.save();g.translate(cx,o.en?560:600);g.scale(sc,sc);g.fillStyle=col(BONE,.95*a*ca);g.fillText(S[i],0,0);g.restore()}
    var lw=(o.en?tw:1260)*eo((tc-1.4)/1.2);g.strokeStyle=col(GOLD,.9*a);g.lineWidth=2;g.beginPath();g.moveTo(960-lw/2,o.en?610:660);g.lineTo(960+lw/2,o.en?610:660);g.stroke();
    if(!o.en){g.font='24px '+MONO;g.fillStyle=col(GOLD,.85*a*ss(1.6,2.4,tc));g.fillText("N O T   B Y   T H E   S C R I P T",960,712)}}
  /* 火 */
  a=win(tc,5.5,11.8,.5,1.3);if(a>0){g.globalCompositeOperation="lighter";glow(g,960,870,580,GOLD,.3*a*(.7+.3*beat));
    var fly=ss(8.2,9.6,tc),n=Math.min(EMBERS.length,150+k*40);
    for(i=0;i<n;i++){q=EMBERS[i];var age=(((tc-5.6)/q.per+q.ph)%1+1)%1,ex=960+q.x*1.5*(1-age*.3)+Math.sin(age*6+q.w)*40*age+fly*age*age*(380+q.f*300),ey=870-age*q.h*1.15*(1-fly*.25*age);
      var al=a*(1-age)*Math.min(1,age*8)*(.5+.95*beat);glow(g,ex,ey,q.s*(1.5-age*.6),GOLD,al*.8);g.fillStyle=col(BONE,al*.9);g.fillRect(ex-1.5,ey-1.5,3,3)}
    var up=ss(5.6,6.8,tc);g.lineWidth=2;for(i=0;i<9;i++){var bx=960+(i-4)*62,hh=(330+260*lv+((i*37)%5)*28)*up*(1-Math.abs(i-4)*.09);g.strokeStyle=col(GOLD,.5*a);g.beginPath();g.moveTo(bx,870);
      for(var y=0;y<=hh;y+=18){var pr=y/hh;g.lineTo(bx+Math.sin(y*.021+t*5.2+i*1.7)*22*pr+(i-4)*-10*pr*pr,870-y)}g.stroke()}
    g.globalCompositeOperation="source-over"}
  /* 纸飞机：刚才折起来的那一页 */
  a=win(tc,8.2,12,.3,.7);if(a>0){var pp=ss(8.2,11.4,tc);g.strokeStyle=col(BONE,.55*a);g.lineWidth=1.4;g.lineCap="round";var hd=strokePath(g,PLANE,pp);
    if(hd){var j=Math.min(PLANE.n,Math.max(1,Math.round(pp*PLANE.n))),ang=Math.atan2(PLANE.Y[j]-PLANE.Y[j-1],PLANE.X[j]-PLANE.X[j-1]);
      g.save();g.translate(hd[0],hd[1]);g.rotate(ang);g.scale(1.7,1.7);g.beginPath();g.moveTo(34,0);g.lineTo(-26,-17);g.lineTo(-13,0);g.lineTo(-26,17);g.closePath();
      g.fillStyle=col(BONE,.14*a);g.fill();g.strokeStyle=col(BONE,a);g.lineWidth=1.3;g.stroke();g.beginPath();g.moveTo(34,0);g.lineTo(-13,0);g.stroke();g.restore()}}
  /* 想到就去做：几笔很快的线 */
  for(i=0;i<BRUSH.length;i++){var st=BR0+i*PER,ba=ss(st,st+.1,tc)*(1-ss(st+1.6,st+3.4,tc));if(ba<=0)continue;q=BRUSH[i];var bp=eo((tc-st)/.5);g.lineCap="round";
    for(var w=-3;w<=3;w++){g.strokeStyle=col(q.c,ba*(.95-Math.abs(w)*.2));g.lineWidth=1.8;strokePath(g,q.P,bp,w*4,w*2.6)}}
  /* 我的人生 轮到我自己来写 */
  a=win(tc,14.9,20.4,.2,1.3);if(a>0){var wp=cl((tc-14.95)/3.5);g.lineCap="round";g.lineJoin="round";g.strokeStyle=col(GOLD,.45*a);g.lineWidth=1.3;strokePath(g,WRITE,wp,0,8);
    g.strokeStyle=col(BONE,.95*a);g.lineWidth=3;var pen=strokePath(g,WRITE,wp);
    if(pen&&wp<1){g.globalCompositeOperation="lighter";glow(g,pen[0],pen[1],60,GOLD,.9*a);g.globalCompositeOperation="source-over"}}
  /* 对自己保持好奇：一圈一圈往外 */
  a=win(tc,18.7,26,.4,2.4);if(a>0){g.strokeStyle=col(VIO,.75*a);g.lineWidth=2;g.lineCap="round";strokePath(g,SPIRAL,ss(18.7,21.4,tc));
    for(i=0;i<5;i++){var rr=(tc-19.6-i*.75)*135;if(rr<=0)continue;var ra=a*cl(1-rr/820)*.5;g.strokeStyle=col(i%2?GOLD:VIO,ra);g.lineWidth=1.3;g.beginPath();g.arc(960,520,rr,0,TAU);g.stroke()}
    g.fillStyle=col(BONE,a);g.beginPath();g.arc(960,520,5+beat*3,0,TAU);g.fill()}}

/* 79.5–96 异乡的冬天：雪，看不懂的站牌，合上的书，从零搭起来的一座城 */
function sWinter(g,t,lv,o){var a=win(t,79.5,96.3,2.2,1.4),i,q;if(a<=0)return;
  for(i=0;i<SNOW.length;i++){q=SNOW[i];var x=(((q.x-t*q.d)%2200)+2200)%2200-140,y=((q.y+t*q.v)%1200)-60;g.fillStyle=col(q.c,q.a*a*(1+1.4*M.h*((i+((t*10)|0))%7===0?1:0)));g.fillRect(x,y,q.s,q.s)}
  /* 站台 + 站牌：字一直在变，就是读不懂 */
  var s=win(t,82,89.9,.7,.9);if(s>0){g.strokeStyle=col(BONE,.22*s);g.lineWidth=1;g.beginPath();g.moveTo(0,830);g.lineTo(W,830);g.stroke();
    g.strokeStyle=col(GOLD,.4*s);g.lineWidth=3;g.setLineDash([46,30]);g.beginPath();g.moveTo(0,856);g.lineTo(W,856);g.stroke();g.setLineDash([]);
    var s1=1-ss(85,85.9,t),signs=[[330,210,600,140,s1],[1290,270,320,92,.55*s1]];
    for(var n=0;n<2;n++){var S=signs[n],sa=s*S[4];g.save();g.translate(S[0]+S[2]/2,0);g.rotate(Math.sin(t*.8+n)*.006);g.translate(-S[2]/2,0);
      g.strokeStyle=col(BONE,.4*sa);g.lineWidth=1.4;g.beginPath();g.moveTo(60,0);g.lineTo(60,S[1]);g.moveTo(S[2]-60,0);g.lineTo(S[2]-60,S[1]);g.stroke();
      g.fillStyle="rgba(7,7,8,.85)";g.fillRect(0,S[1],S[2],S[3]);g.strokeStyle=col(BONE,.65*sa);g.lineWidth=2;g.strokeRect(0,S[1],S[2],S[3]);
      var cs=S[3]*.34,cnt=n?4:6,u=cs/3;
      for(i=0;i<cnt;i++){var rr=rng(1000+n*97+i*31+Math.floor(t/.7+i*.37)*7);for(var c=0;c<9;c++)if(rr()<.55){g.fillStyle=col(BONE,.85*sa);g.fillRect(34+i*(cs+16)+(c%3)*u,S[1]+S[3]*.2+(c/3|0)*u,u-3,u-3)}}
      g.fillStyle=col(VIO,.8*sa);for(i=0;i<(n?3:5);i++)g.fillRect(34+i*70,S[1]+S[3]*.74,46,4);
      g.strokeStyle=col(GOLD,.9*sa);g.lineWidth=2.4;var ax=S[2]-40,ay=S[1]+S[3]*.5;g.beginPath();g.moveTo(ax-70,ay);g.lineTo(ax,ay);g.moveTo(ax-18,ay-14);g.lineTo(ax,ay);g.lineTo(ax-18,ay+14);g.stroke();g.restore()}
    person(g,1120,830,1.5,.85*s,0)}
  /* 第二课就合上书 */
  var b=win(t,84.9,89.8,.5,.7);if(b>0){var cq=eo((t-85.7)/1.3),cx=Math.cos(cq*PI);g.save();g.translate(960,470+ss(87.6,89.8,t)*60);g.scale(1.25,1.25);
    g.font='20px '+MONO;g.textAlign="center";g.textBaseline="alphabetic";g.fillStyle=col(GOLD,.8*b);g.fillText(o.en?"LESSON 02":"LESSON 02 · 第二课",0,-190);
    g.lineWidth=2;g.lineJoin="round";g.beginPath();g.moveTo(-6,-150);g.lineTo(-300,-124);g.lineTo(-300,166);g.lineTo(-6,140);g.closePath();g.fillStyle="rgba(12,11,11,.92)";g.fill();g.strokeStyle=col(BONE,.7*b);g.stroke();
    g.strokeStyle=col(BONE,.3*b*(1-cq));g.lineWidth=1.4;for(i=0;i<6;i++){g.beginPath();g.moveTo(-262,-84+i*38);g.lineTo(-262+150+((i*53)%90),-88+i*38);g.stroke()}
    g.beginPath();g.moveTo(6,-150);g.lineTo(6+294*cx,-124);g.lineTo(6+294*cx,166);g.lineTo(6,140);g.closePath();g.fillStyle=cx<0?"rgba(24,21,19,.97)":"rgba(12,11,11,.92)";g.fill();
    g.strokeStyle=cx<0?col(GOLD,.9*b):col(BONE,.7*b);g.lineWidth=2;g.stroke();
    if(cx>0){g.strokeStyle=col(BONE,.3*b*cx);g.lineWidth=1.4;for(i=0;i<6;i++){g.beginPath();g.moveTo(6+38*cx,-88+i*38);g.lineTo(6+(38+140+((i*71)%100))*cx,-84+i*38);g.stroke()}}
    g.restore()}
  /* 做出来就是我的：一栋一栋从地面长出来 */
  var c2=win(t,89.2,96.2,.3,1.1);if(c2>0){g.strokeStyle=col(BONE,.3*c2);g.lineWidth=1;g.beginPath();g.moveTo(200,830);g.lineTo(1720,830);g.stroke();
    for(i=0;i<CITY.length;i++){q=CITY[i];var st=NB89+q.st*PER/4,p=eo((t-st)/.5);if(p<=0)continue;var hh=q.h*p;g.fillStyle="rgba(9,9,11,.94)";g.fillRect(q.x,830-hh,q.w,hh);
      g.strokeStyle=col(BONE,.6*c2);g.lineWidth=1.5;g.strokeRect(q.x,830-hh,q.w,hh);
      if(p>.98)for(var m=0;m<q.win.length;m++){var wv=q.win[m],wa=ss(st+.8+m*.05,st+1.2+m*.05,t)*(.55+.3*Math.sin(t*1.7+wv[2])+.5*M.h);g.fillStyle=col(GOLD,.9*c2*wa);g.fillRect(q.x+wv[0],830-q.h+wv[1],6,8)}}
    g.globalCompositeOperation="lighter";g.save();g.translate(960,830);g.scale(1,.3);glow(g,0,0,760,GOLD,.16*c2*ss(90.5,93.5,t));g.restore();g.globalCompositeOperation="source-over"}}

/* 95.3–105.6 想一出是一出：一格一格冒出来；可每一出都是真的我：叠成同一格 */
function motif(g,i,a){g.strokeStyle=col(BONE,.8*a);g.lineWidth=2;g.lineJoin="round";g.beginPath();
  if(i===0){g.rect(-34,-62,68,124);g.moveTo(0,-62);g.lineTo(0,62);g.moveTo(-34,-10);g.lineTo(34,-10)}
  else if(i===1){for(var k=0;k<15;k++)g.rect(-92+(k%5)*44,-40+(k/5|0)*36,7,7)}
  else if(i===2){g.moveTo(74,-30);g.lineTo(-70,-6);g.lineTo(-30,20);g.lineTo(-44,52);g.lineTo(74,-30);g.lineTo(-30,20)}
  else if(i===3){g.moveTo(0,-46);g.lineTo(-84,-36);g.lineTo(-84,48);g.lineTo(0,38);g.lineTo(84,48);g.lineTo(84,-36);g.lineTo(0,-46);g.lineTo(0,38)}
  else{var hs=[40,84,58,104,70,36],x=-96;g.moveTo(-104,56);g.lineTo(104,56);for(var m=0;m<6;m++){g.rect(x,56-hs[m],26,hs[m]);x+=33}}
  g.stroke()}
function sActs(g,t,lv,o){var a=win(t,95.2,105.5,.3,.5);if(a<=0)return;var m=eo((t-99.8)/2.3),big=1+ss(104,105.4,t)*.55;
  if(m>0){g.globalCompositeOperation="lighter";glow(g,960,500,300+m*320,GOLD,.3*m*a*(.7+.3*lv));g.globalCompositeOperation="source-over"}
  g.textAlign="left";g.textBaseline="alphabetic";g.font='20px '+MONO;
  for(var i=0;i<5;i++){var st=NB95+i*PER,p=eo((t-st)/.4);if(p<=0)continue;var q=ACTS[i],x=q[0]+(960-q[0])*m,y=q[1]+(500-q[1])*m,sc=(.8+.2*p)*big*(1+.7*m);
    g.save();g.translate(x,y);g.rotate(q[2]*(1-m));g.scale(sc,sc);
    g.fillStyle=col("9,9,11",.55*(1-m));g.fillRect(-180,-115,360,230);
    g.strokeStyle=m>.5?col(GOLD,.9*a*p):col(BONE,.65*a*p);g.lineWidth=2;g.strokeRect(-180,-115,360,230);
    g.fillStyle=col(GOLD,.85*a*p*(1-m));g.fillText((o.en?"ACT ":"出 ")+pad(i+1,2),-180,-128);
    motif(g,i,a*p*(1-m*.45));g.restore()}}

/* 130.5–151 灯全都暗下来 → 走到台中央 → 听一听自己的声音（这条线是这首歌真实的响度） */
function sBridge(g,t,lv,o){var i,a=win(t,130.3,137.5,.4,1.6);
  if(a>0)for(i=0;i<9;i++){var x=320+i*160,off=1-ss(NB130+i*PER,NB130+i*PER+.12,t);g.globalCompositeOperation="lighter";glow(g,x,150,110,GOLD,.6*a*off);g.globalCompositeOperation="source-over";
      g.fillStyle=col(BONE,a*(.14+.8*off));g.fillRect(x-4,146,8,8);g.strokeStyle=col(BONE,.2*a);g.lineWidth=1;g.beginPath();g.moveTo(x,0);g.lineTo(x,146);g.stroke()}
  var s=ss(135.6,137.4,t)*(1-ss(149.4,150.9,t));if(s<=0)return;
  cone(g,960,-60,30,960,800,250,BONE,.11*s);
  g.save();g.translate(960,802);g.scale(1,.2);g.globalCompositeOperation="lighter";glow(g,0,0,330,BONE,.38*s);glow(g,0,0,200,GOLD,.3*s);g.restore();g.globalCompositeOperation="source-over";
  var wk=ss(135.8,139.8,t),px=540+420*wk;person(g,px,800,1.7,.95*s,wk<1?(t-B0)/PER*PI:0);
  var v=win(t,140.2,150.8,.8,.9);if(v<=0)return;g.lineCap="round";g.lineJoin="round";
  for(var pass=0;pass<2;pass++){g.strokeStyle=pass?col(BONE,.95*v):col(GOLD,.45*v);g.lineWidth=pass?2.4:1.4;g.beginPath();
    for(var xx=500;xx<=1420;xx+=8){var u=(xx-500)/920,tt=t-(1-u)*2.6-(pass?0:.12),e=at(TV,tt)*.9+.1,pz=(at(TP,tt)-.5)*90;
      var yy=440-pz*Math.sin(u*PI)+Math.sin(u*52+t*2.4+(pass?0:1.1))*e*(pass?105:130)*Math.sin(u*PI);xx===500?g.moveTo(xx,yy):g.lineTo(xx,yy)}g.stroke()}}

/* 172.6–193 幕布拉开，这次没有台本。我上场了。 */
function sCurtain(g,t,lv,o){var c=ss(172.6,175.3,t);if(c<=0)return;var op=eo((t-175.6)/5.4),out=1-ss(188.6,192.2,t),i;
  g.fillStyle="rgba(7,7,8,"+c.toFixed(3)+")";g.fillRect(0,0,W,H);
  if(op>0){g.globalCompositeOperation="lighter";glow(g,960,470,820,GOLD,.34*op*out*(.8+.2*lv));g.save();g.translate(960,862);g.scale(1,.18);glow(g,0,0,420,BONE,.45*op*out);g.restore();g.globalCompositeOperation="source-over";
    g.strokeStyle=col(BONE,.25*op*out);g.lineWidth=1;g.beginPath();g.moveTo(0,860);g.lineTo(W,860);g.stroke();
    person(g,960,860,1.8,.95*op*out,0)}
  var wl=960*(1-op*.9),folds=12,ca=c*(1-ss(187.2,190.4,t));
  for(var side=0;side<2;side++)for(i=0;i<folds;i++){var x0=wl*i/folds,x1=wl*(i+1)/folds,sw=Math.sin(t*.9+i*.8)*4*op;if(side){x0=W-x0;x1=W-x1}
      var gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,"rgba(10,10,13,"+ca.toFixed(3)+")");gr.addColorStop(.55,"rgba("+(i%2?"34,35,52":"28,29,44")+","+ca.toFixed(3)+")");gr.addColorStop(1,"rgba(8,8,10,"+ca.toFixed(3)+")");
      g.fillStyle=gr;g.fillRect(Math.min(x0,x1)+sw,0,Math.abs(x1-x0)+1,H);g.strokeStyle=col(VIO,.22*ca);g.lineWidth=1;g.beginPath();g.moveTo(x1+sw,0);g.lineTo(x1+sw,H);g.stroke()}
  g.strokeStyle=col(GOLD,.8*ca*op);g.lineWidth=2;g.beginPath();g.moveTo(wl,0);g.lineTo(wl,H);g.moveTo(W-wl,0);g.lineTo(W-wl,H);g.stroke();
  var ba=win(t,182.5,187.9,.3,1.2);if(ba>0){var S=o.en?["I'm"," on"]:["我","上","场","了"];g.textBaseline="alphabetic";g.font='500 '+(o.en?210:230)+'px '+SERIF;
    if(o.en){g.textAlign="center";g.fillStyle=col(BONE,.96*ba);g.fillText("I'm on",960,520)}
    else{g.textAlign="center";for(i=0;i<4;i++){var k=ss(182.5+i*.3,182.8+i*.3,t);g.fillStyle=col(BONE,.96*ba*k);g.fillText(S[i],960+(i-1.5)*262,520)}}}
}

/* 高频管小东西：空气里的尘，镲一响就闪一下（副歌里更多） */
var DUST=(function(){var r=rng(303),a=[];for(var i=0;i<110;i++)a.push({x:r()*W,y:r()*H,vx:(r()-.5)*14,vy:-4-r()*12,s:1.5+r()*2.5,p:(r()*97)|0,c:r()<.5?GOLD:BONE});return a})();
function sDust(g,t,cw){var h=M.h,f=(t*14)|0,n=50+cw*60;for(var i=0;i<DUST.length&&i<n;i++){var q=DUST[i],tw=(((f+q.p)*7919)%11)<3?1:0,al=.04+h*(.22+.5*cw)*tw;if(al<.05)continue;
    var x=(((q.x+q.vx*t)%W)+W)%W,y=(((q.y+q.vy*t)%H)+H)%H;g.fillStyle=col(q.c,al);g.fillRect(x,y,q.s,q.s);
    if(tw&&h>.5){g.globalCompositeOperation="lighter";glow(g,x,y,9+h*11,q.c,al*.5);g.globalCompositeOperation="source-over"}}}

/* 主角是她的声音：最下面这条线就是人声——高低是她唱的音高，粗细是她唱的响度；她一开口线就往前长，停下来线就断开。右端那点光是"现在" */
function sVoice(g,t,o){var A=win(t,20.2,187.3,.6,1);if(A<=0)return;var yc=o.noLyr?965:1046,amp=o.noLyr?130:40,x0=330,x1=1590,span=3.4,px=0,py=0,pv=0,hy=yc;g.lineCap="round";
  for(var x=x0;x<=x1;x+=9){var u=(x-x0)/(x1-x0),tt=t-(1-u)*span,v=at(TV,tt),y=yc-(at(TP,tt)-.5)*amp;
    if(v>.04&&pv>.04){var al=A*Math.pow(u,1.3)*(.35+.65*v);g.strokeStyle=col(BONE,al);g.lineWidth=1.4+v*3.4;g.beginPath();g.moveTo(px,py);g.lineTo(x,y);g.stroke();
      g.strokeStyle=col(GOLD,al*.5);g.lineWidth=1;g.beginPath();g.moveTo(px,py+11+pv*9);g.lineTo(x,y+11+v*9);g.stroke()}
    px=x;py=y;pv=v;hy=y}
  var hv=M.v;if(hv>.04){g.globalCompositeOperation="lighter";glow(g,x1,hy,24+80*hv,GOLD,A*(.5+.5*hv));g.globalCompositeOperation="source-over";g.fillStyle=col(BONE,A);g.beginPath();g.arc(x1,hy,3+3.5*hv,0,TAU);g.fill()}}

/* 歌词：跟页面规则一致——中文页面中文在上、英文在下；英文页面反过来。没唱出来的开场白用斜体（页面上也是这样区分的） */
function fit(g,txt,font,size,max){g.font=font.replace("%",size);var w=g.measureText(txt).width;if(w>max){size=Math.floor(size*max/w);g.font=font.replace("%",size)}return size}
function sLyrics(g,t,L,o){if(!L||!L.length)return;var i=-1,k;for(k=0;k<L.length;k++){if(L[k][0]<=t+.05)i=k;else break}if(i<0)return;
  var r=L[i],end=Math.min(L[i+1]?L[i+1][0]:1e9,r[0]+7.5),a=ss(r[0]-.05,r[0]+.35,t)*(1-ss(end-.35,end,t));if(a<=0||i===L.length-1)return;
  var main=o.en?r[2]:r[1],sub=o.en?r[1]:r[2],pro=!!r[3];
  g.textAlign="center";g.textBaseline="alphabetic";g.shadowColor="rgba(0,0,0,.9)";g.shadowBlur=18;
  fit(g,main,(pro?"italic ":"")+"500 %px "+SERIF,pro?46:(o.en?50:58),1560);
  if(pro){g.fillStyle=col(BONE,.82*a);g.fillText(main,960,952)}
  else{var tw=g.measureText(main).width,den=at(CV,end)-at(CV,r[0]),f=den>2?cl((at(CV,t+.12)-at(CV,r[0]))/den*1.04):ss(r[0],r[0]+.8,t);
    g.fillStyle=col(BONE,.4*a);g.fillText(main,960,952);g.save();g.beginPath();g.rect(960-tw/2-4,880,(tw+8)*f,100);g.clip();g.fillStyle=col(BONE,.98*a);g.fillText(main,960,952);g.restore()}
  if(sub){fit(g,sub,(pro?"italic ":"")+"400 %px "+SERIF,o.en?28:27,1500);g.fillStyle=col(BONE,.56*a);g.fillText(sub,960,1002)}
  g.shadowBlur=0;g.shadowColor="transparent"}

var CH=[[50,1],[105.3,2],[150.7,3]];
function draw(g,cw,ch,t,o){o=o||{};t=Math.max(0,t||0);
  var lv=at(TE,t),beat=at(TK,t),cz=0;M.lv=lv;M.k=beat;M.h=at(TH,t);M.v=at(TV,t);M.p=at(TP,t);for(var ci=0;ci<3;ci++)cz=Math.max(cz,win(t-CH[ci][0],-.1,23.5,.25,2.5));
  var s=Math.min(cw/W,ch/H);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation="source-over";g.shadowBlur=0;
  g.fillStyle="#070708";g.fillRect(0,0,cw,ch);g.setTransform(s,0,0,s,(cw-W*s)/2,(ch-H*s)/2);
  g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
  var z=1+(.004+.022*cz)*beat;g.save();g.translate(960,540);g.scale(z,z);g.translate(-960,-540);
  sThreads(g,t,lv);sDust(g,t,cz);
  sNights(g,t,lv,0);sWindow(g,t,lv,o);sRoad(g,t,lv);sPage(g,t,lv,o);
  sWinter(g,t,lv,o);sActs(g,t,lv,o);
  for(var i=0;i<3;i++)sChorus(g,t,t-CH[i][0],CH[i][1],lv,beat,o);
  sBridge(g,t,lv,o);sCurtain(g,t,lv,o);g.restore();sVoice(g,t,o);
  /* 暗角 + 颗粒 */
  var vg=g.createRadialGradient(960,520,420,960,540,1180);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.62)");g.fillStyle=vg;g.fillRect(0,0,W,H);
  if(!GRAIN)GRAIN=grain();var fr=o.still?0:Math.floor(t*24),ox=(fr*53)%160,oy=(fr*97)%160;g.globalAlpha=.5;g.globalCompositeOperation="lighter";
  for(var gx=-ox;gx<W;gx+=320)for(var gy=-oy;gy<H;gy+=320)g.drawImage(GRAIN,gx,gy,320,320);g.globalAlpha=1;g.globalCompositeOperation="source-over";
  if(!o.noLyr)sLyrics(g,t,o.lyr,o);
  /* 结尾收黑 + 最底下一根进度线 */
  var out=ss(189.6,192.6,t);if(out>0){g.fillStyle="rgba(7,7,8,"+out.toFixed(3)+")";g.fillRect(0,0,W,H)}
  /* 片尾字幕：和页面上「企划 / 制作…」那几行是同一份名单。字要大，因为画面嵌在页面里时很小 */
  var cr=win(t,187.3,192.95,.9,.4);if(cr>0){var C=o.en?[["CONCEPT / PRODUCTION","Amber"],["LYRICS","Amber \u00d7 AI"],["MUSIC \u00b7 ARRANGEMENT \u00b7 VOCALS","Amber \u00d7 AI"],["MV","Amber \u00d7 AI"]]:[["企划 / 制作","Amber"],["作词","Amber \u00d7 AI"],["作曲 \u00b7 编曲 \u00b7 演唱","Amber \u00d7 AI"],["MV","Amber \u00d7 AI"]];
    g.textBaseline="alphabetic";for(var ri=0;ri<4;ri++){var ra=cr*ss(187.3+ri*.25,187.9+ri*.25,t),ry=300+ri*104;
      g.textAlign="right";g.font=o.en?'26px '+MONO:'400 40px '+SERIF;g.fillStyle=col(GOLD,.92*ra);g.fillText(C[ri][0],1000,ry);
      g.textAlign="left";g.font='500 58px '+SERIF;g.fillStyle=col(BONE,.97*ra);g.fillText(C[ri][1],1060,ry+5)}
    g.font='22px '+MONO;g.textAlign="center";g.fillStyle=col(GOLD,.75*cr);g.fillText("N O T   B Y   T H E   S C R I P T",960,1000)}
  var pr=cl(t/(o.dur||193));g.fillStyle=col(BONE,.14);g.fillRect(0,H-3,W,3);g.fillStyle=col(GOLD,.85);g.fillRect(0,H-3,W*pr,3);
  g.restore()}

(window.RADIO_MV=window.RADIO_MV||{})["11"]={dur:193,w:W,h:H,draw:draw};
})();
