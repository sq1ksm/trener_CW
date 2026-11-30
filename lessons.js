const myCallInput = document.getElementById("my-call-input");
const myNameInput = document.getElementById("my-name-input");
const myQthInput = document.getElementById("my-qth-input");
const myLocatorInput = document.getElementById("my-locator-input");

const lessonType = document.getElementById("lesson-type"), lessonLen = document.getElementById("lesson-len"), lessonLenWrap = document.getElementById("lesson-len-wrap");
const shortcutsCategory = document.getElementById("shortcuts-category");
const shortcutsFrequency = document.getElementById("shortcuts-frequency");
const shortcutsCategoryWrap = document.getElementById("shortcuts-category-wrap");
const shortcutsFrequencyWrap = document.getElementById("shortcuts-frequency-wrap");
const lessonDirection = document.getElementById("lesson-direction");
const receiveStartBtn = document.getElementById("receive-start-btn");
const receiveAnswerRow = document.getElementById("receive-answer-row");
const receiveGoodBtn = document.getElementById("receive-good-btn");
const receiveBadBtn = document.getElementById("receive-bad-btn");
const callsignSuffixWrap = document.getElementById("callsign-suffix-wrap"), callsignSuffix = document.getElementById("callsign-suffix");
const fileControls = document.getElementById("file-controls"), fileUploadBtn = document.getElementById("file-upload-btn"), filePasteBtn = document.getElementById("file-paste-btn"), fileInput = document.getElementById("lesson-file-input");
const fileOrder = document.getElementById("file-order"), fileInfo = document.getElementById("file-info"), lessonLegend = document.getElementById("lesson-legend");
const lessonBoxEl = document.getElementById("lesson-box"), lessonGridEl = document.getElementById("lesson-grid"), lessonMsgEl = document.getElementById("lesson-msg"), lessonStatsEl = document.getElementById("lesson-stats");
const playDemoBtn = document.getElementById("lesson-play-btn");
const receiveRevealDelaySlider = document.getElementById("receive-reveal-delay-slider");
const receiveRevealDelayOut = document.getElementById("receive-reveal-delay-out");

const KOCH_STAGES = new Array(
    new Array("K", "M"), new Array("R", "S"), new Array("U", "A"), new Array("P", "T"), new Array("L", "O"),
    new Array("W", "I"), new Array("N", "J"), new Array("E", "F"), new Array("0", "Y"), new Array("V", "G"),
    new Array("5", "Q"), new Array("9", "Z"), new Array("H", "3"), new Array("8", "B"), new Array("?", "4"),
    new Array("2", "7"), new Array("C", "1"), new Array("D", "6"), new Array("X", "="), new Array("/", "<SK>")
);
const kochControls = document.getElementById("koch-controls");
const kochStage = document.getElementById("koch-stage");
const kochScope = document.getElementById("koch-scope");

let targetWord = "SQ1KSM", typedWord = "", passedCount = 0, errorCount = 0, currentWordErrorCount = 0, isPlayingDemo = false, demoAbort = false;
let qsoScrollAnimationFrame = null, qsoScrollTarget = 0;
const CALLSIGN_SUFFIXES = new Array("P", "QRP", "MM");
const CALLSIGN_PREFIXES_1 = new Array("K", "W", "N", "G", "F", "I", "M");
const CALLSIGN_PREFIXES_2 = new Array("SP", "SQ", "SO", "SN", "3Z", "HF", "DL", "OK", "OM", "OE", "HA", "LY", "YL", "ES", "OH", "SM", "LA", "OZ", "PA", "ON", "F5", "G4", "M0", "I2", "EA", "CT", "K1", "W2", "N3", "VE");
const CALLSIGN_PREFIXES = new Array(
    "SP", "DL", "F", "G", "M", "EI", "PA", "ON", "LX", "HB9", "HB0", "OE", "OK", "OM", "HA", "S5", "9A", "I", "T7", "1A",
    "SV", "SV5", "SV9", "TA", "LZ", "YO", "YU", "Z3", "ZA", "OH", "OH0", "OJ0", "SM", "LA", "OZ", "OX", "TF", "YL", "LY", "ES",
    "EA", "EA6", "EA8", "EA9", "CT", "CT3", "CU", "UR", "UX", "UY", "UZ", "EM", "EN", "EO", "EW", "ER", "EU", "4X", "A4", "A6",
    "A7", "HZ", "JY", "SU", "ZS", "V5", "A2", "7P", "3DA", "C9", "K", "W", "N", "VE", "VO", "VY", "XE", "TI", "TG", "HP", "CM",
    "CO", "HI", "KP4", "HK", "YV", "PY", "PP", "PQ", "PR", "PS", "PT", "PU", "PV", "PW", "PX", "ZV", "ZW", "ZX", "ZY", "ZZ",
    "LU", "LW", "AY", "AZ", "CX", "CE", "ZP", "CP", "JA", "JE", "JF", "JG", "JH", "JI", "JJ", "JK", "JL", "JM", "JN", "JO",
    "JP", "JQ", "JR", "JS", "BY", "BG", "BH", "BI", "BL", "BM", "BN", "BO", "BP", "BQ", "BR", "BS", "BT", "BU", "BV", "BW",
    "BX", "HL", "DS", "6K", "DU", "HS", "E2", "9M2", "9M6", "9V", "YB", "YC", "YD", "YE", "YF", "YG", "YH", "VK", "VK9", "ZL",
    "3D2", "KH2", "KH6", "KH0", "KH8", "KL7", "VP2E", "VP2M", "VP2V", "VP5", "VP6", "VP8", "VP9", "VP8G", "VP8H", "ZB2", "GI",
    "GD", "GW", "GU", "GJ"
);
const SHORTCUT_CODE_SETS = {
    common: {
        q: new Array("QRG", "QRM", "QRN", "QRO", "QRP", "QRQ", "QRS", "QRT", "QRV", "QRZ", "QSB", "QSK", "QSL", "QSO", "QSX", "QSY", "QTH", "QTR"),
        letters: new Array("CQ", "DE", "K", "<KN>", "BK", "<SK>", "<AR>", "AS", "BT", "OM", "YL", "XYL", "HAM", "DX", "FB", "TNX", "TU", "PSE", "AGN", "R", "WX", "FER", "ES", "HW", "GM", "GE", "GN")
    },
    rare: {
        q: new Array("QRA", "QRB", "QRK", "QRL", "QRU", "QRX", "QSA", "QSD", "QSP", "QSU", "QSV", "QSZ", "QTC", "QTF"),
        letters: new Array("SWL", "OP", "NR", "MSG", "NIL", "DR", "UR", "SIG", "ANT", "RIG", "VY", "CU", "CPY", "TEST", "NAB", "ABT")
    }
};
const skipAfterThreeErrorsCheck = document.getElementById("skip-after-three-errors-check");
const skipAfterErrorsSlider = document.getElementById("skip-after-errors-slider");
let customWords = new Array(), customWordIdx = 0;
let receiveChecked = false, receivePlaybackDone = false, receiveStarted = false;
let receiveTextRevealed = false, receiveRevealTimer = null;
let receiveCountdownShown = false, receiveCountdownPromise = null, receiveCountdownGeneration = 0;
let receiveNextWordTimer = null;

function clearReceiveRevealTimer() {
    if (receiveRevealTimer !== null) clearTimeout(receiveRevealTimer);
    receiveRevealTimer = null;
}

function closeReceiveCountdown() {
    const overlay = document.getElementById("receive-countdown-modal");
    if (!overlay) return;
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
}

