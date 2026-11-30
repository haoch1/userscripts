// ==UserScript==
// @name         YouTube Plus
// @namespace    https://github.com/haoch1/userscripts
// @version      2.2.0
// @icon         https://www.youtube.com/s/desktop/af0a3c1e/img/favicon_144x144.png
// @icon64       https://www.youtube.com/s/desktop/af0a3c1e/img/favicon_144x144.png
// @description  支持最高画质、详细统计信息与评论强制简体中文翻译的自动启用设置，保留统计快捷开关及 MB/s 网速换算
// @downloadURL  https://raw.githubusercontent.com/haoch1/userscripts/main/scripts/youtube-plus.user.js
// @updateURL    https://raw.githubusercontent.com/haoch1/userscripts/main/scripts/youtube-plus.user.js
// @match        https://www.youtube.com/*
// @match        https://youtube.com/*
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// @noframes
// @license      MIT
// ==/UserScript==

(() => {
    'use strict';

    const BUTTON_ID = 'youtube-speed-toggle';
    const SPEED_ID = 'youtube-speed-converted';
    const STYLE_ID = 'youtube-plus-style';
    const TARGET_LANG = 'zh-CN';
    const ACTION_TRANSLATE = 22n;
    const PERFORM_ACTION_RE = /\/youtubei\/v1\/comment\/perform_comment_action(?:\?|$)/i;
    const COMMENT_SELECTOR = 'ytd-comment-view-model, ytd-comment-renderer';
    const COMMENT_ROOT_SELECTOR = 'ytd-comments, ytd-engagement-panel-section-list-renderer[target-id*="comments"]';
    const OWN_ATTR = 'data-ytp-plus-own';
    const HIDDEN_ATTR = 'data-ytp-plus-hidden';
    const TRANSLATED_TEXT_CLASS = 'ytp-plus-translated-text';
    const TRANSLATE_TOGGLE_CLASS = 'ytp-plus-translate-toggle';
    const VIEW_ORIGINAL_RE = /^(?:查看原文|檢視原文|View original)/i;
    const NATIVE_TRANSLATE_RE = /^(?:翻[译譯](?:成|为|為)|Translate to\b)/i;
    const BATCH_LIMIT = 3;
    const BATCH_INITIAL_DELAY_MS = 150;
    const BATCH_INTERVAL_MS = 250;
    const FALLBACK_CONCURRENCY = 2;
    const FALLBACK_CHUNK_CHARS = 1800;
    const FALLBACK_TIMEOUT_MS = 12000;
    const FALLBACK_CACHE_LIMIT = 500;
    const FALLBACK_CLIENT_VERSION = '2.20261125.00.00';

    // Strict Traditional-only Han (Big5 Level-1, disjoint from GB2312) + Japanese-only Shinjitai Han.
    const NON_SIMPLIFIED_HAN = new Set(
        '丟並乗亂亙亞仏仮佇佈佔併來侖価侶侷係俠倀倆倉個們倖倫偉側偵偽傑傖傘備傢傭傯傳債傷傾僅僑僕僥僱價儀儂億儈儉儐儔儕儘償優儲儷儸儻儼兇兌兒兗內兩冊冑冪凍凜凱別刪則剎剛剝剰剴創剷劃劇劉劊劍劑勁動務勛勝勞勢勣勳勵勸勻匯匱區協卹卻厭厲參収叢吳吶呂員唸問啞啟喚喪喫喬單喲営嗆嗇嗎嗚嗶嘆嘍嘔嘖嘗嘩嘮嘯嘰噓噥噯噴噸噹嚀嚇嚐嚕嚥嚨嚮嚴嚶囀囁囂囈囉囌囑団囪図國圍園圓圖團圧執堅堊堝堯報場塊塋塒塗塚塢塵塹墊墜墮墳墾壇壊壎壓壘壙壞壟壢壩壯売壺壽変夠夢夾奐奧奨奩奪奮妝姍姦姫娛婁婦媧媼媽嫗嫵嫻嬈嬋嬌嬢嬤嬪嬰嬸孃孫學孿実宮寢實寧審寫寬寵寶専將專尋對導尷屆屍屜屢層屨屬岡峴島峽崑崗崙崢嵐嶄嶇嶔嶸嶺嶼嶽巒巔巖巻帥師帯帰帳帶幀幃幗幟幣幫幹幾庁広庫廁廂廃廄廈廚廝廟廠廢廣廬廳弒弔張強彆彈彌彎彙彥彫彿後徑従從徠復徳徹応恆恥恵悅悩悪悵悶悽惡惱惻愛愜愴愷愾慄態慍慘慚慟慣慫慮慶慼慾憂憊憐憑憚憤憫憮憲憶懇應懍懣懲懶懷懸懺懼懾戀戦戰戲戶戻払抜択拋拝拠拡挙挾捨捫捲掃掄掙掛採掲揀揚換揮揺損搖搗搶摑摟摯摻撃撈撐撓撥撫撲撳撻撾撿擁擄擇擊擋擔據擠擬擰擱擲擴擷擺擻擾攆攏攔攙攜攝攣攤攪攬敗敘敵數斂斃斎斕斬斷時晉晝晩暁暈暉暘暢暦暫曄曆曇曉曖曠曬書會朧朮東枴柵栄桜桿梔條梟棄棗棟棧棲検楊楓楨業極楽榦榮構槍槓様槨槳樁樂樅樑樓標樞樣権樸樹樺橈橋機橢橫檔檜檢檣檮檯檳檸檻櫃櫓櫚櫛櫝櫥櫬櫻欄權欖欽歎歐歓歟歡歩歯歲歴歷歸歿殘殤殮殯殲殺殼毀毆毎氈気氣氫氬氳氷汎汙決沒沖沢況洩洶浄浹涇涼淒淚淨淪淵淺済渋渓渙減渦測渾湊湧湯満準溝溫溼滄滅滌滝滬滯滲滷滾滿漁漢漣漬漲漸漿潑潔潛潤潯潰澀澆澗澠澤澦澱濁濃濕濘濛濟濤濫濰濱濺濾瀆瀉瀋瀏瀕瀘瀝瀟瀨瀰瀲瀾灑灘灣灤災為烏無焼煉煙煥煩煬熒熱熾燈燉燒燙燜營燦燬燭燴燻燼燾爍爐爛爭爺爾牆牘牴牽犖犛犢犧狀狹狽猙猶獄獅獎獣獨獰獲獵獷獸獺獻玀現琺琿瑣瑤瑩瑪璣璦環璽璿瓊瓏瓔瓚甌甕產畝畢畫異畳當疇疊痙痠瘋瘍瘓瘡瘧瘺療癆癒癘癟癡癢癥癩癬癮癱癲発發皚皰皺盃盜盞盡監盤盧盪県眾睏睜睞瞞瞼矇矓矚矯砕硃硯碩確碼磚磧磯礎礙礦礪礫礬祿禍禎禦禪禮禱禿秈稅稈稜稟種稱穀穂穌積穎穠穡穢穩穫窩窪窮窯窺竄竅竇竊競筆筍筧箇箋箏節範築篠篤篩簍簑簞簡簣簫簽簾籃籌籟籠籤籬籮籲粋粵糝糞糧糰糾紀紂約紅紆紇紉紋納紐純紕紗紙級紛紜紡紮細紱紲紳紹紼絀終絃組絆経結絕絛絞絡絢給絨絰統絲絳絵絹綁綏綑經続綜綞綠綢綬維綰綱網綴綵綸綺綻綽綾綿緇緊総緒緘緙線緝緞締緣編緩緬緯緲練緹緻縈縉縊縐縑縛縝縞縣縦縫縮縯縱縲縴縵縷縹總績繃繅繆繊繒織繕繚繞繡繩繪繫繭繳繹繼繽續纏纓纔纖纜缽罈罌罰罵罷羅羈羋羨義羶習翹聖聞聯聰聲聳聴聶職聽聾肅脅脈脣脫脳脹腎腦腫腳腸膚膠膩膽膾膿臉臍臏臓臘臚臟臢臥臨臺與興舉舊舎舗艙艦艱艷芻茲荊莊莖莢莧華菴萇萊萬萵葉葦葷蒞蒼蓀蓆蓋蓮蔔蔣蔥蔭蔵蕩蕪蕭薊薑薔薦薩薬薺藍藝藥藪藹藺蘆蘇蘊蘋蘚蘭蘿處虛虜號虧蛍蛻蜆蝕蝦蝨蝸螞螢螻蟈蟬蟯蟲蟻蠅蠍蠔蠟蠣蠱蠶蠻術衛衝袞裊補裝裡製複褲褸褻襖襠襤襪襬襯襲見規覓視覚覦親覬覲観覺覽觀觴觸訂訃計訊訌討訏訐訓訕訖託記訛訝訟訢訣訥訪設許訳訴訶診註証詁詆詐詔評詖詛詞詠詢詣試詩詫詬詭詮詰話該詳詼誅誇誌認誑誕誘誚語誠誡誣誤誥誦誨說読誰課誶誹誼調諂諄談諉請諍諒論諛諜諦諧諫諭諮諱諳諶諷諸諺諼諾謀謁謂謄謊謎謐謗謙講謝謠謨謫謬謹譁證譎譏識譙譚譜譟譫譯議譲譴護譽讀變讒讓讖讚讜豈豎豐豔豬貍貓貝貞負財貢貧貨販貪貫責貯貲貳貴貶買貸費貼貽貿賀賁賂賃賄賅資賈賊賑賒賓賛賜賞賠賡賢賣賤賦質賬賭賴賺賻購賽贅贈贊贍贏贓贖贗贛趕趙趨跡踐踴蹕蹟蹣蹤蹺躂躉躊躋躍躑躓躡躪軀車軋軌軍軏軒軔軛軟転軸軻軼軽軾較載輊輒輓輔輕輛輜輝輞輟輥輦輩輪輯輳輸輻輾輿轂轄轅轉轍轎轔轟轡辦辭辮辯農辺迴逓逕這連週進遅遊運過達違遙遜遞遠適遲遷選遺遼邁還邇邊邏邐郵郷鄉鄒鄧鄭鄰鄴酈酔醃醜醞醫醬醱醸釀釁釅釈釋釗釘釙針釣釦釧釩釵鈇鈉鈍鈐鈑鈔鈕鈞鈣鈴鈷鈸鈹鈽鈾鈿鉀鉄鉅鉉鉋鉍鉑鉗鉚鉛鉤鉱鉸鉻銀銅銑銓銖銘銜銨銬銭銳銷銻銼鋁鋅鋇鋒鋤鋪鋰鋳鋸鋼錄錐錕錘錙錚錠錡錢錦錨錫錮錯録錳錶鍊鍋鍍鍔鍚鍛鍥鍬鍰鍵鍾鎂鎊鎔鎖鎘鎚鎢鎬鎮鎰鎳鏃鏈鏍鏑鏗鏘鏜鏝鏟鏡鏢鏤鏨鏽鐃鐘鐫鐮鐲鐳鐵鐸鐺鑄鑑鑒鑠鑣鑪鑰鑲鑷鑼鑽鑾鑿長門閂閃閉開閎閏閑閒間閔閘閡関閣閤閥閨閩閭閱閻闆闈闊闋闌闐闔闕闖關闡闢陘陝陣陥陰陳陸険陽隊階隕際隠隨險隱隴隸隻雋雑雖雙雛雜雞離難雲電霊霑霧霽靂靄靈靜靦靨鞏鞦韁韃韆韉韋韌韓韜韻響頁頂頃項順須頊頌預頑頒頓頗領頜頡頤頫頭頰頷頸頹頻頼顆題額顎顏顓顔顕願顛類顥顧顫顯顰顱風颯颱颳颶颺颼飄飛飢飩飪飭飯飲飴飼飽飾餃餅餉養餌餒餓餘餚餛餞餡館餵餾餿饅饉饑饒饗饜饞馬馭馮馱馳馴駁駅駆駐駑駒駕駙駛駝駟駢駭駱駿騁騎騒験騖騙騫騰騵騷騾驀驃驅驍驕驗驚驛驟驢驥驪骯髄髏髒體髖髪髮鬆鬍鬚鬢鬥鬧鬨鬱魎魘魚魯魷鮑鮪鮫鮭鮮鯀鯉鯊鯖鯛鯧鯨鯽鰍鰓鰥鰭鰱鰻鰾鱉鱔鱖鱗鱟鱷鱸鳥鳩鳳鳴鳶鴆鴉鴒鴕鴛鴣鴦鴨鴻鴿鵑鵝鵠鵡鵪鵬鵲鶉鶏鶯鶴鷂鷓鷗鷥鷹鷺鸚鸛鸞鹵鹹鹼鹽麗麥麩麵麺麼黃黌黒黙點黨黴黷鼕鼴齊齋齒齜齟齡齢齣齦齧齪齬齲齷龍龐龔龜'
    );
    // Strict Simplified-only Han (GB2312 Level-1, disjoint from Big5).
    const SIMPLIFIED_ONLY_HAN = new Set(
        '专业丛东丝丢两严丧个临为丽举义乌乐乔习乡书买乱争亏亚产亩亲亿仅从仑仓仪们众会伞伟传伤伦伪侠侣侥侦侧侨侩俩俭债倾偿储兑兰关兴兹养兽内冈册写军农冯冲决况冻净凉减凑凛凤凭凯击凿刘则刚创删别刹刽剂剐剑剥剧劝办务动励劲劳势勋匀区医华协单卖卢卤卧卫却厅历厉压厌厕厢厦厨厩县叁参双发变叙叠叶号叹吓吕吗启吴呐呕员呛呜咏咙响哑哗哟唤啮啸喷嘘嘱嚣团园囱围国图圆场块坚坛坝坞坟坠垄垒垦垫堑堕墙壮声壳壶处备够头夹夺奋奖奥妆妇妈娄娇娱婴婶孙学孪宝实宠审宪宫宽宾寝对寻导寿将尔尘尝尧尽层屉届属屡屿岁岂岗岛岿峡峦崭巩币帅师帐帜带帧帮幂广庆庐库应庙庞废开弃张弥弯弹强归当录彦彻径忆忧态怂总恋恳恶恼悦悬悯惧惨惩惫惭惮惯愤慑懒戏战户执扩扫扬抚抛抠抡抢护报担拟拢拣拥拦拧拨择挚挛挝挞挟挠挡挣挤挥捞损捡换捣掳掷掸掺揽搀搁搂搅携摄摆摇摈摊撑撵擞攒敌敛数斋斩断无旧时旷昼显晋晓晕暂术杀杂权条来杨枢枣枪枫柠栅标栈栋栏树样档桥桨桩梦检椭楼槛横樱橱欢欧歼残殴毁毕毙毡氢汇汉汤汹沟没沤沥沦沧沪泪泻泼泽浅浆浇浊测济浑浓涛涝涟涡涣涤润涧涨涩渊渍渐渔渗温湾湿溃溅滚滞满滤滥滦滨滩潍潜澜濒灭灯灵灾灿炉点炼炽烁烂烃烛烟烦烧烩烫烬热焕爱爷牵牺犊状犹狈狞独狭狮狰狱猎猪猫献獭玛环现珐琐琼瑶电画畅畴疗疟疡疮疯痈痉痪瘪瘫癣皑皱盏盐监盖盗盘睁瞒瞩矫矾矿码砖砚砾础硕硷碍碱礼祷祸禄秃秆积称秽税稳穷窃窍窑窜窝窥竖竞笋笔笺笼筛筹签简箩篓篮类粤粪粮紧纠红纤约级纪纫纬纯纱纲纳纵纶纷纸纹纺纽线练组绅细织终绊绍绎经绑绒结绕绘给绚络绝绞统绢绣绥绦继绩绪续绰绳维绵绷绸综绽绿缀缄缅缆缉缎缓缔缕编缘缚缝缠缨缩缮缴罗罚罢翘耸耻聂聋职联聪肃肠肤肾肿胀胁胆胶脉脏脐脑脓脚脱脸腻腾舆舰舱艰艳艺节芜芦苇苍苏茎荆荚荡荣荤荧荫药莱莲获莹萝萤营萧萨葱蒋蓝蓟蔷蔼蕴虏虑虚虽虾蚀蚁蚂蛊蛮蛰蜕蜗蝇蝉衅衔补衬袄袜袭装裤见观规觅视览觉誉誊计订讣认讥讨让讫训议讯记讲讳讶许讹论讼讽设访诀证评诅识诈诉诊诌词译试诗诚诛话诞诡询诣该详诧诫诬语误诱诲说诵请诸诺读诽课谁调谅谆谈谊谋谍谎谐谓谗谚谜谢谣谤谦谨谩谬谭谰谱谴贝贞负贡财责贤败账货质贩贪贫贬购贮贯贰贱贴贵贷贸费贺贼贾贿赁赂赃资赊赋赌赎赏赐赔赖赘赚赛赞赠赡赢赣赵趋跃践踌踪蹿躯车轧轨轩转轮软轰轴轻载轿较辅辆辈辉辊辐辑输辕辖辗辙辞辩辫边辽达迁过迈运还这进远违连迟迹选逊递逻遗遥邓邮邹邻郑郧郸酝酱酿释鉴针钉钎钒钓钙钝钞钟钠钡钢钥钦钧钨钩钮钱钳钵钻钾铀铁铂铃铅铆铜铝铡铣铬铭铰铱铲银铸铺链销锁锄锅锈锋锌锐锑锗错锚锡锣锤锥锦锨锭键锯锰锹锻镀镁镇镊镍镐镑镜镣镭镰镶长门闪闭问闯闰闲间闷闸闹闺闻闽阀阁阂阅阉阎阐阑阔队阳阴阵阶际陆陇陈陕陨险随隐隶难雏雾静韦韧韩韵页顶顷项顺须顽顾顿颁颂预颅领颇颈颊颐频颓颖颗题颜额颠颤颧风飘飞饥饭饮饯饰饱饲饵饶饺饼饿馁馅馆馈馋馏馒马驭驮驯驰驱驳驴驶驹驻驼驾骂骄骆骇骋验骏骑骗骚骡骤鱼鲁鲍鲜鲤鲸鳃鳖鳞鸟鸡鸣鸥鸦鸭鸯鸳鸵鸽鸿鹃鹅鹊鹏鹤鹰麦黄齐齿龄龋龙龚龟'
    );

    const pageWindow = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    const utf8Encoder = new TextEncoder();
    const utf8Decoder = new TextDecoder();
    const nativeFetch = typeof pageWindow.fetch === 'function'
        ? pageWindow.fetch.bind(pageWindow)
        : window.fetch.bind(window);
    const settings = {
        highestQuality: GM_getValue('highestQuality', true),
        autoStats: GM_getValue('autoStats', true),
        translateComments: GM_getValue('translateComments', true),
    };
    // Icon used by YouTube's "Stats for nerds" context-menu item.
    const ICON_PATH = 'M22 34h4V22h-4v12zm2-30C12.95 4 4 12.95 4 24s8.95 20 20 20 20-8.95 20-20S35.05 4 24 4zm0 36c-8.82 0-16-7.18-16-16S15.18 8 24 8s16 7.18 16 16-7.18 16-16 16zm-2-22h4v-4h-4v4z';
    let button = null;
    let openedStats = null;
    let currentVideo = null;
    const menuIds = {};
    let observedSpeedValue = null;
    const speedObserver = new MutationObserver(updateSpeedDisplay);
    const panelObserver = new MutationObserver(() => {
        if (updateSpeedDisplay()) panelObserver.disconnect();
    });
    const commentRoots = new Set();
    const translationQueue = new Set();
    const translationCache = new Map();
    let commentStates = new WeakMap();
    let translationFrame = 0;
    let translationTimer = 0;
    let translationSessionId = 0;
    let fallbackInFlight = 0;
    let fallbackPausedUntil = 0;
    let fallbackAuthFails = 0;
    let commentsNavigating = false;
    const commentObserver = new MutationObserver(scheduleCommentScan);

    function setSetting(key, enabled) {
        settings[key] = enabled;
        GM_setValue(key, enabled);
        updateMenus();
        if (currentVideo) {
            if (key === 'highestQuality') currentVideo.qualityApplied = false;
            else if (key === 'autoStats') currentVideo.statsApplied = false;
        }
        if (key === 'autoStats' && !enabled && openedStats?.automatic) closeOpenedStats();
        if (key === 'translateComments') resetCommentTranslation(!enabled);
        sync();
    }

    function updateMenus() {
        const options = [
            ['highestQuality', '自动最高画质'],
            ['autoStats', '自动详细统计信息'],
            ['translateComments', '自动翻译评论'],
        ];
        for (const [key, label] of options) {
            const enabled = settings[key];
            menuIds[key] = GM_registerMenuCommand(
                `${enabled ? '✅' : '❌'} ${label}：${enabled ? '开启' : '关闭'}`,
                () => setSetting(key, !settings[key]),
                { id: menuIds[key], autoClose: false }
            );
        }
    }

    function encodeVarint(value) {
        let n = typeof value === 'bigint' ? value : BigInt(value);
        const out = [];
        while (n >= 0x80n) {
            out.push(Number((n & 0x7fn) | 0x80n));
            n >>= 7n;
        }
        out.push(Number(n));
        return Uint8Array.from(out);
    }

    function readVarint(bytes, offset) {
        let value = 0n;
        let shift = 0n;
        let i = offset;
        while (i < bytes.length && shift <= 63n) {
            const byte = bytes[i++];
            value |= BigInt(byte & 0x7f) << shift;
            if ((byte & 0x80) === 0) return { value, next: i };
            shift += 7n;
        }
        return null;
    }

    function concatBytes(parts) {
        let total = 0;
        for (const part of parts) total += part.length;
        const out = new Uint8Array(total);
        let offset = 0;
        for (const part of parts) {
            out.set(part, offset);
            offset += part.length;
        }
        return out;
    }

    function encodeFieldVarint(field, value) {
        return concatBytes([encodeVarint(BigInt(field) << 3n), encodeVarint(value)]);
    }

    function encodeFieldBytes(field, data) {
        const bytes = data instanceof Uint8Array ? data : utf8Encoder.encode(String(data));
        return concatBytes([encodeVarint((BigInt(field) << 3n) | 2n), encodeVarint(bytes.length), bytes]);
    }

    function parseProtoFields(bytes) {
        const fields = [];
        let i = 0;
        while (i < bytes.length) {
            const start = i;
            const key = readVarint(bytes, i);
            if (!key) return null;
            i = key.next;
            const field = Number(key.value >> 3n);
            const wire = Number(key.value & 7n);
            if (field <= 0) return null;

            if (wire === 0) {
                const v = readVarint(bytes, i);
                if (!v) return null;
                i = v.next;
                fields.push({ field, wire, value: v.value, raw: bytes.subarray(start, i) });
            } else if (wire === 1) {
                if (i + 8 > bytes.length) return null;
                i += 8;
                fields.push({ field, wire, raw: bytes.subarray(start, i) });
            } else if (wire === 2) {
                const len = readVarint(bytes, i);
                if (!len) return null;
                const size = Number(len.value);
                if (!Number.isSafeInteger(size) || size < 0 || len.next + size > bytes.length) return null;
                const payload = bytes.subarray(len.next, len.next + size);
                i = len.next + size;
                fields.push({ field, wire, payload, raw: bytes.subarray(start, i) });
            } else if (wire === 5) {
                if (i + 4 > bytes.length) return null;
                i += 4;
                fields.push({ field, wire, raw: bytes.subarray(start, i) });
            } else {
                return null;
            }
        }
        return fields;
    }

    function decodeBase64Url(input) {
        const normalized = (input.includes('%') ? decodeURIComponent(input) : input)
            .replace(/-/g, '+')
            .replace(/_/g, '/')
            .replace(/=+$/, '');
        const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
        const binary = atob(padded);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        return bytes;
    }

    function encodeBase64Url(bytes) {
        let binary = '';
        for (let i = 0; i < bytes.length; i += 0x8000) {
            binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
        }
        return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }

    // Rewrite native CommentTranslationAction (f1=22, f31.f4=targetLang) losslessly to zh-CN.
    function rewriteTranslateAction(action, targetLang = TARGET_LANG) {
        if (typeof action !== 'string' || !action) return { action, changed: false };
        try {
            const topFields = parseProtoFields(decodeBase64Url(action));
            if (!topFields) return { action, changed: false };
            const isTranslate = topFields.some(f => f.field === 1 && f.wire === 0 && f.value === ACTION_TRANSLATE);
            const payloadIndex = topFields.findIndex(f => f.field === 31 && f.wire === 2);
            if (!isTranslate || payloadIndex === -1) return { action, changed: false };

            const innerFields = parseProtoFields(topFields[payloadIndex].payload);
            if (!innerFields) return { action, changed: false };
            const langIndex = innerFields.findIndex(f => f.field === 4 && f.wire === 2);
            if (langIndex !== -1 && utf8Decoder.decode(innerFields[langIndex].payload) === targetLang) {
                return { action, changed: false };
            }

            const newLangField = encodeFieldBytes(4, targetLang);
            const innerParts = innerFields.map((f, index) => (index === langIndex ? newLangField : f.raw));
            if (langIndex === -1) innerParts.push(newLangField);

            const newPayloadField = encodeFieldBytes(31, concatBytes(innerParts));
            const topParts = topFields.map((f, index) => (index === payloadIndex ? newPayloadField : f.raw));
            return { action: encodeBase64Url(concatBytes(topParts)), changed: true };
        } catch (_) {
            return { action, changed: false };
        }
    }

    // Build CommentTranslationAction: f1=22, f31={ f2:commentId, f3:{f1:{f1:text}}, f4:targetLang, f5:0 }.
    function buildTranslateAction(commentId, text, targetLang = TARGET_LANG) {
        const textWrapper = encodeFieldBytes(1, encodeFieldBytes(1, text));
        const payload = concatBytes([
            encodeFieldBytes(2, commentId),
            encodeFieldBytes(3, textWrapper),
            encodeFieldBytes(4, targetLang),
            encodeFieldVarint(5, 0),
        ]);
        return encodeBase64Url(concatBytes([
            encodeFieldVarint(1, ACTION_TRANSLATE),
            encodeFieldBytes(31, payload),
        ]));
    }

    function rewriteActionRequestBody(rawBody) {
        if (typeof rawBody !== 'string' || !rawBody.includes('"actions"')) return null;
        try {
            const payload = JSON.parse(rawBody);
            if (!Array.isArray(payload?.actions) || !payload.actions.length) return null;
            let modified = false;
            payload.actions = payload.actions.map(action => {
                const res = rewriteTranslateAction(action, TARGET_LANG);
                if (res.changed) modified = true;
                return res.action;
            });
            return modified ? JSON.stringify(payload) : null;
        } catch (_) {
            return null;
        }
    }

    function installTranslationHook() {
        if (pageWindow.__ytPlusTranslationHooked) return;
        pageWindow.__ytPlusTranslationHooked = true;

        if (typeof pageWindow.fetch === 'function') {
            pageWindow.fetch = function(input, init) {
                try {
                    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input?.url || '';
                    const method = (init?.method || (typeof input === 'object' && input?.method) || 'GET').toUpperCase();
                    if (settings.translateComments && method === 'POST' && PERFORM_ACTION_RE.test(url)) {
                        if (typeof init?.body === 'string') {
                            const rewritten = rewriteActionRequestBody(init.body);
                            if (rewritten) return nativeFetch(input, { ...init, body: rewritten });
                        } else if (!init?.body && input && typeof input.clone === 'function') {
                            return input.clone().text().then(rawBody => {
                                const rewritten = rewriteActionRequestBody(rawBody);
                                if (!rewritten) return nativeFetch(input, init);
                                const HeadersCtor = pageWindow.Headers || Headers;
                                const headers = new HeadersCtor(input.headers);
                                headers.delete('content-length');
                                const nextRequest = new pageWindow.Request(input, { ...init, headers, body: rewritten });
                                return nativeFetch(nextRequest);
                            }).catch(() => nativeFetch(input, init));
                        }
                    }
                } catch (_) {
                    // Fall back to the unmodified native request.
                }
                return nativeFetch(input, init);
            };
        }

        const xhrProto = pageWindow.XMLHttpRequest?.prototype;
        if (xhrProto && typeof xhrProto.open === 'function' && typeof xhrProto.send === 'function') {
            const xhrUrls = new WeakMap();
            const nativeOpen = xhrProto.open;
            const nativeSend = xhrProto.send;
            xhrProto.open = function(method, url, ...rest) {
                xhrUrls.set(this, {
                    method: String(method || 'GET').toUpperCase(),
                    url: typeof url === 'string' ? url : String(url || ''),
                });
                return nativeOpen.call(this, method, url, ...rest);
            };
            xhrProto.send = function(body) {
                try {
                    const meta = xhrUrls.get(this);
                    if (settings.translateComments && meta?.method === 'POST' &&
                        PERFORM_ACTION_RE.test(meta.url) && typeof body === 'string') {
                        const rewritten = rewriteActionRequestBody(body);
                        if (rewritten) return nativeSend.call(this, rewritten);
                    }
                } catch (_) {
                    // Fall back to the unmodified native send.
                }
                return nativeSend.call(this, body);
            };
        }
    }

    function getCommentContentElement(comment) {
        const candidates = comment.querySelectorAll('#content-text');
        for (const el of candidates) {
            if (el.closest(COMMENT_SELECTOR) === comment) return el;
        }
        return null;
    }

    function extractCommentText(contentEl) {
        if (!contentEl) return '';
        let raw = '';
        const walk = node => {
            if (node.nodeType === Node.TEXT_NODE) {
                raw += node.data;
                return;
            }
            if (node.nodeType !== Node.ELEMENT_NODE || node.hasAttribute(OWN_ATTR)) return;
            if (node.tagName === 'BR') {
                raw += '\n';
                return;
            }
            if (node.tagName === 'IMG') {
                const alt = node.getAttribute('alt') || '';
                if (alt && !/^:[\w-]+:$/.test(alt)) raw += alt;
                return;
            }
            for (const child of node.childNodes) walk(child);
        };
        walk(contentEl);
        return raw
            .replace(/\r\n?/g, '\n')
            .replace(/[^\S\n]+/g, ' ')
            .replace(/ ?\n ?/g, '\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
    }

    function normalizeCompare(text) {
        return String(text || '').replace(/\s+/g, ' ').trim();
    }

    function stripNoiseForDetection(text) {
        return String(text || '')
            .replace(/https?:\/\/\S+|www\.\S+/gi, ' ')
            .replace(/(^|[\s(（【\[])@[^\s@)）】\]]+/g, '$1 ')
            .replace(/\b\d{1,2}:\d{2}(?::\d{2})?\b/g, ' ')
            .trim();
    }

    // Returns 'skip' | 'simplified' | 'traditional' | 'foreign'.
    function classifyCommentText(rawText) {
        const cleaned = stripNoiseForDetection(rawText);
        if (!cleaned) return 'skip';

        let hanCount = 0;
        let nonSimpHanCount = 0;
        let simpOnlyHanCount = 0;
        let kanaCount = 0;
        let hangulCount = 0;
        let nonLatinOtherCount = 0;

        for (const ch of cleaned) {
            const code = ch.codePointAt(0);
            if ((code >= 0x4E00 && code <= 0x9FFF) || (code >= 0x3400 && code <= 0x4DBF) || (code >= 0xF900 && code <= 0xFAFF)) {
                hanCount++;
                if (NON_SIMPLIFIED_HAN.has(ch)) nonSimpHanCount++;
                else if (SIMPLIFIED_ONLY_HAN.has(ch)) simpOnlyHanCount++;
            } else if ((code >= 0x3040 && code <= 0x30FF) || (code >= 0x31F0 && code <= 0x31FF) || (code >= 0xFF66 && code <= 0xFF9F)) {
                kanaCount++;
            } else if ((code >= 0xAC00 && code <= 0xD7AF) || (code >= 0x1100 && code <= 0x11FF) || (code >= 0x3130 && code <= 0x318F)) {
                hangulCount++;
            } else if (/\p{L}/u.test(ch) && !/\p{Script=Latin}/u.test(ch)) {
                nonLatinOtherCount++;
            }
        }

        const latinWords = cleaned.match(/(?:\p{Script=Latin}{2,}|(?<!\p{L})[IaA](?!\p{L}))/gu) || [];
        const latinWordCount = latinWords.length;

        if (hanCount === 0 && kanaCount === 0 && hangulCount === 0 && nonLatinOtherCount === 0 && latinWordCount === 0) {
            return 'skip';
        }
        if (kanaCount >= 2 || (kanaCount === 1 && (hanCount === 0 || (hanCount <= 3 && !cleaned.includes('の'))))) {
            return 'foreign';
        }
        if (hangulCount >= 2 || (hangulCount >= 1 && hangulCount >= hanCount)) {
            return 'foreign';
        }
        if ((nonLatinOtherCount >= 2 && nonLatinOtherCount >= hanCount) || (nonLatinOtherCount >= 1 && hanCount === 0)) {
            return 'foreign';
        }
        if (hanCount === 0) {
            return latinWordCount > 0 ? 'foreign' : 'skip';
        }
        if (latinWordCount > 0 && hanCount < latinWordCount * 1.5) {
            return 'foreign';
        }
        if (nonSimpHanCount > 0 && nonSimpHanCount > simpOnlyHanCount) {
            return 'traditional';
        }
        return 'simplified';
    }

    function findNativeCommentButtons(comment) {
        let translateBtn = null;
        let viewOriginalBtn = null;
        for (const btn of comment.querySelectorAll('button, [role="button"]')) {
            if (btn.hasAttribute(OWN_ATTR) || btn.closest(`[${OWN_ATTR}]`)) continue;
            if (btn.closest(COMMENT_SELECTOR) !== comment || btn.querySelector('button, [role="button"]')) continue;
            const label = (btn.textContent || btn.getAttribute('aria-label') || '').trim();
            if (!label) continue;
            if (VIEW_ORIGINAL_RE.test(label)) {
                viewOriginalBtn = btn;
            } else if (NATIVE_TRANSLATE_RE.test(label)) {
                translateBtn = btn;
            }
        }
        return { translateBtn, viewOriginalBtn };
    }

    function extractCommentId(comment, fallbackText) {
        for (const link of comment.querySelectorAll('a[href]')) {
            if (link.closest(COMMENT_SELECTOR) !== comment) continue;
            const match = /[?&]lc=([^&]+)/.exec(link.getAttribute('href') || '');
            if (match) {
                try { return decodeURIComponent(match[1]); }
                catch (_) { return match[1]; }
            }
        }
        let hash = 2166136261;
        const sample = fallbackText.slice(0, 120);
        for (let i = 0; i < sample.length; i++) {
            hash ^= sample.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }
        return `ytp${(hash >>> 0).toString(36)}`;
    }

    function getClientContext() {
        const cfg = pageWindow.ytcfg;
        const read = key => {
            try { return typeof cfg?.get === 'function' ? cfg.get(key) : cfg?.data_?.[key]; }
            catch (_) { return undefined; }
        };
        const ctxClient = read('INNERTUBE_CONTEXT')?.client || {};
        return {
            hl: ctxClient.hl || read('HL') || document.documentElement.lang || TARGET_LANG,
            gl: ctxClient.gl || read('GL') || 'US',
            clientName: 'WEB',
            clientVersion: ctxClient.clientVersion || read('INNERTUBE_CLIENT_VERSION') || FALLBACK_CLIENT_VERSION,
            visitorData: ctxClient.visitorData || read('VISITOR_DATA') || '',
            apiKey: read('INNERTUBE_API_KEY') || '',
        };
    }

    function splitTranslationChunks(text) {
        if (text.length <= FALLBACK_CHUNK_CHARS) return [text];
        const chunks = [];
        let current = '';
        for (const line of text.split('\n')) {
            const joined = current ? `${current}\n${line}` : line;
            if (joined.length <= FALLBACK_CHUNK_CHARS) {
                current = joined;
                continue;
            }
            if (current) {
                chunks.push(current);
                current = '';
            }
            for (let i = 0; i < line.length; i += FALLBACK_CHUNK_CHARS) {
                chunks.push(line.slice(i, i + FALLBACK_CHUNK_CHARS));
            }
        }
        if (current) chunks.push(current);
        return chunks;
    }

    function pauseFallback(ms) {
        fallbackPausedUntil = Math.max(fallbackPausedUntil, Date.now() + ms);
    }

    function retryDelayFromResponse(response) {
        const retryAfter = Number(response.headers?.get('retry-after'));
        if (Number.isFinite(retryAfter) && retryAfter > 0) {
            return Math.min(Math.max(retryAfter * 1000, 5000), 5 * 60 * 1000);
        }
        return 60 * 1000;
    }

    async function callTranslateChunk(chunk, commentId) {
        if (Date.now() < fallbackPausedUntil) {
            const err = new Error('paused');
            err.defer = true;
            throw err;
        }
        const client = getClientContext();
        const url = client.apiKey
            ? `/youtubei/v1/comment/perform_comment_action?prettyPrint=false&key=${encodeURIComponent(client.apiKey)}`
            : '/youtubei/v1/comment/perform_comment_action?prettyPrint=false';
        const headers = {
            'content-type': 'application/json',
            'x-youtube-client-name': '1',
            'x-youtube-client-version': client.clientVersion,
        };
        if (client.visitorData) headers['x-goog-visitor-id'] = client.visitorData;

        const body = JSON.stringify({
            context: {
                client: {
                    hl: client.hl,
                    gl: client.gl,
                    clientName: client.clientName,
                    clientVersion: client.clientVersion,
                    visitorData: client.visitorData,
                },
                user: { lockedSafetyMode: false },
                request: { useSsl: true, consistencyTokenJars: [] },
            },
            actions: [buildTranslateAction(commentId, chunk, TARGET_LANG)],
        });

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), FALLBACK_TIMEOUT_MS);
        let response;
        try {
            response = await nativeFetch(url, {
                method: 'POST',
                credentials: 'same-origin',
                headers,
                body,
                signal: controller.signal,
            });
        } catch (err) {
            err.retryable = true;
            throw err;
        } finally {
            clearTimeout(timer);
        }

        if (response.status === 429) {
            pauseFallback(retryDelayFromResponse(response));
            const err = new Error('rate-limited');
            err.defer = true;
            throw err;
        }
        if (response.status === 401 || response.status === 403) {
            if (++fallbackAuthFails >= 3) {
                pauseFallback(5 * 60 * 1000);
                fallbackAuthFails = 0;
            }
            throw new Error('auth');
        }
        if (!response.ok) {
            const err = new Error(`http-${response.status}`);
            if (response.status >= 500) err.retryable = true;
            throw err;
        }

        fallbackAuthFails = 0;
        const json = await response.json();
        const mutations = json?.frameworkUpdates?.entityBatchUpdate?.mutations || [];
        let output = '';
        for (const mutation of mutations) {
            const translated = mutation?.payload?.commentEntityPayload?.translatedContent?.content;
            if (typeof translated === 'string') output += (output ? '\n' : '') + translated;
        }
        if (!output.trim()) throw new Error('empty');
        return output;
    }

    async function requestSimplifiedTranslation(text, commentId) {
        if (translationCache.has(text)) return translationCache.get(text);
        const chunks = splitTranslationChunks(text);
        const parts = [];
        for (const chunk of chunks) {
            let result = null;
            let lastErr = null;
            for (let attempt = 0; attempt < 2; attempt++) {
                try {
                    result = await callTranslateChunk(chunk, commentId);
                    lastErr = null;
                    break;
                } catch (err) {
                    lastErr = err;
                    if (!err?.retryable || attempt === 1) break;
                    await new Promise(resolve => setTimeout(resolve, 600));
                }
            }
            if (lastErr) throw lastErr;
            parts.push(result);
        }
        const translated = parts.join('\n').trim();
        if (translationCache.size >= FALLBACK_CACHE_LIMIT) {
            const oldestKey = translationCache.keys().next().value;
            translationCache.delete(oldestKey);
        }
        translationCache.set(text, translated);
        return translated;
    }

    function cleanupFallbackTranslation(scope = document) {
        if (!scope?.querySelectorAll) return;
        for (const el of scope.querySelectorAll(`[${OWN_ATTR}]`)) {
            if (scope === document || el.closest(COMMENT_SELECTOR) === scope) el.remove();
        }
        for (const el of scope.querySelectorAll(`[${HIDDEN_ATTR}]`)) {
            if (scope === document || el.closest(COMMENT_SELECTOR) === scope) el.removeAttribute(HIDDEN_ATTR);
        }
    }

    function applyFallbackTranslation(comment, contentEl, originalText, translatedText) {
        ensureStyles();
        cleanupFallbackTranslation(comment);

        const translatedEl = document.createElement('div');
        translatedEl.className = TRANSLATED_TEXT_CLASS;
        translatedEl.setAttribute(OWN_ATTR, 'true');
        translatedEl.textContent = translatedText;
        try {
            const computed = getComputedStyle(contentEl);
            if (computed.fontSize) translatedEl.style.fontSize = computed.fontSize;
            if (computed.lineHeight) translatedEl.style.lineHeight = computed.lineHeight;
        } catch (_) {
            // Fall back to stylesheet defaults.
        }
        contentEl.after(translatedEl);
        contentEl.setAttribute(HIDDEN_ATTR, 'true');

        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = TRANSLATE_TOGGLE_CLASS;
        toggleBtn.setAttribute(OWN_ATTR, 'true');
        toggleBtn.textContent = '查看原文（由 Google 翻译）';

        let showingTranslated = true;
        toggleBtn.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();
            showingTranslated = !showingTranslated;
            if (showingTranslated) {
                contentEl.setAttribute(HIDDEN_ATTR, 'true');
                translatedEl.hidden = false;
                toggleBtn.textContent = '查看原文（由 Google 翻译）';
            } else {
                contentEl.removeAttribute(HIDDEN_ATTR);
                translatedEl.hidden = true;
                toggleBtn.textContent = '翻译成中文（简体）';
            }
        });

        const expander = contentEl.closest('ytd-expander') || comment.querySelector('#expander');
        const anchor = expander && expander.closest(COMMENT_SELECTOR) === comment ? expander : contentEl;
        anchor.after(toggleBtn);

        commentStates.set(comment, {
            originalText,
            translatedText,
            mode: 'fallback',
            pending: false,
        });
    }

    async function translateCommentFallback(comment, contentEl, originalText, sessionId) {
        fallbackInFlight++;
        try {
            const commentId = extractCommentId(comment, originalText);
            const translated = await requestSimplifiedTranslation(originalText, commentId);
            if (sessionId !== translationSessionId || !settings.translateComments ||
                !comment.isConnected || !contentEl.isConnected) return;
            if (extractCommentText(contentEl) !== originalText) {
                commentStates.delete(comment);
                return;
            }
            const { translateBtn, viewOriginalBtn } = findNativeCommentButtons(comment);
            if (viewOriginalBtn) {
                commentStates.set(comment, { originalText, translatedText: extractCommentText(contentEl), mode: 'native' });
                return;
            }
            if (translateBtn && !translateBtn.matches(':disabled, [aria-disabled="true"]')) {
                commentStates.set(comment, { originalText, mode: 'native' });
                translateBtn.click();
                return;
            }
            if (!translated || normalizeCompare(translated) === normalizeCompare(originalText)) {
                commentStates.set(comment, { originalText, mode: 'skip' });
                return;
            }
            applyFallbackTranslation(comment, contentEl, originalText, translated);
        } catch (err) {
            if (sessionId !== translationSessionId) return;
            if (err?.defer) {
                commentStates.delete(comment);
            } else {
                commentStates.set(comment, { originalText, mode: 'skip' });
            }
        } finally {
            fallbackInFlight = Math.max(0, fallbackInFlight - 1);
            if (translationQueue.size && !translationTimer && settings.translateComments && !commentsNavigating) {
                translationTimer = setTimeout(translateCommentBatch, BATCH_INTERVAL_MS);
            }
        }
    }

    function translateCommentBatch() {
        translationTimer = 0;
        if (!settings.translateComments || commentsNavigating || !videoIdFromUrl()) return;
        let processed = 0;
        const deferred = [];
        for (const comment of translationQueue) {
            translationQueue.delete(comment);
            if (!comment.isConnected || commentStates.has(comment)) continue;
            if (comment.querySelector('#edit-dialog:not([hidden]), [contenteditable="true"]')) continue;
            const contentEl = getCommentContentElement(comment);
            if (!contentEl) continue;

            const currentText = extractCommentText(contentEl);
            if (!currentText) continue;

            const { translateBtn, viewOriginalBtn } = findNativeCommentButtons(comment);
            if (viewOriginalBtn) {
                commentStates.set(comment, { originalText: currentText, translatedText: currentText, mode: 'native' });
                continue;
            }

            const kind = classifyCommentText(currentText);
            if (kind === 'skip' || kind === 'simplified') {
                commentStates.set(comment, { originalText: currentText, mode: 'skip' });
                continue;
            }

            if (translateBtn && !translateBtn.matches(':disabled, [aria-disabled="true"]')) {
                // Record before clicking so later DOM updates and "View original" never enqueue it again.
                commentStates.set(comment, { originalText: currentText, mode: 'native' });
                translateBtn.click();
                if (++processed === BATCH_LIMIT) break;
            } else {
                if (Date.now() < fallbackPausedUntil) continue;
                if (fallbackInFlight >= FALLBACK_CONCURRENCY) {
                    deferred.push(comment);
                    continue;
                }
                commentStates.set(comment, { originalText: currentText, mode: 'fallback', pending: true });
                translateCommentFallback(comment, contentEl, currentText, translationSessionId);
                if (++processed === BATCH_LIMIT) break;
            }
        }
        for (const comment of deferred) translationQueue.add(comment);
        if (translationQueue.size) translationTimer = setTimeout(translateCommentBatch, BATCH_INTERVAL_MS);
    }

    function scheduleCommentScan() {
        if (!settings.translateComments || commentsNavigating || translationFrame) return;
        translationFrame = requestAnimationFrame(() => {
            translationFrame = 0;
            for (const root of commentRoots) {
                for (const comment of root.querySelectorAll(COMMENT_SELECTOR)) {
                    if (comment.querySelector('#edit-dialog:not([hidden]), [contenteditable="true"]')) continue;
                    const contentEl = getCommentContentElement(comment);
                    if (!contentEl) continue;

                    const currentText = extractCommentText(contentEl);
                    const { viewOriginalBtn } = findNativeCommentButtons(comment);
                    const state = commentStates.get(comment);

                    if (viewOriginalBtn) {
                        cleanupFallbackTranslation(comment);
                        commentStates.set(comment, {
                            originalText: state?.originalText || currentText,
                            translatedText: currentText,
                            mode: 'native',
                        });
                        continue;
                    }

                    if (state) {
                        if (state.pending) continue;
                        if (currentText === state.originalText || (state.translatedText && currentText === state.translatedText)) {
                            continue;
                        }
                        // Polymer recycled this comment element for different content.
                        cleanupFallbackTranslation(comment);
                        commentStates.delete(comment);
                    }

                    if (currentText) translationQueue.add(comment);
                }
            }
            if (translationQueue.size && !translationTimer) {
                translationTimer = setTimeout(translateCommentBatch, BATCH_INITIAL_DELAY_MS);
            }
        });
    }

    function resetCommentTranslation(clearHistory = false) {
        translationSessionId++;
        commentObserver.disconnect();
        commentRoots.clear();
        translationQueue.clear();
        if (clearHistory) {
            commentStates = new WeakMap();
            cleanupFallbackTranslation(document);
        }
        cancelAnimationFrame(translationFrame);
        clearTimeout(translationTimer);
        translationFrame = 0;
        translationTimer = 0;
    }

    function syncCommentTranslation() {
        if (!settings.translateComments || commentsNavigating || !videoIdFromUrl()) return;
        for (const root of document.querySelectorAll(COMMENT_ROOT_SELECTOR)) {
            if (commentRoots.has(root)) continue;
            commentRoots.add(root);
            commentObserver.observe(root, {
                childList: true, characterData: true, subtree: true,
                attributes: true, attributeFilter: ['disabled', 'aria-disabled'],
            });
            scheduleCommentScan();
        }
    }

    function videoIdFromUrl() {
        const url = new URL(location.href);
        if (url.pathname === '/watch') return url.searchParams.get('v');

        const match = url.pathname.match(/^\/live\/([^/]+)/);
        return match?.[1] || null;
    }

    function getReadyPlayer(videoId) {
        const player = unsafeWindow.document.getElementById('movie_player');
        if (typeof player?.showVideoInfo !== 'function' ||
            typeof player.hideVideoInfo !== 'function' ||
            typeof player.isVideoInfoVisible !== 'function') return null;

        try {
            if (typeof player.getVideoData === 'function' &&
                player.getVideoData()?.video_id !== videoId) return null;
        } catch (_) {
            return null;
        }
        return player;
    }

    function updateButton(player) {
        const visible = player.isVideoInfoVisible();
        if (!visible) panelObserver.disconnect();
        if (!visible && openedStats?.player === player) openedStats = null;
        const label = `${visible ? '关闭' : '打开'}详细统计信息`;
        button.setAttribute('aria-pressed', String(visible));
        button.setAttribute('aria-label', label);
        button.title = label;
    }

    function toggleStats(event) {
        event.preventDefault();
        event.stopPropagation();

        const videoId = videoIdFromUrl();
        const player = videoId && getReadyPlayer(videoId);
        if (!player) return;

        try {
            if (player.isVideoInfoVisible()) {
                panelObserver.disconnect();
                player.hideVideoInfo();
                openedStats = null;
            } else {
                showStats(player);
            }
            if (currentVideo) currentVideo.statsApplied = true;
            updateButton(player);
        } catch (_) {
            panelObserver.disconnect();
            // The player may be changing videos; the next sync will restore the button.
        }
    }

    function showStats(player, automatic = false) {
        // Observe before opening so asynchronously rendered speed data is converted immediately.
        panelObserver.disconnect();
        panelObserver.observe(player, { childList: true, characterData: true, subtree: true });
        player.showVideoInfo();
        openedStats = { player, automatic };
        if (updateSpeedDisplay()) panelObserver.disconnect();
    }

    function closeOpenedStats() {
        panelObserver.disconnect();
        if (!openedStats) return;
        try {
            const { player } = openedStats;
            if (player.isVideoInfoVisible()) player.hideVideoInfo();
        } catch (_) {
            // The previous player may already have been removed.
        }
        openedStats = null;
    }

    function applyVideoDefaults(player, videoId) {
        if (currentVideo?.player !== player || currentVideo.id !== videoId) {
            currentVideo = { player, id: videoId, statsApplied: false, qualityApplied: false };
        }
        if (settings.autoStats && !currentVideo.statsApplied) {
            if (!player.isVideoInfoVisible()) showStats(player, true);
            currentVideo.statsApplied = true;
        }
        if (!settings.highestQuality || currentVideo.qualityApplied || player.classList.contains('ad-showing')) return;

        const rank = quality => quality === 'highres' ? Infinity :
            Number(quality.match(/^hd(\d+)$/)?.[1]) || ({ large: 480, medium: 360, small: 240, tiny: 144 }[quality] || 0);
        const levels = player.getAvailableQualityLevels?.().filter(quality => rank(quality) > 0);
        if (!levels?.length) return;
        const highest = levels.reduce((best, quality) => rank(quality) > rank(best) ? quality : best);
        if (typeof player.setPlaybackQualityRange === 'function') player.setPlaybackQualityRange(highest, highest);
        else if (typeof player.setPlaybackQuality === 'function') player.setPlaybackQuality(highest);
        else return;
        currentVideo.qualityApplied = true;
    }

    function observeSpeedValue(value) {
        if (value === observedSpeedValue) return;
        speedObserver.disconnect();
        observedSpeedValue = value;
        if (value) speedObserver.observe(value, { characterData: true, childList: true, subtree: true });
    }

    function updateSpeedDisplay() {
        const panel = document.querySelector('.html5-video-info-panel-content, .ytp-sfn-content');
        if (!panel) {
            observeSpeedValue(null);
            return;
        }

        const row = Array.from(panel.children).find(child =>
            /^(?:Connection Speed|连接速度)$/i.test(child.firstElementChild?.textContent?.trim() || '')
        );
        const valueCell = row?.children[1];
        if (!valueCell) {
            observeSpeedValue(null);
            return;
        }

        // Avoid a duplicate value when another converter is installed.
        if (row.querySelector('#yt-speed-converter-mbps-display')) {
            valueCell.querySelector(`#${SPEED_ID}`)?.remove();
            observeSpeedValue(null);
            return true;
        }

        const nativeSpeedValue = Array.from(valueCell.children).find(child =>
            child.id !== SPEED_ID && /Kbps\b/i.test(child.textContent)
        );
        observeSpeedValue(nativeSpeedValue || null);

        const match = (nativeSpeedValue || valueCell).textContent.match(/([\d,]+(?:\.\d+)?)\s*Kbps\b/i);
        if (!match) return;
        const kbps = Number(match[1].replaceAll(',', ''));
        if (!Number.isFinite(kbps)) return;

        let converted = valueCell.querySelector(`#${SPEED_ID}`);
        if (!converted) {
            converted = document.createElement('span');
            converted.id = SPEED_ID;
            converted.style.cssText = 'margin-left:6px;color:#63c9ff;font-weight:600;white-space:nowrap;';
            valueCell.appendChild(converted);
        }
        const display = `(${(kbps / 8192).toFixed(2)} MB/s)`;
        if (converted.textContent !== display) converted.textContent = display;
        return true;
    }

    function ensureStyles() {
        if (document.getElementById(STYLE_ID)) return;
        const container = document.head || document.documentElement;
        if (!container) return;
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = `
            #${BUTTON_ID} {
                position: absolute;
                top: 32px;
                right: 32px;
                z-index: 1000;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                box-sizing: border-box;
                width: 30px;
                height: 30px;
                padding: 0;
                border: 0;
                border-radius: 5px;
                background: rgba(0, 0, 0, .62);
                color: #fff;
                cursor: pointer;
                opacity: .9;
                outline: none;
                pointer-events: auto;
                transition: background-color .15s ease, opacity .15s ease;
            }
            #${BUTTON_ID}[aria-pressed="true"] {
                background: rgba(70, 70, 70, .88);
                opacity: 1;
            }
            #${BUTTON_ID}:hover,
            #${BUTTON_ID}:focus-visible {
                background: rgba(90, 90, 90, .94);
                opacity: 1;
            }
            #${BUTTON_ID} svg {
                display: block;
                width: 20px;
                height: 20px;
                fill: currentColor;
            }
            #movie_player.ytp-autohide #${BUTTON_ID} {
                opacity: 0 !important;
                pointer-events: none !important;
            }
            [${HIDDEN_ATTR}="true"] {
                display: none !important;
            }
            .${TRANSLATED_TEXT_CLASS} {
                color: var(--yt-spec-text-primary, inherit);
                font-size: 1.4rem;
                line-height: 2rem;
                font-weight: 400;
                white-space: pre-wrap;
                overflow-wrap: break-word;
                word-break: break-word;
            }
            .${TRANSLATED_TEXT_CLASS}[hidden] {
                display: none !important;
            }
            .${TRANSLATE_TOGGLE_CLASS} {
                display: inline-block;
                margin-top: 6px;
                padding: 0;
                border: 0;
                background: transparent;
                color: var(--yt-spec-text-secondary, #606060);
                font-family: Roboto, Arial, sans-serif;
                font-size: 1.2rem;
                line-height: 1.8rem;
                font-weight: 500;
                cursor: pointer;
            }
            .${TRANSLATE_TOGGLE_CLASS}:hover,
            .${TRANSLATE_TOGGLE_CLASS}:focus-visible {
                color: var(--yt-spec-text-primary, #0f0f0f);
                text-decoration: underline;
                outline: none;
            }
        `;
        container.appendChild(style);
    }

    function ensureButton(player) {
        ensureStyles();
        if (!button) {
            button = document.createElement('button');
            button.id = BUTTON_ID;
            button.type = 'button';
            const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            svg.setAttribute('viewBox', '0 0 48 48');
            svg.setAttribute('aria-hidden', 'true');
            svg.setAttribute('focusable', 'false');
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', ICON_PATH);
            svg.appendChild(path);
            button.appendChild(svg);
            button.addEventListener('click', toggleStats);
            for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'dblclick', 'keydown']) {
                button.addEventListener(type, event => event.stopPropagation());
            }
        }
        if (button.parentElement !== player) player.appendChild(button);
    }

    function sync() {
        updateSpeedDisplay();
        syncCommentTranslation();
        const videoId = videoIdFromUrl();
        const player = videoId && getReadyPlayer(videoId);
        if (!player) {
            button?.remove();
            return;
        }

        ensureButton(player);
        try {
            applyVideoDefaults(player, videoId);
            updateButton(player);
        } catch (_) {
            // Retry when YouTube finishes initializing or replacing the player.
        }
    }

    installTranslationHook();
    document.addEventListener('yt-navigate-start', () => {
        closeOpenedStats();
        commentsNavigating = true;
        resetCommentTranslation(true);
        currentVideo = null;
    });
    document.addEventListener('yt-navigate-finish', () => {
        commentsNavigating = false;
        sync();
    });
    document.addEventListener('loadedmetadata', sync, true);
    document.addEventListener('DOMContentLoaded', sync, { once: true });
    window.addEventListener('pagehide', closeOpenedStats);
    updateMenus();
    setInterval(sync, 750);
    sync();
})();
