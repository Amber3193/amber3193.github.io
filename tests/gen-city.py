#!/usr/bin/env python3
"""生成 assets/star-city.js：出生地 → 经纬度和时区。
用法：python3 tests/gen-city.py <放参考数据的文件夹>
数据：pyecharts datasets/city_coordinates.json（MIT，中国市县）、kevinroberts/city-timezones data/cityMap.json（MIT，世界城市）。
中国只取带「市 / 县 / 旗 / 州 / 盟」的词条（十进制度）；同一份数据里不带后缀的旧词条是「度.分」写法，「区」有很多重名，都不用。"""
import json, sys, pathlib
R = pathlib.Path(__file__).resolve().parent.parent; S = pathlib.Path(sys.argv[1])
cn = json.load(open(S / "pyecharts/pyecharts/datasets/city_coordinates.json")); w = json.load(open(S / "city-timezones/data/cityMap.json"))
ZH = """Seoul 首尔|Busan 釜山|Incheon 仁川|Daegu 大邱|Daejeon 大田|Gwangju 光州|Suwon 水原|Ulsan 蔚山|Jeju 济州|Songnam 城南|Goyang 高阳|Changwon 昌原|Jeonju 全州|Cheongju 清州|Chuncheon 春川|Gyeongju 庆州|Pohang 浦项|Pyongyang 平壤
Tokyo 东京|Osaka 大阪|Kyoto 京都|Nagoya 名古屋|Yokohama 横滨|Sapporo 札幌|Fukuoka 福冈|Kobe 神户|Hiroshima 广岛|Sendai 仙台|Nara 奈良|Naha 那霸
Hong Kong 香港|Macau 澳门|Taipei 台北|Kaohsiung 高雄|Taichung 台中|Tainan 台南
Singapore 新加坡|Kuala Lumpur 吉隆坡|George Town 槟城|Johor Bahru 新山|Bangkok 曼谷|Chiang Mai 清迈|Hanoi 河内|Ho Chi Minh City 胡志明市|Manila 马尼拉|Jakarta 雅加达|Denpasar 巴厘岛登巴萨|Phnom Penh 金边|Vientiane 万象|Rangoon 仰光|Kathmandu 加德满都|New Delhi 新德里|Mumbai 孟买|Ulaanbaatar 乌兰巴托|Almaty 阿拉木图|Tashkent 塔什干|Dubai 迪拜|Abu Dhabi 阿布扎比|Doha 多哈|Riyadh 利雅得|Tehran 德黑兰|Istanbul 伊斯坦布尔|Ankara 安卡拉|Jerusalem 耶路撒冷|Tel Aviv-Yafo 特拉维夫
London 伦敦|Manchester 曼彻斯特|Birmingham 伯明翰|Edinburgh 爱丁堡|Glasgow 格拉斯哥|Liverpool 利物浦|Leeds 利兹|Bristol 布里斯托|Dublin 都柏林|Paris 巴黎|Lyon 里昂|Marseille 马赛|Nice 尼斯|Berlin 柏林|Munich 慕尼黑|Hamburg 汉堡|Frankfurt 法兰克福|Cologne 科隆|Stuttgart 斯图加特|Vienna 维也纳|Zurich 苏黎世|Zürich 苏黎世|Geneva 日内瓦|Rome 罗马|Milan 米兰|Florence 佛罗伦萨|Venice 威尼斯|Naples 那不勒斯|Madrid 马德里|Barcelona 巴塞罗那|Lisbon 里斯本|Amsterdam 阿姆斯特丹|Brussels 布鲁塞尔|Copenhagen 哥本哈根|København 哥本哈根|Stockholm 斯德哥尔摩|Oslo 奥斯陆|Helsinki 赫尔辛基|Warsaw 华沙|Prague 布拉格|Budapest 布达佩斯|Athens 雅典|Moscow 莫斯科|St. Petersburg 圣彼得堡|Vladivostok 海参崴|Novosibirsk 新西伯利亚|Kiev 基辅|Kyiv 基辅|Minsk 明斯克
New York 纽约|Los Angeles 洛杉矶|San Francisco 旧金山|San Jose 圣何塞|San Diego 圣迭戈|Seattle 西雅图|Chicago 芝加哥|Boston 波士顿|Washington, D.C. 华盛顿|Washington 华盛顿|Philadelphia 费城|Houston 休斯敦|Dallas 达拉斯|Austin 奥斯汀|Atlanta 亚特兰大|Miami 迈阿密|Orlando 奥兰多|Las Vegas 拉斯维加斯|Denver 丹佛|Phoenix 凤凰城|Portland 波特兰|Detroit 底特律|Pittsburgh 匹兹堡|Honolulu 檀香山|Toronto 多伦多|Vancouver 温哥华|Montréal 蒙特利尔|Montreal 蒙特利尔|Ottawa 渥太华|Calgary 卡尔加里|Edmonton 埃德蒙顿|Mexico City 墨西哥城|Havana 哈瓦那|Sao Paulo 圣保罗|São Paulo 圣保罗|Rio de Janeiro 里约热内卢|Buenos Aires 布宜诺斯艾利斯|Santiago 圣地亚哥|Lima 利马|Bogota 波哥大
Sydney 悉尼|Melbourne 墨尔本|Brisbane 布里斯班|Perth 珀斯|Adelaide 阿德莱德|Canberra 堪培拉|Auckland 奥克兰|Wellington 惠灵顿|Christchurch 基督城
Cairo 开罗|Johannesburg 约翰内斯堡|Cape Town 开普敦|Nairobi 内罗毕|Lagos 拉各斯|Casablanca 卡萨布兰卡|Addis Ababa 亚的斯亚贝巴"""
zh = dict(x.rsplit(" ", 1) for x in ZH.replace("\n", "|").split("|"))
MAIN = ["北京市", "上海市", "天津市", "重庆市", "广州市", "深圳市", "成都市", "杭州市", "武汉市", "西安市", "南京市", "苏州市", "长沙市", "郑州市", "青岛市", "沈阳市", "大连市", "厦门市", "昆明市", "哈尔滨市"]
C = {k: v for k, v in cn.items() if k[-1] in "市县旗盟州" and len(k) > 2 and k not in ("台北市", "高雄市", "台中市", "台南市", "新北市", "桃园市", "基隆市", "新竹市", "嘉义市") and 73 < v[0] < 135.2 and 17 < v[1] < 53.7}
keys = [k for k in MAIN if k in C] + sorted((k for k in C if k not in MAIN), key=lambda k: ("市州盟".find(k[-1]) < 0, k))
cs = ";".join(f"{k},{C[k][1]:.2f},{C[k][0]:.2f}" for k in keys)
tz = []; rows = []; seen = set(); used = set()
for x in sorted(w, key=lambda x: -x["pop"]):
    n = x["city_ascii"] if x["city_ascii"].isascii() and len(x["city_ascii"]) >= len(x["city"]) - 2 else x["city"]
    z = zh.get(x["city"]) or zh.get(x["city_ascii"]) or ""
    if z and (z in used): z = ""          # 同名的小城市不抢大城市的中文名
    if x["pop"] < 9e4 and not z: continue
    t = "Asia/Shanghai" if x["iso2"] == "CN" else x["timezone"]
    if not t or not x["iso2"] or "|" in n or ";" in n: continue
    st = (x.get("state_ansi") or x.get("province") or "") if x["iso2"] in ("US", "CA", "AU") else ""
    key = (n, x["iso2"], st)
    if key in seen: continue
    seen.add(key); used.add(z)
    if t not in tz: tz.append(t)
    rows.append(f"{n}|{x['iso2']}|{st}|{x['lat']:.2f}|{x['lng']:.2f}|{tz.index(t)}|{z}")
(R / "assets/star-city.js").write_text("/* 由 tests/gen-city.py 生成，不要手改。数据：pyecharts（MIT）、city-timezones（MIT） */\nwindow.StarCity=" + json.dumps({"cn": cs, "tz": tz, "w": ";".join(rows)}, ensure_ascii=False, separators=(",", ":")) + ";\n", "utf8")
print("中国", len(keys), "世界", len(rows), "时区", len(tz), "没对上的中文名", [k for k, v in zh.items() if v not in used])
# 抽查：地级市和同名旧词条（度.分）换算后应当很近
far = []
for k in keys:
    o = cn.get(k[:-1])
    if k[-1] == "市" and o:
        d = [int(v) + (v - int(v)) / .6 for v in o]; e = max(min(abs(d[i] - C[k][i]), abs(o[i] - C[k][i])) for i in (0, 1))
        if e > .35: far.append((k, C[k], o))
print("两份坐标差 0.35° 以上：", len(far), far[:60])