function cancelReceiveCountdown(resetShown = false) {
    if (receiveCountdownPromise) {
        receiveCountdownGeneration++;
        receiveCountdownPromise = null;
    }
    closeReceiveCountdown();
    if (resetShown) receiveCountdownShown = false;
}

function resetQsoScroll() {
    if (qsoScrollAnimationFrame !== null) cancelAnimationFrame(qsoScrollAnimationFrame);
    qsoScrollAnimationFrame = null;
    qsoScrollTarget = 0;
    lessonGridEl.scrollLeft = 0;
}

function scrollQsoTo(target) {
    target = Math.max(0, target);
    if (Math.abs(target - qsoScrollTarget) < 1) return;
    if (qsoScrollAnimationFrame !== null) cancelAnimationFrame(qsoScrollAnimationFrame);
    qsoScrollAnimationFrame = null;

    const start = lessonGridEl.scrollLeft;
    const distance = target - start;
    qsoScrollTarget = target;
    if (Math.abs(distance) < 1) return;

    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
        lessonGridEl.scrollLeft = target;
        return;
    }

    const duration = Math.min(3200, Math.max(1800, Math.abs(distance) * 9));
    const startTime = performance.now();
    const animate = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = progress * progress * (3 - 2 * progress);
        lessonGridEl.scrollLeft = start + distance * eased;
        if (progress < 1) {
            qsoScrollAnimationFrame = requestAnimationFrame(animate);
        } else {
            qsoScrollAnimationFrame = null;
        }
    };
    qsoScrollAnimationFrame = requestAnimationFrame(animate);
}

receiveRevealDelaySlider.addEventListener("input", () => {
    receiveRevealDelayOut.textContent = `${receiveRevealDelaySlider.value} s`;
});

/* ============================================================
   AUTO-QSO — zmienne stanu (muszą być na początku, bo funkcje niżej ich używają)
   ============================================================ */
let autoQsoActive = false;
let autoQsoRepeatOnError = true;
let autoQsoShowText = false;
let autoQsoPlayFirst = true;
let autoQsoGenerating = false;
let autoQsoIdleTimer = null, autoQsoErrorTimer = null;
const autoStatusBar = document.createElement("div");

function getMyCall() {
    const clean = (myCallInput ? myCallInput.value : "SQ1KSM").trim().toUpperCase().replace(/[^A-Z0-9/]/g, "");
    return clean || "SQ1KSM";
}

function getMyName() {
    const clean = (myNameInput ? myNameInput.value : "JAN").trim().toUpperCase().replace(/[^A-Z]/g, "");
    return clean || "JAN";
}

function getMyQth() {
    const clean = (myQthInput ? myQthInput.value : "WARSZAWA").trim().toUpperCase().replace(/[^A-Z]/g, "");
    return clean || "WARSZAWA";
}

function getMyLocator() {
    const clean = (myLocatorInput ? myLocatorInput.value : "JO72IP").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    return clean || "JO72IP";
}

/* ============================================================
   🔧 MODAL POTWIERDZENIA (showConfirm)
   ============================================================ */
function showConfirm({ title = "Potwierdź", msg = "Czy na pewno?", okText = "Tak", cancelText = "Anuluj", icon = "⚠️", danger = true } = {}) {
    return new Promise((resolve) => {
        const overlay = document.getElementById("confirm-modal");
        const titleEl = document.getElementById("confirm-title");
        const msgEl = document.getElementById("confirm-msg");
        const iconEl = document.getElementById("confirm-icon");
        const okBtn = document.getElementById("confirm-ok");
        const cancelBtn = document.getElementById("confirm-cancel");

        if (!overlay) { resolve(window.confirm(msg)); return; }

        titleEl.textContent = title;
        msgEl.textContent = msg;
        iconEl.textContent = icon;
        okBtn.textContent = okText;
        cancelBtn.textContent = cancelText;
        okBtn.classList.toggle("safe", !danger);

        let resolved = false;
        const finish = (result) => {
            if (resolved) return;
            resolved = true;
            overlay.classList.remove("open");
            overlay.setAttribute("aria-hidden", "true");
            document.removeEventListener("keydown", onKey);
            overlay.removeEventListener("click", onOverlayClick);
            okBtn.removeEventListener("click", onOk);
            cancelBtn.removeEventListener("click", onCancel);
            resolve(result);
        };

        const onOk = () => finish(true);
        const onCancel = () => finish(false);
        const onOverlayClick = (e) => { if (e.target === overlay) finish(false); };
        const onKey = (e) => {
            if (e.key === "Escape") { e.preventDefault(); finish(false); }
            else if (e.key === "Enter") { e.preventDefault(); finish(true); }
        };

        okBtn.addEventListener("click", onOk);
        cancelBtn.addEventListener("click", onCancel);
        overlay.addEventListener("click", onOverlayClick);
        document.addEventListener("keydown", onKey);

        overlay.classList.add("open");
        overlay.setAttribute("aria-hidden", "false");
        setTimeout(() => cancelBtn.focus(), 50);
    });
}

function tokenizeWord(str) {
    const tokens = new Array();
    let i = 0;
    while (i < str.length) {
        if (str.startsWith("<SK>", i)) { tokens.push("<SK>"); i += 4; }
        else if (str.startsWith("<KA>", i)) { tokens.push("<KA>"); i += 4; }
        else if (str.startsWith("<AR>", i)) { tokens.push("<AR>"); i += 4; }
        else if (str.startsWith("<KN>", i)) { tokens.push("<KN>"); i += 4; }
        else { tokens.push(str[i]); i++; }
    }
    return tokens;
}

async function playMorseText(text, shouldAbort) {
    const dit = Math.round(1200 / Number(playbackWpmSlider.value));
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
    const tokens = tokenizeWord(text);

    for (let i = 0; i < tokens.length; i++) {
        if (shouldAbort()) { toneOff(); return false; }
        const ch = tokens[i];
        if (ch === " ") continue;
        const code = REV_MORSE[ch];
        if (!code) continue;

        for (let j = 0; j < code.length; j++) {
            if (shouldAbort()) { toneOff(); return false; }
            toneOn();
            await sleep(code[j] === "-" ? dit * 3 : dit);
            toneOff();
            if (j < code.length - 1) await sleep(dit);
        }

        if (i < tokens.length - 1) {
            const gap = tokens[i + 1] === " " ? playbackWordGapMult : playbackLetterGapMult;
            await sleep(dit * gap);
        }
    }
    return !shouldAbort();
}

function splitLongPhrase(phrase, maxLen = 20) {
    if (phrase.length <= maxLen) return new Array(phrase);
    const words = phrase.split(" ");
    const chunks = new Array();
    let current = "";
    for (const w of words) {
        if (!current) current = w;
        else if (current.length + 1 + w.length <= maxLen) current += " " + w;
        else { chunks.push(current); current = w; }
    }
    if (current) chunks.push(current);
    return chunks;
}

function parseCustomFile(text, convertPl, removePunct) {
    const rawItems = text.split(/[\r\n;|]+/).map(s => s.trim().toUpperCase()).filter(Boolean);
    const valid = new Array();
    for (let item of rawItems) {
        if (convertPl) item = stripPolishChars(item);
        if (removePunct) item = item.replace(/[.,]+/g, " ");
        item = item.replace(/\s+/g, " ").trim();
        if (!item) continue;
        for (const chunk of splitLongPhrase(item, 20)) {
            const tokens = tokenizeWord(chunk);
            if (tokens.length > 0 && tokens.every(t => t === " " || REV_MORSE[t])) valid.push(chunk);
        }
    }
    return valid;
}

