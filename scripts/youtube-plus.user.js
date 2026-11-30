// ==UserScript==
// @name         YouTube Plus
// @namespace    https://github.com/haoch1/userscripts
// @version      2.3.0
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
    const TRANSLATE_ATTR = 'data-ytp-translate';
    const OWN_ATTR = 'data-ytp-plus-own';
    const HIDDEN_ATTR = 'data-ytp-plus-hidden';
    const TRANSLATED_CLASS = 'ytp-plus-translated-text';
    const TOGGLE_CLASS = 'ytp-plus-translate-toggle';
    const COMMENT_SELECTOR = 'ytd-comment-view-model, ytd-comment-renderer';
    const COMMENT_ROOT_SELECTOR = 'ytd-comments, ytd-engagement-panel-section-list-renderer[target-id*="comments"]';
    const TRANSLATE_ENDPOINT = '/youtubei/v1/comment/perform_comment_action?prettyPrint=false';
    const TARGET_LANG = 'zh-CN';
    const FALLBACK_CLIENT_VERSION = '2.20261125.00.00';
    const QUALITY_RANK = { large: 480, medium: 360, small: 240, tiny: 144 };
    const ICON_PATH = 'M22 34h4V22h-4v12zm2-30C12.95 4 4 12.95 4 24s8.95 20 20 20 20-8.95 20-20S35.05 4 24 4zm0 36c-8.82 0-16-7.18-16-16S15.18 8 24 8s16 7.18 16 16-7.18 16-16 16zm-2-22h4v-4h-4v4z';
    const URL_RE = /https?:\/\/\S+|www\.\S+/gi;
    const MENTION_RE = /(^|[\s(（【\[])@[^\s@)）】\]]+/g;
    const TIME_RE = /\b\d{1,2}:\d{2}(?::\d{2})?\b/g;
    const LATIN_WORD_RE = /(?:\p{Script=Latin}{2,}|(?<!\p{L})[IaA](?!\p{L}))/gu;
    const NON_LATIN_LETTER_RE = /\p{L}/u;
    const LATIN_LETTER_RE = /\p{Script=Latin}/u;

    // High-frequency Traditional-only + Japanese Shinjitai Han (disjoint from GB2312) and Simplified-only Han (disjoint from Big5).
    const NON_SIMPLIFIED_HAN = new Set(
        '並亞仏仮佢來価係俠倆個們倫偽債傾僅億儉償儲兌內兩冊凍凱別刪則剛創劉劑勁動勞勢勳勵勸匯區協卻厭厲問啟單営嗎団図國報壓売変夢學実實寫將專尋對導層屬島峽嶺嶽師帶幣幫幹幾広庫廁廂廈廚廠廢廣廬廳張強彈彌彎彙後徑從復徹悅惡惱愛態慘慣慮慶憂憑憤憲憶懇應懲懶懷懸懼戀戦戰戲戶払拋挙掃揀揚換揮損搖搶撫撿擁擇擊擋擔據擠擬擱擲擴擺攏攔攝攤攬敵數斂斷時晝暈暢暫曉書會東栄桜條棟検楊業極楽榮構様樂樓標樣権樹橋機橫檔檢櫻欄權歐歓歡歩歯歲歴歷歸殘殺殼毀毎気氣氫氷決沒沖沢況涼淚淨淪淺済減測渾湊湧湯満準溝溫滄滅滯滾滿漁漢漲漸潔潛潤潰澤濁濃濕濟濤濫濱濾瀉灘灣災為無焼煉煙煩熱燈燒營燦燭爐爛爭爺牆牽犧狀狹獄獣獨獲獵獸獻現瑣瑤瑩環產畝畢畫異當疊瘋瘡療癒癱発發盜盡監盤県眾睜瞞矚矯砕確碼磚礎礙礦祿禍禮禱稅種稱積穢穩窩窮窯窺竄竊競筆箋節範篩簡簽籃籌籠粵糧糾紀約紅紋納紐純紗紙級紛紡細紳紹終組経結絕絞絡給絨統絲絵絹綁經続綜綠綢維綱網綴綻綽綿緊総緒線緣編緩練縛縣縦縫縮縱總績繊織繞繡繩繪繳繹繼續纏纖罰罷羅義習聖聞聯聰聲聳聴職聽肅脅脈脫脳脹腎腦腫腳腸膚膠膩膽臉臓臟臨臺與興舉舊舎舗艙艦艱艷莖華萊萬葉蓋蓮蔣蔥蔭蔵蕩蕭薩薬藍藝藥蘆蘇蘊蘭處虛虜號虧蝦螢蟲蟻蠻衛補裝裡製複褲襪襯襲見規覓視覚親観覺覽觀觸訂訃計訊討託記訛訝訟訣訪設許訳訴診詐評詛詞詢試詩詫話該詳誇誌認誕誘語誠誣誤誦說読誰課誼調談請諒論諧諸諺諾謀謂謊謎謙講謝謠謹證識譜譯議譲護譽讀變讒讓讚豎豐豬貓貝貞負財貢貧貨販貪貫責貴貶買貸費貼貿賀資賊賓賛賜賞賠賢賣質賬賭賴賺購賽贈贊贏趕趙趨跡踐蹤躍車軌軍軒軟転軸軽較載輔輕輛輩輪輯輸轉辦辭辯農辺這連週進遅遊運過達違遙遞遠適遲遷選遺還邊郵郷鄉鄭鄰醫醬釀釋針釣鉄鉱銭錄錢錯録鍋鍵鍾鎖鐵鑄鑑鑿長門閃閉開間関閣閱闊關陣陰陳陸険陽隊階際隠隨險隱隻雑雖雙雜雞離難雲電霊霧靈靜響頁頂頃項順須預頑頓頗領頭頻頼顆題額顏顔顕願類顧顯風飛飯飲飽飾餅養餓餘館馬駅駆駐駕駛騎騒験騙驅驗驚髄體髪髮鬆鬧鬱魚鮮鳥鳳鳴鴨鶏鷹麥麵麺麼黃黒黙點黨齊齒齡齢龍龜'
    );
    const SIMPLIFIED_ONLY_HAN = new Set(
        '专业东丝两个临为举义乐习乡书买争亏亚产亩亲亿仅从们众会伦伪侠俩俭债倾偿储兑兰关兴养兽内册写军农冲决况冻净凉减凑凤凭凯击凿刘则刚创删别剂劝办动励劲劳势勋区医华协单卖卫却厅历厉压厌厕厢厦厨县双发变叠叶号吗启响国墙声壳处头学实宪宾对寻导将尽层属岁岛峡币师带帮广庆庐库应废开张弥弯弹强归当录彻径忆忧态总恋恳恶恼悦悬惧惨惩惯愤懒戏战户扩扫扬抚抛抢护报担拟拢拣拥拦择挡挤挥损捡换掷揽搁摄摆摇摊敌敛数断无旧时昼显晓晕暂杀杂权条来杨标栋栏树样档桥梦检楼横樱欢欧残毁毕氢汇汉汤沟没沦沧泪泻泽浅浊测济浑浓涛润涨渐渔温湾湿溃滚滞满滤滥滨滩潜灭灯灵灾灿炉点炼烂烛烟烦烧热爱爷牵牺状独狭狱猎猪猫献环现琐瑶电画畅疗疮疯瘫监盖盗盘睁瞒瞩矫矿码砖础碍礼祷祸禄积称秽税稳穷窃窑窜窝窥竖竞笔笺笼筛筹签简篮类粤粮紧纠红纤约级纪纯纱纲纳纵纷纸纹纺纽线练组绅细织终绍绎经绑绒结绕绘给络绝绞统绢绣继绩绪续绰绳维绵绸综绽绿缀缓编缘缚缝缠缩缴罗罚罢耸职联聪肃肠肤肾肿胀胁胆胶脉脏脑脚脱脸腻舰舱艰艳艺节芦苏茎荡荣荫药莱莲获莹萤营萧萨葱蒋蓝蕴虏虑虚虽虾蚁蛮补衬袜袭装裤见观规觅视览觉誉计订讣认讨让议讯记讲讶许讹论讼设访诀证评诅识诈诉诊词译试诗诚话诞询该详诧诬语误诱说诵请诸诺读课谁调谅谈谊谋谎谐谓谚谜谢谣谦谨谱贝负贡财责贤账货质贩贪贫购贯贴贵贷贸费贺贼资赌赏赐赔赖赚赛赞赠赢赵趋跃践踪车轨轩转轮软轴轻载较辅辆辈辑输辞辩边达迁过运还这进远违连迟迹选递遗遥邮邻郑酱酿释鉴针钓钟钱铁铸锁锅错键长门闪闭问间闹闻阁阅阔队阳阴阵阶际陆陈险随隐难雾静页顶项顺须顽顾顿预领颇频颗题颜额风飞饭饮饰饱饼饿馆马驱驶驻驾验骑骗鱼鲜鸟鸡鸣鸭鹰麦黄齐齿龄龙龟'
    );

    const pageWindow = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    const utf8Encoder = new TextEncoder();
    const settings = {
        highestQuality: GM_getValue('highestQuality', true),
        autoStats: GM_getValue('autoStats', true),
        translateComments: GM_getValue('translateComments', true),
    };
    const menuIds = {};
    const commentRoots = new Set();
    const dirtyComments = new Set();
    const translationQueue = new Set();
    const translationCache = new Map();
    const speedObserver = new MutationObserver(() => updateSpeedDisplay(true));
    const panelObserver = new MutationObserver(() => { if (updateSpeedDisplay(true)) panelObserver.disconnect(); });
    const commentObserver = new MutationObserver(collectComments);
    const commentVisibilityObserver = typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(onCommentsIntersect, { rootMargin: '400px 0px' })
        : null;

    let button = null, openedStats = null, currentVideo = null, observedSpeedValue = null;
    let lastHref = '', cachedVideoId = null, lastButtonVisible = null;
    let commentStates = new WeakMap(), observedComments = new WeakSet(), visibleComments = new WeakSet();
    let translationFrame = 0, translationTimer = 0, translationSessionId = 0;
    let inFlight = 0, pausedUntil = 0, authFails = 0, useFallbackClient = false, commentsNavigating = false;

    const rankQuality = q => q === 'highres' ? Infinity : Number(q.match(/^hd(\d+)$/)?.[1]) || QUALITY_RANK[q] || 0;
    const utf8Bytes = s => Array.from(utf8Encoder.encode(String(s)));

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
        for (const [key, label] of [['highestQuality', '自动最高画质'], ['autoStats', '自动详细统计信息'], ['translateComments', '自动翻译评论']]) {
            const on = settings[key];
            menuIds[key] = GM_registerMenuCommand(`${on ? '✅' : '❌'} ${label}：${on ? '开启' : '关闭'}`, () => setSetting(key, !settings[key]), { id: menuIds[key], autoClose: false });
        }
    }

    function encodeVarint(n) {
        const out = [];
        for (n >>>= 0; n >= 0x80; n >>>= 7) out.push((n & 0x7f) | 0x80);
        out.push(n);
        return out;
    }

    // Encode CommentTranslationAction protobuf: f1=22, f31={ f2:commentId, f3:{f1:{f1:text}}, f4:'zh-CN', f5:0 }.
    function buildTranslateAction(commentId, text) {
        const vField = (f, v) => encodeVarint(f * 8).concat(encodeVarint(v));
        const bField = (f, b) => encodeVarint(f * 8 + 2).concat(encodeVarint(b.length), b);
        const payload = bField(2, utf8Bytes(commentId)).concat(
            bField(3, bField(1, bField(1, utf8Bytes(text)))),
            bField(4, utf8Bytes(TARGET_LANG)),
            vField(5, 0)
        );
        const bytes = vField(1, 22).concat(bField(31, payload));
        let bin = '';
        for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.slice(i, i + 0x8000));
        return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }

    function getCommentContent(comment) {
        for (const el of comment.querySelectorAll('#content-text')) {
            if (el.closest(COMMENT_SELECTOR) === comment) return el;
        }
        return null;
    }

    function extractCommentText(contentEl) {
        if (!contentEl) return '';
        let raw = '';
        const walk = node => {
            if (node.nodeType === Node.TEXT_NODE) raw += node.data;
            else if (node.nodeType === Node.ELEMENT_NODE && !node.hasAttribute(OWN_ATTR)) {
                if (node.tagName === 'BR') raw += '\n';
                else if (node.tagName === 'IMG') {
                    const alt = node.getAttribute('alt') || '';
                    if (alt && !/^:[\w-]+:$/.test(alt)) raw += alt;
                } else for (const child of node.childNodes) walk(child);
            }
        };
        walk(contentEl);
        return raw.replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    }

    // Returns true only for non-Simplified comments (foreign languages or Traditional Chinese).
    function needsSimplifiedTranslation(rawText) {
        const cleaned = String(rawText || '').replace(URL_RE, ' ').replace(MENTION_RE, '$1 ').replace(TIME_RE, ' ').trim();
        if (!cleaned) return false;

        let han = 0, nonSimp = 0, simpOnly = 0, kana = 0, hangul = 0, otherNonLatin = 0;
        for (const ch of cleaned) {
            const code = ch.codePointAt(0);
            if ((code >= 0x4E00 && code <= 0x9FFF) || (code >= 0x3400 && code <= 0x4DBF) || (code >= 0xF900 && code <= 0xFAFF)) {
                han++;
                if (NON_SIMPLIFIED_HAN.has(ch)) nonSimp++;
                else if (SIMPLIFIED_ONLY_HAN.has(ch)) simpOnly++;
            } else if ((code >= 0x3040 && code <= 0x30FF) || (code >= 0x31F0 && code <= 0x31FF) || (code >= 0xFF66 && code <= 0xFF9F)) kana++;
            else if ((code >= 0xAC00 && code <= 0xD7AF) || (code >= 0x1100 && code <= 0x11FF) || (code >= 0x3130 && code <= 0x318F)) hangul++;
            else if (code >= 0x80 && NON_LATIN_LETTER_RE.test(ch) && !LATIN_LETTER_RE.test(ch)) otherNonLatin++;
        }

        const latinWords = (cleaned.match(LATIN_WORD_RE) || []).length;
        if (!han && !kana && !hangul && !otherNonLatin && !latinWords) return false;
        if (kana >= 2 || (kana === 1 && (!han || (han <= 3 && !cleaned.includes('の'))))) return true;
        if (hangul >= 2 || (hangul >= 1 && hangul >= han)) return true;
        if ((otherNonLatin >= 2 && otherNonLatin >= han) || (otherNonLatin >= 1 && !han)) return true;
        if (!han) return latinWords > 0;
        if (latinWords > 0 && han < latinWords * 1.5) return true;
        return nonSimp > 0 && nonSimp > simpOnly;
    }

    function extractCommentId(comment, fallbackText) {
        for (const link of comment.querySelectorAll('a[href]')) {
            if (link.closest(COMMENT_SELECTOR) !== comment) continue;
            const match = /[?&]lc=([^&]+)/.exec(link.getAttribute('href') || '');
            if (match) {
                try { return decodeURIComponent(match[1]); } catch (_) { return match[1]; }
            }
        }
        let hash = 2166136261;
        for (let i = 0; i < Math.min(fallbackText.length, 120); i++) hash = Math.imul(hash ^ fallbackText.charCodeAt(i), 16777619);
        return `ytp${(hash >>> 0).toString(36)}`;
    }

    function getClientContext() {
        const cfg = pageWindow.ytcfg;
        const read = k => { try { return typeof cfg?.get === 'function' ? cfg.get(k) : cfg?.data_?.[k]; } catch (_) { return undefined; } };
        const client = read('INNERTUBE_CONTEXT')?.client || {};
        return {
            hl: TARGET_LANG,
            gl: client.gl || read('GL') || 'US',
            clientName: 'WEB',
            clientVersion: useFallbackClient ? FALLBACK_CLIENT_VERSION : (client.clientVersion || read('INNERTUBE_CLIENT_VERSION') || FALLBACK_CLIENT_VERSION),
            visitorData: useFallbackClient ? '' : (client.visitorData || read('VISITOR_DATA') || ''),
        };
    }

    function splitChunks(text, limit = 1800) {
        if (text.length <= limit) return [text];
        const chunks = [];
        let cur = '';
        for (const line of text.split('\n')) {
            const next = cur ? `${cur}\n${line}` : line;
            if (next.length <= limit) cur = next;
            else {
                if (cur) chunks.push(cur);
                cur = '';
                for (let i = 0; i < line.length; i += limit) chunks.push(line.slice(i, i + limit));
            }
        }
        if (cur) chunks.push(cur);
        return chunks;
    }

    async function callTranslateChunk(chunk, commentId) {
        if (Date.now() < pausedUntil) throw Object.assign(new Error('paused'), { defer: true });
        const client = getClientContext();
        const headers = { 'content-type': 'application/json', 'x-youtube-client-name': '1', 'x-youtube-client-version': client.clientVersion };
        if (client.visitorData) headers['x-goog-visitor-id'] = client.visitorData;

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 12000);
        let res;
        try {
            res = await fetch(TRANSLATE_ENDPOINT, {
                method: 'POST', credentials: 'same-origin', headers, signal: controller.signal,
                body: JSON.stringify({
                    context: { client, user: { lockedSafetyMode: false }, request: { useSsl: true, consistencyTokenJars: [] } },
                    actions: [buildTranslateAction(commentId, chunk)],
                }),
            });
        } catch (err) {
            throw Object.assign(err, { retryable: true });
        } finally {
            clearTimeout(timer);
        }

        if (res.status === 429) {
            const sec = Number(res.headers?.get('retry-after'));
            pausedUntil = Math.max(pausedUntil, Date.now() + (Number.isFinite(sec) && sec > 0 ? Math.min(Math.max(sec * 1000, 5000), 300000) : 60000));
            throw Object.assign(new Error('rate'), { defer: true });
        }
        if (res.status === 401 || res.status === 403) {
            if (++authFails >= 3) { pausedUntil = Math.max(pausedUntil, Date.now() + 300000); authFails = 0; }
            throw new Error('auth');
        }
        if (res.status === 400 || res.status === 404) throw Object.assign(new Error('endpoint'), { clientError: true });
        if (!res.ok) throw Object.assign(new Error(`http-${res.status}`), { retryable: res.status >= 500 });

        authFails = 0;
        const json = await res.json();
        const text = (json?.frameworkUpdates?.entityBatchUpdate?.mutations || [])
            .map(m => m?.payload?.commentEntityPayload?.translatedContent?.content)
            .filter(v => typeof v === 'string').join('\n').trim();
        if (!text) throw new Error('empty');
        return text;
    }

    async function requestSimplifiedTranslation(text, commentId) {
        if (translationCache.has(text)) return translationCache.get(text);
        const parts = [];
        for (const chunk of splitChunks(text)) {
            let translated = null, lastErr = null;
            for (let attempt = 0; attempt < 2; attempt++) {
                try { translated = await callTranslateChunk(chunk, commentId); lastErr = null; break; }
                catch (err) {
                    lastErr = err;
                    if (err?.clientError && !useFallbackClient && attempt === 0) { useFallbackClient = true; continue; }
                    if (!err?.retryable || attempt === 1) break;
                    await new Promise(resolve => setTimeout(resolve, 600));
                }
            }
            if (lastErr) throw lastErr;
            parts.push(translated);
        }
        const output = parts.join('\n').trim();
        if (translationCache.size >= 500) translationCache.delete(translationCache.keys().next().value);
        translationCache.set(text, output);
        return output;
    }

    function cleanupTranslations(scope = document) {
        if (!scope?.querySelectorAll) return;
        for (const el of scope.querySelectorAll(`[${OWN_ATTR}]`)) if (scope === document || el.closest(COMMENT_SELECTOR) === scope) el.remove();
        for (const el of scope.querySelectorAll(`[${HIDDEN_ATTR}]`)) if (scope === document || el.closest(COMMENT_SELECTOR) === scope) el.removeAttribute(HIDDEN_ATTR);
    }

    function renderTranslation(comment, contentEl, originalText, translatedText) {
        ensureStyles();
        cleanupTranslations(comment);

        const translatedEl = document.createElement('div');
        translatedEl.className = TRANSLATED_CLASS;
        translatedEl.setAttribute(OWN_ATTR, 'true');
        translatedEl.textContent = translatedText;
        try {
            const style = getComputedStyle(contentEl);
            if (style.fontSize) translatedEl.style.fontSize = style.fontSize;
            if (style.lineHeight) translatedEl.style.lineHeight = style.lineHeight;
        } catch (_) {}
        contentEl.after(translatedEl);
        contentEl.setAttribute(HIDDEN_ATTR, 'true');

        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = TOGGLE_CLASS;
        toggleBtn.setAttribute(OWN_ATTR, 'true');
        toggleBtn.textContent = '查看原文（由 Google 翻译）';

        let showingTranslated = true;
        toggleBtn.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();
            showingTranslated = !showingTranslated;
            if (showingTranslated) contentEl.setAttribute(HIDDEN_ATTR, 'true');
            else contentEl.removeAttribute(HIDDEN_ATTR);
            translatedEl.hidden = !showingTranslated;
            toggleBtn.textContent = showingTranslated ? '查看原文（由 Google 翻译）' : '翻译成中文（简体）';
        });

        const expander = contentEl.closest('ytd-expander') || comment.querySelector('#expander');
        (expander && expander.closest(COMMENT_SELECTOR) === comment ? expander : contentEl).after(toggleBtn);
        commentStates.set(comment, { originalText, pending: false });
    }

    async function translateComment(comment, contentEl, originalText, sessionId) {
        inFlight++;
        try {
            const translated = await requestSimplifiedTranslation(originalText, extractCommentId(comment, originalText));
            if (sessionId !== translationSessionId || !settings.translateComments || !comment.isConnected || !contentEl.isConnected) return;
            if (extractCommentText(contentEl) !== originalText) { commentStates.delete(comment); return; }
            const same = translated.replace(/\s+/g, ' ').trim() === originalText.replace(/\s+/g, ' ').trim();
            if (!translated || same) { commentStates.set(comment, { originalText, pending: false }); return; }
            renderTranslation(comment, contentEl, originalText, translated);
        } catch (err) {
            if (sessionId !== translationSessionId) return;
            if (err?.defer) commentStates.delete(comment);
            else commentStates.set(comment, { originalText, pending: false });
        } finally {
            inFlight = Math.max(0, inFlight - 1);
            if (translationQueue.size && !translationTimer && settings.translateComments && !commentsNavigating) {
                translationTimer = setTimeout(translateCommentBatch, 200);
            }
        }
    }

    function translateCommentBatch() {
        translationTimer = 0;
        if (!settings.translateComments || commentsNavigating || !videoIdFromUrl()) return;
        let dispatched = 0;
        const deferred = [];
        for (const comment of translationQueue) {
            translationQueue.delete(comment);
            if (!comment.isConnected || commentStates.has(comment)) continue;
            if (comment.querySelector('#edit-dialog:not([hidden]), [contenteditable="true"]')) continue;
            const contentEl = getCommentContent(comment);
            const text = extractCommentText(contentEl);
            if (!contentEl || !text) continue;
            if (!needsSimplifiedTranslation(text)) { commentStates.set(comment, { originalText: text, pending: false }); continue; }
            if (Date.now() < pausedUntil) continue;
            if (inFlight >= 3) { deferred.push(comment); continue; }
            commentStates.set(comment, { originalText: text, pending: true });
            translateComment(comment, contentEl, text, translationSessionId);
            if (++dispatched === 3) break;
        }
        for (const comment of deferred) translationQueue.add(comment);
        if (translationQueue.size) translationTimer = setTimeout(translateCommentBatch, 200);
    }

    function enqueueScopeComments(scope) {
        if (!scope) return;
        if (scope.matches?.(COMMENT_SELECTOR)) dirtyComments.add(scope);
        if (scope.querySelectorAll) for (const c of scope.querySelectorAll(COMMENT_SELECTOR)) dirtyComments.add(c);
    }

    function collectComments(records) {
        if (!settings.translateComments || commentsNavigating) return;
        for (const record of records) {
            const targetEl = record.target.nodeType === Node.ELEMENT_NODE ? record.target : record.target.parentElement;
            if (!targetEl || targetEl.closest?.(`[${OWN_ATTR}]`)) continue;
            if (record.type === 'characterData') {
                const host = targetEl.closest?.(COMMENT_SELECTOR);
                if (host) dirtyComments.add(host);
                continue;
            }
            for (const node of record.addedNodes) {
                if (node.nodeType === Node.TEXT_NODE) {
                    const host = node.parentElement?.closest?.(COMMENT_SELECTOR);
                    if (host && !node.parentElement.closest?.(`[${OWN_ATTR}]`)) dirtyComments.add(host);
                } else if (node.nodeType === Node.ELEMENT_NODE && !node.hasAttribute(OWN_ATTR) && !node.closest?.(`[${OWN_ATTR}]`)) {
                    const host = node.closest?.(COMMENT_SELECTOR);
                    if (host) dirtyComments.add(host);
                    else enqueueScopeComments(node);
                }
            }
        }
        if (dirtyComments.size) scheduleCommentScan(true);
    }

    function onCommentsIntersect(entries) {
        if (!settings.translateComments || commentsNavigating) return;
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const comment = entry.target;
            commentVisibilityObserver?.unobserve(comment);
            observedComments.delete(comment);
            visibleComments.add(comment);
            if (comment.isConnected && !commentStates.has(comment)) translationQueue.add(comment);
        }
        if (translationQueue.size && !translationTimer) translationTimer = setTimeout(translateCommentBatch, 50);
    }

    function scheduleCommentScan(scopeOrIncremental) {
        if (!settings.translateComments || commentsNavigating) return;
        if (scopeOrIncremental && typeof scopeOrIncremental === 'object') enqueueScopeComments(scopeOrIncremental);
        else if (scopeOrIncremental !== true && !dirtyComments.size) for (const root of commentRoots) enqueueScopeComments(root);
        if (!dirtyComments.size || translationFrame) return;

        translationFrame = requestAnimationFrame(() => {
            translationFrame = 0;
            const batch = Array.from(dirtyComments);
            dirtyComments.clear();
            for (const comment of batch) {
                if (!comment.isConnected || comment.querySelector('#edit-dialog:not([hidden]), [contenteditable="true"]')) continue;
                const contentEl = getCommentContent(comment);
                const text = extractCommentText(contentEl);
                if (!contentEl || !text) continue;
                const state = commentStates.get(comment);
                if (state) {
                    if (state.pending || text === state.originalText) continue;
                    cleanupTranslations(comment);
                    commentStates.delete(comment);
                }
                if (!needsSimplifiedTranslation(text)) {
                    commentStates.set(comment, { originalText: text, pending: false });
                    continue;
                }
                if (!commentVisibilityObserver || visibleComments.has(comment)) {
                    translationQueue.add(comment);
                } else if (!observedComments.has(comment)) {
                    observedComments.add(comment);
                    commentVisibilityObserver.observe(comment);
                }
            }
            if (translationQueue.size && !translationTimer) translationTimer = setTimeout(translateCommentBatch, 50);
        });
    }

    function syncTranslateAttribute() {
        const root = document.documentElement;
        if (!root) return;
        if (settings.translateComments && videoIdFromUrl()) root.setAttribute(TRANSLATE_ATTR, 'on');
        else root.removeAttribute(TRANSLATE_ATTR);
    }

    function resetCommentTranslation(clearHistory = false) {
        translationSessionId++;
        commentObserver.disconnect();
        commentVisibilityObserver?.disconnect();
        commentRoots.clear();
        dirtyComments.clear();
        translationQueue.clear();
        observedComments = new WeakSet();
        visibleComments = new WeakSet();
        if (clearHistory) { commentStates = new WeakMap(); cleanupTranslations(document); }
        cancelAnimationFrame(translationFrame);
        clearTimeout(translationTimer);
        translationFrame = 0;
        translationTimer = 0;
        syncTranslateAttribute();
    }

    function syncCommentTranslation() {
        syncTranslateAttribute();
        if (!settings.translateComments || commentsNavigating || !videoIdFromUrl()) return;
        ensureStyles();
        for (const root of commentRoots) if (!root.isConnected) commentRoots.delete(root);
        for (const root of document.querySelectorAll(COMMENT_ROOT_SELECTOR)) {
            if (commentRoots.has(root)) continue;
            commentRoots.add(root);
            commentObserver.observe(root, { childList: true, characterData: true, subtree: true });
            scheduleCommentScan(root);
        }
    }

    function videoIdFromUrl() {
        const href = location.href;
        if (href !== lastHref) {
            lastHref = href;
            const url = new URL(href);
            cachedVideoId = url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/live\/([^/]+)/)?.[1] || null;
        }
        return cachedVideoId;
    }

    function getReadyPlayer(videoId) {
        const player = unsafeWindow.document.getElementById('movie_player');
        if (typeof player?.showVideoInfo !== 'function' || typeof player.hideVideoInfo !== 'function' || typeof player.isVideoInfoVisible !== 'function') return null;
        try { if (typeof player.getVideoData === 'function' && player.getVideoData()?.video_id !== videoId) return null; } catch (_) { return null; }
        return player;
    }

    function updateButton(player) {
        const visible = player.isVideoInfoVisible();
        if (!visible) panelObserver.disconnect();
        if (!visible && openedStats?.player === player) openedStats = null;
        if (visible === lastButtonVisible) return;
        lastButtonVisible = visible;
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
            if (player.isVideoInfoVisible()) { panelObserver.disconnect(); player.hideVideoInfo(); openedStats = null; }
            else showStats(player);
            if (currentVideo) currentVideo.statsApplied = true;
            updateButton(player);
        } catch (_) { panelObserver.disconnect(); }
    }

    function showStats(player, automatic = false) {
        panelObserver.disconnect();
        panelObserver.observe(player, { childList: true, characterData: true, subtree: true });
        player.showVideoInfo();
        openedStats = { player, automatic };
        if (updateSpeedDisplay(true)) panelObserver.disconnect();
    }

    function closeOpenedStats() {
        panelObserver.disconnect();
        if (!openedStats) return;
        try { if (openedStats.player.isVideoInfoVisible()) openedStats.player.hideVideoInfo(); } catch (_) {}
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
        const levels = player.getAvailableQualityLevels?.();
        if (!levels?.length) return;
        let highest = null, bestRank = 0;
        for (const q of levels) {
            const r = rankQuality(q);
            if (r > bestRank) { bestRank = r; highest = q; }
        }
        if (!highest) return;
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

    function updateSpeedDisplay(force = false) {
        if (!force && observedSpeedValue?.isConnected && document.getElementById(SPEED_ID)) return true;
        const panel = document.querySelector('.html5-video-info-panel-content, .ytp-sfn-content');
        if (!panel) { observeSpeedValue(null); return false; }

        const row = Array.from(panel.children).find(child => /^(?:Connection Speed|连接速度|連線速度)$/i.test(child.firstElementChild?.textContent?.trim() || ''));
        const valueCell = row?.children[1];
        if (!valueCell) { observeSpeedValue(null); return false; }

        if (row.querySelector('#yt-speed-converter-mbps-display')) {
            valueCell.querySelector(`#${SPEED_ID}`)?.remove();
            observeSpeedValue(null);
            return true;
        }

        const nativeSpeedValue = Array.from(valueCell.children).find(child => child.id !== SPEED_ID && /Kbps\b/i.test(child.textContent));
        observeSpeedValue(nativeSpeedValue || null);
        const match = (nativeSpeedValue || valueCell).textContent.match(/([\d,]+(?:\.\d+)?)\s*Kbps\b/i);
        if (!match) return false;
        const kbps = Number(match[1].replaceAll(',', ''));
        if (!Number.isFinite(kbps)) return false;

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
            #${BUTTON_ID} { position: absolute; top: 32px; right: 32px; z-index: 1000; display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; width: 30px; height: 30px; padding: 0; border: 0; border-radius: 5px; background: rgba(0, 0, 0, .62); color: #fff; cursor: pointer; opacity: .9; outline: none; pointer-events: auto; transition: background-color .15s ease, opacity .15s ease; }
            #${BUTTON_ID}[aria-pressed="true"] { background: rgba(70, 70, 70, .88); opacity: 1; }
            #${BUTTON_ID}:hover, #${BUTTON_ID}:focus-visible { background: rgba(90, 90, 90, .94); opacity: 1; }
            #${BUTTON_ID} svg { display: block; width: 20px; height: 20px; fill: currentColor; }
            #movie_player.ytp-autohide #${BUTTON_ID} { opacity: 0 !important; pointer-events: none !important; }
            html[${TRANSLATE_ATTR}="on"] ytd-comments .translate-button,
            html[${TRANSLATE_ATTR}="on"] ytd-engagement-panel-section-list-renderer[target-id*="comments"] .translate-button,
            html[${TRANSLATE_ATTR}="on"] ytd-comment-renderer #translate-button { display: none !important; }
            [${HIDDEN_ATTR}="true"] { display: none !important; }
            .${TRANSLATED_CLASS} { color: var(--yt-spec-text-primary, inherit); font-size: 1.4rem; line-height: 2rem; font-weight: 400; white-space: pre-wrap; overflow-wrap: break-word; word-break: break-word; }
            .${TRANSLATED_CLASS}[hidden] { display: none !important; }
            .${TOGGLE_CLASS} { display: inline-block; align-self: flex-start; width: fit-content; margin: 4px 0; padding: 0; border: 0; background: transparent; color: var(--yt-spec-text-secondary, #606060); font: 500 1.2rem/1.8rem Roboto, Arial, sans-serif; text-align: left; cursor: pointer; }
            .${TOGGLE_CLASS}:hover, .${TOGGLE_CLASS}:focus-visible { color: var(--yt-spec-text-primary, #0f0f0f); text-decoration: underline; outline: none; }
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
        if (button.parentElement !== player) { lastButtonVisible = null; player.appendChild(button); }
    }

    function sync() {
        const videoId = videoIdFromUrl();
        if (!videoId) {
            button?.remove();
            lastButtonVisible = null;
            observeSpeedValue(null);
            syncTranslateAttribute();
            return;
        }
        updateSpeedDisplay();
        syncCommentTranslation();
        const player = getReadyPlayer(videoId);
        if (!player) { button?.remove(); lastButtonVisible = null; return; }
        ensureButton(player);
        try { applyVideoDefaults(player, videoId); updateButton(player); } catch (_) {}
    }

    document.addEventListener('yt-navigate-start', () => {
        closeOpenedStats();
        commentsNavigating = true;
        resetCommentTranslation(true);
        currentVideo = null;
        lastButtonVisible = null;
    });
    document.addEventListener('yt-navigate-finish', () => { commentsNavigating = false; sync(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
    document.addEventListener('loadedmetadata', sync, true);
    document.addEventListener('DOMContentLoaded', sync, { once: true });
    window.addEventListener('pagehide', closeOpenedStats);
    updateMenus();
    setInterval(() => { if (!document.hidden) sync(); }, 1000);
    sync();
})();