function updateLessonControlsUI() {
    let mode = lessonType.value;
    const isReceive = lessonDirection && lessonDirection.value === "receive";
    const freeOption = lessonType.querySelector('option[value="free"]');

    if (freeOption) freeOption.disabled = isReceive;
    if (isReceive && mode === "free") {
        mode = "callsign";
        lessonType.value = mode;
    }

    const isFile = mode === "file", isQso = mode === "qso", isKoch = mode === "koch", isFree = mode === "free", isCallsign = mode === "callsign", isShortcuts = mode === "shortcuts";
    if (receiveStartBtn) {
        const receiveActive = isReceive && receiveStarted;
        receiveStartBtn.style.display = isReceive ? "inline-flex" : "none";
        receiveStartBtn.textContent = receiveActive ? "Stop" : "Start";
        receiveStartBtn.setAttribute("aria-pressed", String(receiveActive));
        receiveStartBtn.classList.toggle("m3-btn-destructive", receiveActive);
    }

    if (lessonLen) {
        const prevVal = lessonLen.value;
        const lengths = isCallsign ? new Array(3, 4, 5, 6, 8) : new Array(1, 2, 3, 4, 5, 6, 8, 10);
        const labels = {
            1: "1 znak (bardzo łatwy)", 2: "2 znaki", 3: "3 znaki",
            4: "4 znaki (łatwy)", 5: "5 znaków", 6: "6 znaków (standard)",
            8: "8 znaków", 10: "10 znaków"
        };
        lessonLen.innerHTML = lengths.map(v => `<option value="${v}">${labels[v]}</option>`).join("");
        lessonLen.value = lengths.includes(Number(prevVal)) ? prevVal : (isCallsign ? "6" : "3");
    }

    lessonLenWrap.style.display = (isFile || isQso || isFree || isShortcuts) ? "none" : "flex";
    if (callsignSuffixWrap) callsignSuffixWrap.style.display = isCallsign ? "flex" : "none";
    shortcutsCategoryWrap.style.display = isShortcuts ? "flex" : "none";
    shortcutsFrequencyWrap.style.display = isShortcuts ? "flex" : "none";
    fileControls.style.display = isFile ? "flex" : "none";
    if (kochControls) kochControls.style.display = isKoch ? "flex" : "none";
    if (receiveAnswerRow) receiveAnswerRow.style.display = isReceive ? "flex" : "none";
    if (receiveAnswerRow) {
        const showButtons = isReceive && receivePlaybackDone && !receiveChecked;
        receiveAnswerRow.style.display = showButtons ? "flex" : "none";
    }

    if (isFree) lessonLegend.textContent = "Swobodne nadawanie — dekoder CW na żywo";
    else if (isFile) lessonLegend.textContent = "Lekcja telegrafii — własna lista z pliku";
    else if (isQso) lessonLegend.textContent = `Lekcja telegrafii — krótkie łączności QSO (${getMyCall()})`;
    else if (isShortcuts) {
        const categoryLabel = { q: "Kody Q", letters: "Kody literowe", mixed: "Mieszane" }[shortcutsCategory.value];
        const frequencyLabel = {
            common: "używane często",
            rare: "używane rzadko",
            all: "wszystkie"
        }[shortcutsFrequency.value] || "używane często";
        lessonLegend.textContent = `Skróty — ${categoryLabel}; ${frequencyLabel}.`;
    }
    else if (isKoch) {
        const idx = Number(kochStage ? kochStage.value : 0) || 0;
        const pool = (kochScope && kochScope.value === "cumul")
            ? KOCH_STAGES.slice(0, idx + 1).flat()
            : KOCH_STAGES[idx];
        const activeChars = pool.map(ch => fmtChar(ch)).join(" ");
        lessonLegend.textContent = `Metoda Kocha — Lekcja ${idx + 1} (${activeChars})`;
    } else {
        const len = Number(lessonLen.value);
        const lengthLabel = len === 1 ? "1 znak" : `${len} ${len <= 4 ? "znaki" : "znaków"}`;
        if (mode === "letters") lessonLegend.textContent = `Tylko litery — losowe litery z zakresu A–Z; ${lengthLabel}.`;
        else if (mode === "digits") lessonLegend.textContent = `Tylko cyfry — losowe cyfry z zakresu 0–9; ${lengthLabel}.`;
        else if (mode === "mixed") lessonLegend.textContent = `Losowe znaki — litery A–Z i cyfry 0–9; ${lengthLabel}.`;
        else if (isCallsign) {
            const suffixMode = callsignSuffix ? callsignSuffix.value : "none";
            const additionDescription = {
                none: "bez dodatku",
                random: "losowy sufiks",
                prefix: "losowy prefiks",
                question: "znak zapytania"
            }[suffixMode] || "bez dodatku";
            lessonLegend.textContent = `Znaki wywoławcze: ${lengthLabel}; ${additionDescription}.`;
        }
        else lessonLegend.textContent = `Lekcja telegrafii — ${len === 1 ? "1-znakowe" : len + "-znakowe"} z lekcji.`;
    }
}

fileUploadBtn.addEventListener("click", () => fileInput.click());
function loadCustomLessonText(content, sourceType) {
    const convertPl = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(content) && confirm(
        "W tekście wykryto polskie litery (Ą Ć Ę Ł Ń Ó Ś Ź Ż).\n\nOK — zamień na zwykłe litery (A C E L N O S Z Z)\nAnuluj — zachowaj polskie znaki CW"
    );
    const removePunct = /[.,]/.test(content) && confirm(
        "W tekście wykryto kropki lub przecinki (. ,).\n\nOK — usuń kropki i przecinki z tekstu\nAnuluj — zachowaj kropki i przecinki CW"
    );
    const words = parseCustomFile(content, convertPl, removePunct);
    if (!words.length) {
        fileInfo.style.color = "#ff5252";
        fileInfo.textContent = `Brak poprawnych słów CW w ${sourceType}!`;
        fileInfo.title = fileInfo.textContent;
        return;
    }
    customWords = words; customWordIdx = 0;
    fileInfo.style.color = "#7fd1b9";
    fileInfo.textContent = "";
    fileInfo.title = fileInfo.textContent;
    lessonMsgEl.textContent = "";
    nextLessonWord(true, false);
}

fileInput.addEventListener("change", (e) => {
    const file = e.target.files.item(0);
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => loadCustomLessonText(ev.target.result, "pliku");
    reader.onerror = () => {
        const message = reader.error && reader.error.message ? reader.error.message : "nieznany błąd";
        fileInfo.style.color = "#ff5252";
        fileInfo.textContent = `Nie udało się odczytać pliku: ${message}`;
        fileInfo.title = fileInfo.textContent;
    };
    reader.readAsText(file, "UTF-8");
    fileInput.value = "";
});
filePasteBtn.addEventListener("click", async () => {
    if (!navigator.clipboard || typeof navigator.clipboard.readText !== "function") {
        fileInfo.style.color = "#ff5252";
        fileInfo.textContent = "Schowek niedostępny w tej przeglądarce.";
        fileInfo.title = fileInfo.textContent;
        return;
    }

    try {
        const content = await navigator.clipboard.readText();
        if (!content.trim()) {
            fileInfo.style.color = "#ff5252";
            fileInfo.textContent = "Schowek jest pusty.";
            fileInfo.title = fileInfo.textContent;
            return;
        }
        loadCustomLessonText(content, "schowku");
    } catch (error) {
        fileInfo.style.color = "#ff5252";
        const message = error && error.message ? error.message : String(error);
        fileInfo.textContent = `Nie udało się odczytać schowka: ${message}`;
        fileInfo.title = fileInfo.textContent;
    }
});
function randChar(str) { return str[Math.floor(Math.random() * str.length)]; }
function randItem(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function generateCallsign(len) {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", digits = "0123456789";
    if (len <= 3) return randItem(CALLSIGN_PREFIXES_1) + randChar(digits) + (len === 3 ? randChar(letters) : "");
    if (len === 4) return randItem(CALLSIGN_PREFIXES_2) + randChar(digits) + randChar(letters);
    const base = randItem(CALLSIGN_PREFIXES_2) + randChar(digits);
    return base + Array.from({ length: len - base.length }, () => randChar(letters)).join("");
}

function generateQsoPhrase() {
    const me = getMyCall(), dx = generateCallsign(Math.random() < 0.35 ? 5 : 6);
    const myName = getMyName(), myQth = getMyQth(), myLoc = getMyLocator();
    const rst = randItem(new Array("599", "579", "589", "559"));
    const nr = String(Math.floor(Math.random() * 199) + 1).padStart(3, "0");

    const imionaDx = new Array("JAN", "ANNA", "PIOTR", "MARIA", "KRZYSZTOF", "TOMASZ", "AGNIESZKA", "MAREK");
    const qthDx = new Array("WARSZAWA", "KRAKOW", "GDANSK", "WROCLAW", "POZNAN", "LODZ", "SZCZECIN", "BYDGOSZCZ", "LUBLIN", "KATOWICE");
    const locDx = new Array("JO91", "KN09", "JO94", "JO81", "JO82", "JO91", "JO73", "JO93", "KO11", "JO90");

    const dxName = randItem(imionaDx);
    const dxQth = randItem(qthDx);
    const dxLoc = randItem(locDx);

    const templates = new Array(
        `CQ CQ DE ${me} ${me} K`,
        `CQ TEST ${me} ${me} TEST`,
        `CQ SOTA ${me}/P ${me}/P K`,
        `CQ POTA ${me}/P ${me}/P K`,
        `${dx} DE ${me} ${me} <KN>`,
        `${dx} UR ${rst} ${rst} <KN>`,
        `${dx} DE ${me} UR ${rst} ${rst} BK`,
        `${dx} TU ${rst} ${nr} ${me}`,
        `R R TU 73 DE ${me} <AR> <SK>`,
        `${dx} GE TNX FER QSO 73 DE ${me} <AR>`,
        `${dx} DE ${me} NAME ${myName} QTH ${myQth} <KN>`,
        `NAME IS ${myName} ${myName} QTH IS ${myQth} ${myQth} <KN>`,
        `QTH ${myQth} ${myQth} LOC ${myLoc} ${myLoc} <KN>`,
        `TNX ${dxName} QTH ${dxQth} 73 DE ${me} <AR>`,
        `R R TU ${dxName} QTH ${dxQth} 73 DE ${me} <SK>`,
        `R R ${dxQth} ${dxQth} LOC ${dxLoc} ${dxLoc} 73 <SK>`,
        `QSL VIA BUREAU 73 DE ${me} <SK>`
    );
    return randItem(templates);
}

function generateKochWord(len) {
    const idx = Number(kochStage ? kochStage.value : 0) || 0;
    const currentPair = KOCH_STAGES[idx] || new Array("K", "M");
    if (!kochScope || kochScope.value === "only" || idx === 0) {
        return Array.from({ length: len }, () => randItem(currentPair)).join("");
    }
    const prevChars = KOCH_STAGES.slice(0, idx).flat();
    return Array.from({ length: len }, () => {
        const pool = Math.random() < 0.5 ? currentPair : prevChars;
        return randItem(pool);
    }).join("");
}

function generateLessonWord() {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", digits = "0123456789", all = letters + digits;
    const mode = lessonType.value, len = Number(lessonLen.value) || 6;
    if (mode === "free") return "";
    if (mode === "file") {
        if (!customWords.length) return "WCZYTAJ PLIK";
        if (!fileOrder.checked) {
            const word = customWords[customWordIdx % customWords.length];
            fileInfo.textContent = `Pozycja ${(customWordIdx % customWords.length) + 1} / ${customWords.length}`;
            customWordIdx++;
            return word;
        }
        return randItem(customWords);
    }
    if (mode === "koch") return generateKochWord(len);
    if (mode === "qso") return generateQsoPhrase();
    if (mode === "shortcuts") {
        const set = shortcutsFrequency.value === "all"
            ? {
                q: [...SHORTCUT_CODE_SETS.common.q, ...SHORTCUT_CODE_SETS.rare.q],
                letters: [...SHORTCUT_CODE_SETS.common.letters, ...SHORTCUT_CODE_SETS.rare.letters]
            }
            : (SHORTCUT_CODE_SETS[shortcutsFrequency.value] || SHORTCUT_CODE_SETS.common);
        if (shortcutsCategory.value === "q") return randItem(set.q);
        if (shortcutsCategory.value === "letters") return randItem(set.letters);
        return randItem([...set.q, ...set.letters]);
    }
    if (mode === "callsign") {
        const callsign = generateCallsign(len);
        if (callsignSuffix && callsignSuffix.value === "question") return `${callsign}?`;
        if (callsignSuffix && callsignSuffix.value === "prefix") {
            const availablePrefixes = CALLSIGN_PREFIXES.filter(prefix => !callsign.startsWith(prefix));
            return `${randItem(availablePrefixes)}/${callsign}`;
        }
        return callsignSuffix && callsignSuffix.value === "random"
            ? `${callsign}/${randItem(CALLSIGN_SUFFIXES)}`
            : callsign;
    }
    if (mode === "letters") return Array.from({ length: len }, () => randChar(letters)).join("");
    if (mode === "digits") return Array.from({ length: len }, () => randChar(digits)).join("");
    return Array.from({ length: len }, () => randChar(all)).join("");
}

function flashBox(cls) {
    lessonBoxEl.classList.remove("flash-err", "flash-ok", "flash-err-soft");
    void lessonBoxEl.offsetWidth;
    lessonBoxEl.classList.add(cls);
    setTimeout(() => lessonBoxEl.classList.remove(cls), 350);
}

function fmtChar(ch) { return ch === "0" ? "Ø" : ch; }

function renderLesson() {
    if (lessonDirection && lessonDirection.value === "receive") {
        resetQsoScroll();
        lessonGridEl.classList.remove("qso-mode", "spaced-word-mode", "long-word", "scrolling-qso", "compact-word");
        lessonGridEl.classList.add("receive-mode");
        lessonGridEl.style.removeProperty("--cols");
        lessonGridEl.innerHTML = "";
        if (receiveTextRevealed || receiveChecked) {
            const label = document.createElement("div");
            label.textContent = targetWord;
            label.style.color = lessonMsgEl.style.color || "#e6e6e6";
            lessonGridEl.appendChild(label);
        } else {
            const label = document.createElement("div");
            label.textContent = "🔊 Odtwórz";
            label.style.fontSize = "1.25rem";
            label.style.color = "#9aa3b0";
            lessonGridEl.appendChild(label);
        }
        const total = passedCount + errorCount;
        const percent = total === 0 ? 0 : Math.round((passedCount / total) * 100);
        lessonStatsEl.textContent = `Zaliczone: ${passedCount} | Błędy: ${errorCount} | Skuteczność: ${percent}%`;
        return;
    }

    if (lessonType.value === "free") {
        resetQsoScroll();
        lessonGridEl.classList.remove("receive-mode");
        lessonGridEl.classList.remove("spaced-word-mode", "long-word", "scrolling-qso", "compact-word");
        lessonGridEl.classList.add("qso-mode");
        lessonGridEl.style.removeProperty("--cols");
        lessonGridEl.innerHTML = "";
        const tokens = tokenizeWord(typedWord);
        if (!tokens.length) {
            lessonGridEl.innerHTML = '<div style="color:#6b7280; font-size:1.3rem;">Nadawaj dowolny tekst kluczem…</div>';
        } else {
            for (const t of tokens) {
                const span = document.createElement("div");
                span.className = "cell-typed ch-ok";
                span.textContent = t === " " ? "\u00A0\u00A0" : fmtChar(t);
                lessonGridEl.appendChild(span);
            }
        }
        const total = passedCount + errorCount;
        const pct = total > 0 ? `${Math.round((passedCount / total) * 100)}%` : "—";
        lessonStatsEl.textContent = `Zaliczone: ${passedCount} | Błędy: ${errorCount} | Skuteczność: ${pct}`;
        return;
    }

    lessonGridEl.classList.remove("receive-mode");
    const targetTokens = tokenizeWord(targetWord), typedTokens = tokenizeWord(typedWord);
    const hasSpaces = targetTokens.includes(" ");
    const isScrollingQso = lessonType.value === "qso";
    if (!isScrollingQso || typedTokens.length === 0) resetQsoScroll();
    lessonGridEl.classList.remove("spaced-word-mode", "long-word", "scrolling-qso", "compact-word");
    lessonGridEl.innerHTML = "";

    if (hasSpaces) {
        lessonGridEl.classList.add("qso-mode");
        lessonGridEl.classList.add("spaced-word-mode");
        if (isScrollingQso) lessonGridEl.classList.add("scrolling-qso");
        lessonGridEl.style.removeProperty("--cols");
        const words = [];
        let wordIndices = [];
        for (let i = 0; i < targetTokens.length; i++) {
            if (targetTokens[i] === " ") {
                if (wordIndices.length > 0) words.push(wordIndices);
                wordIndices = [];
                continue;
            }
            wordIndices.push(i);
        }
        if (wordIndices.length > 0) words.push(wordIndices);

        let line = document.createElement("div");
        line.className = "qso-line";
        const wordRows = [];
        for (const indices of words) {
            const wordRow = document.createElement("div");
            wordRow.className = "qso-word";
            for (const i of indices) {
                const pair = document.createElement("div"); pair.className = "qso-pair";
                const top = document.createElement("div"); top.className = "cell-target";
                top.textContent = fmtChar(targetTokens[i]);

                const bot = document.createElement("div"); bot.className = "cell-typed";
                if (i < typedTokens.length) {
                    bot.textContent = fmtChar(typedTokens[i]);
                    bot.classList.add(typedTokens[i] === targetTokens[i] ? "ch-ok" : "ch-err");
                } else bot.textContent = "\u00A0";

                pair.appendChild(top); pair.appendChild(bot); wordRow.appendChild(pair);
            }
            line.appendChild(wordRow);
            wordRows.push(wordRow);
        }
        if (line.childElementCount > 0) {
            lessonGridEl.appendChild(line);
            if (isScrollingQso) {
                let activeWordIndex = words.findIndex(indices => typedTokens.length <= indices[indices.length - 1]);
                if (activeWordIndex < 0) activeWordIndex = words.length - 1;
                const activeWord = wordRows[activeWordIndex];
                const offset = activeWord.getBoundingClientRect().left
                    - lessonGridEl.getBoundingClientRect().left + lessonGridEl.scrollLeft;
                scrollQsoTo(offset);
            }
        }
    } else {
        lessonGridEl.classList.remove("qso-mode");
        lessonGridEl.style.setProperty("--cols", Math.max(1, targetTokens.length));
        lessonGridEl.classList.toggle("compact-word", targetTokens.length <= 6);
        lessonGridEl.classList.toggle("long-word", targetTokens.length > 6);
        for (let i = 0; i < targetTokens.length; i++) {
            const top = document.createElement("div"); top.className = "cell-target";
            top.textContent = fmtChar(targetTokens[i]); lessonGridEl.appendChild(top);
        }
        for (let i = 0; i < targetTokens.length; i++) {
            const bot = document.createElement("div"); bot.className = "cell-typed";
            if (i < typedTokens.length) {
                bot.textContent = fmtChar(typedTokens[i]);
                bot.classList.add(typedTokens[i] === targetTokens[i] ? "ch-ok" : "ch-err");
            } else bot.textContent = "\u00A0";
            lessonGridEl.appendChild(bot);
        }
    }
    const total = passedCount + errorCount;
    const percent = total === 0 ? 0 : Math.round((passedCount / total) * 100);
    lessonStatsEl.textContent = `Zaliczone: ${passedCount} | Błędy: ${errorCount} | Skuteczność: ${percent}%`;
}

function confirmReceiveAnswer(correct) {
    if (!lessonDirection || lessonDirection.value !== "receive" ||
        !receivePlaybackDone || receiveChecked) return;
    receiveChecked = true;
    receiveTextRevealed = true;
    clearReceiveRevealTimer();
    lessonMsgEl.textContent = "";
    if (receiveAnswerRow) receiveAnswerRow.style.display = "none";
    if (correct) {
        passedCount++;
        flashBox("flash-ok");
        if (typeof playFeedback === "function") playFeedback(true);
        lessonMsgEl.style.color = "#00e676";
    } else {
        errorCount++;
        flashBox("flash-err");
        if (typeof playFeedback === "function") playFeedback(false);
        lessonMsgEl.style.color = "#ff5252";
    }
    renderLesson();
    if (receiveNextWordTimer !== null) clearTimeout(receiveNextWordTimer);
    receiveNextWordTimer = setTimeout(() => {
        receiveNextWordTimer = null;
        if (lessonDirection && lessonDirection.value === "receive") nextLessonWord();
    }, 900);
}

function triggerLessonFail(msg, reason) {
    clearTimeout(lessonGapTimer);
    if (typeof playFeedback === "function") playFeedback(false);
    errorCount++;
    currentWordErrorCount++;
    flashBox("flash-err");
    const reasonStr = reason ? ` [${reason}]` : "";
    lessonMsgEl.style.color = "#ff5252";
    lessonMsgEl.textContent = msg + reasonStr;
    typedWord = "";
    symbolBuf = "";
    renderLesson();
    const skipCurrentWord = skipAfterThreeErrorsCheck && skipAfterThreeErrorsCheck.checked &&
        lessonDirection && lessonDirection.value === "send" &&
        currentWordErrorCount >= Number(skipAfterErrorsSlider ? skipAfterErrorsSlider.value : 3);
    // 🔧 AUTO-QSO: powiadom o błędzie
    if (autoQsoActive) autoQsoOnError(skipCurrentWord);
    else if (skipCurrentWord) nextLessonWord();
}

function stopDemoWord() {
    demoAbort = true; isPlayingDemo = false; toneOff();
    if (playDemoBtn) {
        playDemoBtn.textContent = "Odsłuchaj";
        playDemoBtn.classList.remove("danger-btn"); playDemoBtn.classList.add("nav-btn");
    }
}

function stopReceiveSession() {
    receiveStarted = false;
    if (typeof setReceiveNoisePlayback === "function") setReceiveNoisePlayback(false);
    cancelReceiveCountdown(true);
    clearReceiveRevealTimer();
    stopDemoWord();
    if (!receiveChecked) {
        receivePlaybackDone = false;
        receiveTextRevealed = false;
        if (receiveAnswerRow) receiveAnswerRow.style.display = "none";
    }
    updateLessonControlsUI();
    renderLesson();
}

function startReceiveSession() {
    if (receiveNextWordTimer !== null) {
        clearTimeout(receiveNextWordTimer);
        receiveNextWordTimer = null;
    }
    if (receiveChecked) nextLessonWord(true, false);
    receiveStarted = true;
    updateLessonControlsUI();
    initAudio();
    if (typeof setReceiveNoisePlayback === "function") setReceiveNoisePlayback(true);
    playDemoWord();
}

function nextLessonWord(restartReceiveCountdown = false, autoStartReceive = true, skipReceiveCountdown = true) {
    if (receiveNextWordTimer !== null) {
        clearTimeout(receiveNextWordTimer);
        receiveNextWordTimer = null;
    }
    if (receiveCountdownPromise) cancelReceiveCountdown();
    clearReceiveRevealTimer();
    stopDemoWord(); clearTimeout(lessonGapTimer);
    clearTimeout(autoQsoErrorTimer);
    autoQsoErrorTimer = null;
    currentWordErrorCount = 0;
    lessonMsgEl.style.color = "";
    targetWord = generateLessonWord(); typedWord = ""; symbolBuf = "";
    if (restartReceiveCountdown) receiveCountdownShown = false;
    receiveChecked = false;
    receivePlaybackDone = false;
    receiveTextRevealed = false;
    if (receiveAnswerRow) receiveAnswerRow.style.display = "none";
    updateLessonControlsUI();
    renderLesson();
    if (autoStartReceive && receiveStarted && lessonDirection && lessonDirection.value === "receive") {
        setTimeout(() => {
            if (receiveStarted && !receiveChecked && targetWord) {
                playDemoWord({ skipCountdown: skipReceiveCountdown });
            }
        }, 350);
    }
    // 🔧 AUTO-QSO: po nowym wyrazie nadaj wzór
    if (autoQsoActive && !autoQsoGenerating) autoQsoTxAndWait();
}

function checkLessonLetter(letter) {
    if (lessonDirection && lessonDirection.value === "receive") return;

    // 1. Tryb swobodny (free)
    if (lessonType.value === "free") {
        typedWord += letter;
        if (typedWord.length > 20) typedWord = typedWord.slice(-20);
        lessonMsgEl.textContent = "";
        renderLesson();
        return;
    }

    const targetTokens = tokenizeWord(targetWord);
    let typedTokens = tokenizeWord(typedWord);
    let idx = typedTokens.length;

    // Twardy limit długości
    if (typedWord.length >= targetWord.length && typedWord !== targetWord) {
        triggerLessonFail("Przekroczono długość wyrazu — cały wyraz od nowa!", "za długie");
        return;
    }
    if (idx >= targetTokens.length) {
        triggerLessonFail("Przekroczono długość wyrazu — cały wyraz od nowa!", "za długie");
        return;
    }

    // Automatyczne wstawienie spacji
    if (targetTokens[idx] === " ") {
        typedWord += " ";
        idx++;
    }

    typedWord += letter;
    const soft = softErrorCheck && softErrorCheck.checked;

    if (!soft && letter !== targetTokens[idx]) {
        const expected = targetTokens[idx];
        const hint = REV_MORSE[expected] ? ` (${fmtChar(expected)} to ${REV_MORSE[expected]})` : "";
        triggerLessonFail(`Błąd ("${fmtChar(letter)}" zamiast "${fmtChar(expected)}")${hint} — od nowa!`, "zła litera");
        return;
    }

    lessonMsgEl.textContent = "";
    lessonMsgEl.style.color = "";
    renderLesson();

    typedTokens = tokenizeWord(typedWord);

    let isCurrentWordCorrect = true;
    let lastSpace = -1;
    for (let i = typedTokens.length - 1; i >= 0; i--) {
        if (typedTokens[i] === " ") { lastSpace = i; break; }
    }
    const currentWordStart = lastSpace + 1;

    for (let i = currentWordStart; i < typedTokens.length; i++) {
        if (typedTokens[i] !== targetTokens[i]) {
            isCurrentWordCorrect = false;
            break;
        }
    }

    if (typedWord === targetWord) {
        clearTimeout(lessonGapTimer);
        if (typeof playFeedback === "function") playFeedback(true);
        currentWordErrorCount = 0;
        passedCount++; flashBox("flash-ok");
        lessonMsgEl.style.color = "#00e676"; lessonMsgEl.textContent = "Zaliczone!";
        // 🔧 AUTO-QSO: sukces — następny wyraz
        if (autoQsoActive) {
            autoQsoOnSuccess();
        } else {
            nextLessonWord();
        }
        return;
    }

    if (!isCurrentWordCorrect) {
        clearTimeout(lessonGapTimer);
        if (soft) {
            lessonGapTimer = setTimeout(() => {
                if (typedWord === targetWord) return;
                const freshTyped = tokenizeWord(typedWord);
                let freshLastSpace = -1;
                for (let i = freshTyped.length - 1; i >= 0; i--) {
                    if (freshTyped[i] === " ") { freshLastSpace = i; break; }
                }
                const freshStart = freshLastSpace + 1;
                const diffs = [];
                for (let i = freshStart; i < freshTyped.length; i++) {
                    if (freshTyped[i] !== targetTokens[i]) {
                        diffs.push(`"${fmtChar(freshTyped[i])}" zamiast "${fmtChar(targetTokens[i])}"`);
                    }
                }
                let diffStr = diffs.slice(0, 3).join(", ");
                if (diffs.length > 3) diffStr += ", ...";
                triggerLessonFail(`Błędy: ${diffStr || "niezgodność"} — cały wyraz od nowa!`, "soft");
            }, ditMs * maxGapMult);
        } else {
            triggerLessonFail(`Błąd — od nowa!`, "zła litera");
        }
        return;
    }

    if (strictGapCheck.checked) {
        clearTimeout(lessonGapTimer);
        const allowedMult = targetTokens[idx + 1] === " " ? Math.max(maxGapMult, 14) : maxGapMult;
        lessonGapTimer = setTimeout(() => {
            if (typedWord.length > 0 && typedWord !== targetWord) {
                triggerLessonFail("Spróbuj jeszcze raz!", "timeout");
            }
        }, ditMs * allowedMult);
    }
}

async function playDemoWord({ skipCountdown = false, preserveReceiveReveal = false } = {}) {
    if (isPlayingDemo) {
        if (lessonDirection && lessonDirection.value === "receive") receiveCountdownShown = false;
        stopDemoWord();
        return;
    }
    const textToPlay = lessonType.value === "free" ? typedWord : targetWord;
    if (!textToPlay) return;

    if (!skipCountdown && lessonDirection && lessonDirection.value === "receive" && !receiveCountdownShown) {
        if (receiveCountdownPromise) return;
        demoAbort = false;
        receiveCountdownShown = true;
        const countdownGeneration = ++receiveCountdownGeneration;
        const countdownPromise = (async () => {
            const overlay = document.getElementById("receive-countdown-modal");
            const countdownValue = document.getElementById("receive-countdown-value");
            if (overlay && countdownValue) {
                overlay.classList.add("open");
                overlay.setAttribute("aria-hidden", "false");
                try {
                    for (let seconds = 5; seconds > 0; seconds--) {
                        if (demoAbort || countdownGeneration !== receiveCountdownGeneration) break;
                        countdownValue.textContent = `Odsłuch za ${seconds}`;
                        await new Promise(resolve => setTimeout(resolve, 1000));
                    }
                } finally {
                    if (countdownGeneration === receiveCountdownGeneration) closeReceiveCountdown();
                }
            }
        })();
        receiveCountdownPromise = countdownPromise;
        await countdownPromise;
        if (receiveCountdownPromise === countdownPromise) receiveCountdownPromise = null;
        if (lessonDirection.value !== "receive" || demoAbort ||
            countdownGeneration !== receiveCountdownGeneration) return;
    }

    const isReceiveMode = lessonDirection && lessonDirection.value === "receive";
    const temporaryReceiveNoise = isReceiveMode && !receiveStarted;
    if (isReceiveMode) {
        clearReceiveRevealTimer();
        if (!preserveReceiveReveal) {
            receivePlaybackDone = false;
            receiveTextRevealed = false;
            if (receiveAnswerRow) receiveAnswerRow.style.display = "none";
        }
        updateLessonControlsUI();
        renderLesson();
    }

    isPlayingDemo = true; demoAbort = false; initAudio();
    if (playDemoBtn) {
        playDemoBtn.textContent = "Zatrzymaj";
        playDemoBtn.classList.remove("nav-btn"); playDemoBtn.classList.add("danger-btn");
    }
    if (temporaryReceiveNoise && typeof setReceiveNoisePlayback === "function") setReceiveNoisePlayback(true);
    try {
        await playMorseText(textToPlay, () => demoAbort);
    } finally {
        if (temporaryReceiveNoise && !receiveStarted && typeof setReceiveNoisePlayback === "function") {
            setReceiveNoisePlayback(false);
        }
    }
    if (!demoAbort && isReceiveMode) {
        const revealDelayMs = Number(receiveRevealDelaySlider.value) * 1000;
        if (!(preserveReceiveReveal && receiveTextRevealed)) {
            receivePlaybackDone = revealDelayMs === 0;
            receiveTextRevealed = revealDelayMs === 0;
        }
        updateLessonControlsUI();
        renderLesson();
        if (revealDelayMs > 0 && !(preserveReceiveReveal && receiveTextRevealed)) {
            clearReceiveRevealTimer();
            receiveRevealTimer = setTimeout(() => {
                receiveRevealTimer = null;
                if (lessonDirection.value === "receive" && !receiveChecked) {
                    receivePlaybackDone = true;
                    receiveTextRevealed = true;
                    updateLessonControlsUI();
                    renderLesson();
                }
            }, revealDelayMs);
        }
    }
    stopDemoWord();
}

function syncFreeModeButtons() {
    const isFree = lessonType.value === "free";
    const isReceive = lessonDirection && lessonDirection.value === "receive";
    const nextBtn = document.getElementById("lesson-next-btn");
    const resetBtn = document.getElementById("lesson-reset-btn");
    const statsResetBtn = document.getElementById("stats-reset-btn");
    const autoBtn = document.getElementById("toggle-auto-btn");
    if (playDemoBtn) playDemoBtn.style.display = isReceive ? "none" : "inline-flex";
    if (nextBtn) {
        nextBtn.textContent = isFree ? "Wyczyść" : "Następny";
        nextBtn.classList.toggle("m3-btn-destructive", isFree);
    }
    if (resetBtn) resetBtn.style.display = (isReceive && !isFree) ? "inline-flex" : "none";
    if (statsResetBtn) statsResetBtn.style.display = isFree ? "none" : "inline-flex";
    if (autoBtn) {
        // 🔧 Auto-QSO nie ma sensu w trybie swobodnym (brak wzoru do nadania)
        autoBtn.style.display = (isFree || isReceive) ? "none" : "inline-flex";
        // Jeśli Auto-QSO było aktywne, a przechodzimy do free — wyłącz je
        if (isFree && autoQsoActive) setAutoQsoMode(false);
    }
}

/* ============================================================
   🔧 AUTO-QSO — implementacja
   ============================================================ */
function setAutoStatus(text, cls) {
    autoStatusBar.textContent = text;
    autoStatusBar.className = "auto-status-bar " + (cls || "");
    if (!autoStatusBar.parentNode) {
        lessonBoxEl.parentNode.insertBefore(autoStatusBar, lessonBoxEl);
    }
}

function clearAutoStatus() {
    if (autoStatusBar.parentNode) autoStatusBar.remove();
}

function setAutoQsoMode(active) {
    autoQsoActive = active;
    document.body.classList.toggle("auto-qso-mode", active);
    const btn = document.getElementById("toggle-auto-btn");
    if (btn) {
        btn.textContent = active ? "Stop" : "Echo";
        btn.classList.toggle("danger-btn", active);
        btn.classList.toggle("nav-btn", !active);
    }
    if (!active) {
        clearAutoStatus();
        clearTimeout(autoQsoIdleTimer);
        clearTimeout(autoQsoErrorTimer);
        autoQsoErrorTimer = null;
        autoQsoGenerating = false;
        lessonGridEl.style.opacity = "1";
    }
}

async function autoQsoTxAndWait() {
    if (!autoQsoActive) return;
    autoQsoGenerating = true;

    // 1. Ukryj/pokaż tekst
    if (autoQsoShowText) lessonGridEl.style.opacity = "1";
    else lessonGridEl.style.opacity = "0.05";

    // 2. Nadaj wzór
    setAutoStatus("📡 System nadaje wzór…", "tx");
    if (typeof stopDemoWord === "function") stopDemoWord();
    await new Promise(r => setTimeout(r, 200));

    initAudio();
    await playMorseText(targetWord, () => !autoQsoActive);

    if (!autoQsoActive) return;

    // 3. Czekaj na odpowiedź
    if (!autoQsoShowText) lessonGridEl.style.opacity = "1";
    setAutoStatus("🎤 Twoja kolej — nadaj odpowiedź…", "rx");
    autoQsoGenerating = false;

    clearTimeout(autoQsoIdleTimer);
    autoQsoIdleTimer = setTimeout(() => {
        if (autoQsoActive && !autoQsoGenerating && typedWord.length === 0) {
            autoQsoTxAndWait();
        }
    }, 60000);
}

function autoQsoOnSuccess() {
    if (!autoQsoActive) return;
    clearTimeout(autoQsoIdleTimer);
    clearTimeout(autoQsoErrorTimer);
    autoQsoErrorTimer = null;
    setAutoStatus("✅ Dobrze! Następny wyraz…", "wait");
    setTimeout(() => {
        if (!autoQsoActive) return;
        nextLessonWord();
        // nextLessonWord() sam wywoła autoQsoTxAndWait() dzięki hakowi
    }, 1200);
}

function autoQsoOnError(skipCurrentWord = false) {
    if (!autoQsoActive) return;
    clearTimeout(autoQsoIdleTimer);
    clearTimeout(autoQsoErrorTimer);
    if (skipCurrentWord) {
        setAutoStatus("❌ 3 błędy — następne zadanie…", "wait");
        autoQsoErrorTimer = setTimeout(() => {
            autoQsoErrorTimer = null;
            if (!autoQsoActive) return;
            nextLessonWord();
        }, 1500);
    } else if (autoQsoRepeatOnError) {
        setAutoStatus("❌ Błąd — powtarzam ten sam wyraz…", "wait");
        autoQsoErrorTimer = setTimeout(() => {
            autoQsoErrorTimer = null;
            if (!autoQsoActive) return;
            typedWord = ""; symbolBuf = "";
            renderLesson();
            autoQsoTxAndWait();
        }, 1500);
    } else {
        setAutoStatus("❌ Błąd — następny wyraz…", "wait");
        autoQsoErrorTimer = setTimeout(() => {
            autoQsoErrorTimer = null;
            if (!autoQsoActive) return;
            nextLessonWord();
            // nextLessonWord() sam wywoła autoQsoTxAndWait()
        }, 1500);
    }
}

// Podłącz przyciski modala
const autoBtn = document.getElementById("toggle-auto-btn");
const autoModal = document.getElementById("auto-modal");
if (autoBtn) {
    autoBtn.addEventListener("click", () => {
        if (autoQsoActive) { setAutoQsoMode(false); return; }
        autoModal.classList.add("open");
        autoModal.setAttribute("aria-hidden", "false");
    });
}

if (autoModal) {
    document.getElementById("auto-cancel").addEventListener("click", () => {
        autoModal.classList.remove("open");
        autoModal.setAttribute("aria-hidden", "true");
    });

    document.getElementById("auto-start").addEventListener("click", () => {
        autoQsoRepeatOnError = document.getElementById("auto-repeat-on-error").checked;
        autoQsoShowText = document.getElementById("auto-show-text").checked;
        autoQsoPlayFirst = document.getElementById("auto-play-first").checked;

        autoModal.classList.remove("open");
        autoModal.setAttribute("aria-hidden", "true");

        setAutoQsoMode(true);
        typedWord = ""; symbolBuf = "";
        renderLesson();

        if (autoQsoPlayFirst) {
            setTimeout(() => autoQsoTxAndWait(), 400);
        } else {
            setAutoStatus("🎤 Twoja kolej — nadaj odpowiedź…", "rx");
        }
    });

    autoModal.addEventListener("click", (e) => {
        if (e.target === autoModal) {
            autoModal.classList.remove("open");
            autoModal.setAttribute("aria-hidden", "true");
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && autoModal.classList.contains("open")) {
            autoModal.classList.remove("open");
            autoModal.setAttribute("aria-hidden", "true");
        }
    });
}

/* ============================================================
   🔧 Przyciski z potwierdzeniem
   ============================================================ */
const statsResetBtn = document.getElementById("stats-reset-btn");
if (statsResetBtn) {
    statsResetBtn.addEventListener("click", async () => {
        if (passedCount === 0 && errorCount === 0) {
            lessonMsgEl.style.color = "#9aa3b0";
            lessonMsgEl.textContent = "Liczniki są już wyzerowane.";
            setTimeout(() => {
                if (lessonMsgEl.textContent === "Liczniki są już wyzerowane.") lessonMsgEl.textContent = "";
            }, 1800);
            return;
        }

        const ok = await showConfirm({
            title: "Zerować liczniki?",
            msg: `Zaliczone: ${passedCount} | Błędy: ${errorCount}\n\nTej operacji nie można cofnąć.`,
            okText: "Tak, zeruj",
            cancelText: "Anuluj",
            icon: "↻",
            danger: true
        });
        if (!ok) return;

        passedCount = 0;
        errorCount = 0;
        lessonMsgEl.textContent = "";
        renderLesson();
    });
}

lessonType.addEventListener("change", () => {
    if (lessonType.value === "free" && lessonDirection && lessonDirection.value === "receive") {
        lessonDirection.value = "send";
        receiveStarted = false;
        if (typeof setReceiveNoisePlayback === "function") setReceiveNoisePlayback(false);
        cancelReceiveCountdown(true);
    }
    updateLessonControlsUI();
    syncFreeModeButtons();
    lessonMsgEl.textContent = "";
    nextLessonWord(true);
});
if (lessonDirection) lessonDirection.addEventListener("change", () => {
    receiveStarted = false;
    if (typeof setReceiveNoisePlayback === "function") setReceiveNoisePlayback(false);
    cancelReceiveCountdown(true);
    updateLessonControlsUI();
    syncFreeModeButtons();
    lessonMsgEl.textContent = "";
    nextLessonWord(true, false);
});
lessonLen.addEventListener("change", () => { updateLessonControlsUI(); lessonMsgEl.textContent = ""; nextLessonWord(true); });
for (const selector of [shortcutsCategory, shortcutsFrequency]) {
    selector.addEventListener("change", () => {
        updateLessonControlsUI();
        lessonMsgEl.textContent = "";
        nextLessonWord(true);
    });
}
if (callsignSuffix) callsignSuffix.addEventListener("change", () => { updateLessonControlsUI(); lessonMsgEl.textContent = ""; nextLessonWord(true); });
fileOrder.addEventListener("change", () => { customWordIdx = 0; lessonMsgEl.textContent = ""; nextLessonWord(true); });
if (kochStage) kochStage.addEventListener("change", () => { updateLessonControlsUI(); lessonMsgEl.textContent = ""; nextLessonWord(true); });
if (kochScope) kochScope.addEventListener("change", () => { updateLessonControlsUI(); lessonMsgEl.textContent = ""; nextLessonWord(true); });
document.getElementById("lesson-next-btn").addEventListener("click", () => { lessonMsgEl.textContent = ""; nextLessonWord(true); });

document.getElementById("lesson-reset-btn").addEventListener("click", async () => {
    if (lessonDirection && lessonDirection.value === "receive") {
        cancelReceiveCountdown(true);
        clearReceiveRevealTimer();
        stopDemoWord(); clearTimeout(lessonGapTimer);
        lessonMsgEl.style.color = "";
        lessonMsgEl.textContent = "";
        renderLesson();
        if (receiveStarted) setTimeout(() => playDemoWord({
            skipCountdown: true,
            preserveReceiveReveal: true
        }), 350);
        return;
    }

    if (typedWord.length === 0) {
        stopDemoWord(); clearTimeout(lessonGapTimer);
        lessonMsgEl.style.color = "";
        lessonMsgEl.textContent = "";
        symbolBuf = "";
        renderLesson();
        return;
    }

    const ok = await showConfirm({
        title: "Powtórzyć bieżący?",
        msg: "Wpisany tekst zostanie utracony. Kontynuować?",
        okText: "Tak, powtórz",
        cancelText: "Anuluj",
        icon: "↺",
        danger: true
    });
    if (!ok) return;

    stopDemoWord(); clearTimeout(lessonGapTimer);
    lessonMsgEl.style.color = "";
    typedWord = ""; symbolBuf = ""; lessonMsgEl.textContent = "";
    receiveChecked = false;
    receivePlaybackDone = false;
    if (receiveAnswerRow) receiveAnswerRow.style.display = "none";
    renderLesson();
    if (lessonDirection && lessonDirection.value === "receive" && receiveStarted) setTimeout(() => playDemoWord(), 350);
});

if (playDemoBtn) playDemoBtn.addEventListener("click", () => playDemoWord({
    skipCountdown: lessonDirection && lessonDirection.value === "receive"
}));
if (receiveStartBtn) receiveStartBtn.addEventListener("click", () => {
    if (!lessonDirection || lessonDirection.value !== "receive") return;
    if (receiveStarted) stopReceiveSession();
    else startReceiveSession();
});
if (receiveGoodBtn) receiveGoodBtn.addEventListener("click", () => confirmReceiveAnswer(true));
if (receiveBadBtn) receiveBadBtn.addEventListener("click", () => confirmReceiveAnswer(false));
document.addEventListener("keydown", (event) => {
    if (event.key === "Enter" &&
        lessonDirection && lessonDirection.value === "receive" &&
        receivePlaybackDone && !receiveChecked) {
        event.preventDefault();
        confirmReceiveAnswer(true);
    }
});
updateLessonControlsUI();
syncFreeModeButtons();