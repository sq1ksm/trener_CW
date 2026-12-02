// Dane i ustawienia trybów lekcji.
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
const qsoType = document.getElementById("qso-type");
const qsoTypeWrap = document.getElementById("qso-type-wrap");
const qsoWork = document.getElementById("qso-work");
const qsoWorkWrap = document.getElementById("qso-work-wrap");
const lessonTypeWrap = document.getElementById("lesson-type-wrap");
const receiveStartBtn = document.getElementById("receive-start-btn");
const receiveAnswerRow = document.getElementById("receive-answer-row");
const receiveGoodBtn = document.getElementById("receive-good-btn");
const receiveBadBtn = document.getElementById("receive-bad-btn");
const callsignSuffixWrap = document.getElementById("callsign-suffix-wrap"), callsignSuffix = document.getElementById("callsign-suffix");
const fileControls = document.getElementById("file-controls"), fileUploadBtn = document.getElementById("file-upload-btn"), filePasteBtn = document.getElementById("file-paste-btn"), fileInput = document.getElementById("lesson-file-input");
const fileOrderWrap = document.getElementById("file-order-wrap"), fileOrder = document.getElementById("file-order");
const fileInfo = document.getElementById("file-info"), lessonLegend = document.getElementById("lesson-legend");
const lessonBoxEl = document.getElementById("lesson-box"), lessonGridEl = document.getElementById("lesson-grid"), lessonMsgEl = document.getElementById("lesson-msg"), lessonStatsEl = document.getElementById("lesson-stats");
const playDemoBtn = document.getElementById("lesson-play-btn");
const echoBtn = document.getElementById("echo-btn");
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
const RECEIVE_NAMES = new Array(
    "JAN", "PIOTR", "KRZYSZTOF", "ANDRZEJ", "TOMASZ", "PAWEL", "MICHAEL", "JOHN",
    "DAVID", "ROBERT", "MARK", "PETER", "HANS", "KARL", "FRANK", "MIKE",
    "ANNA", "MARIA", "KRYSTYNA", "AGNIESZKA", "EWA", "MAGDALENA", "JULIA",
    "SARAH", "EMMA", "HELEN", "ELIZABETH", "LINDA", "MARY", "CLAIRE"
);
const RECEIVE_QTH = new Array(
    "WARSZAWA", "KRAKOW", "GDANSK", "WROCLAW", "POZNAN", "LODZ", "SZCZECIN",
    "BYDGOSZCZ", "LUBLIN", "KATOWICE", "KOSTRZYN", "TORUN", "BIALYSTOK",
    "RZESZOW", "OLSZTYN", "BERLIN", "LONDON", "PARIS", "MADRID", "ROMA",
    "VIENNA", "PRAGUE", "BRNO", "OSLO", "STOCKHOLM", "HELSINKI", "ZURICH",
    "BRUSSELS", "AMSTERDAM", "DUBLIN"
);
const RECEIVE_LOCATORS = new Array(
    "JO91", "JO92", "JO93", "JO72", "JO73", "JO81", "JO82", "JO94", "JO95",
    "KO11", "KO02", "KP20", "JO60", "JN58", "JO31", "JN39", "JO70", "JO80",
    "IO91", "IO82", "IN98", "JN68", "JN49", "JO59", "KO20", "KP10", "JN76",
    "JN77", "JN86", "JN87"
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
let qsoSession = null;
let qsoRestartTimer = null;
let lessonStarted = false;

function isLessonStarted() {
    if (isInteractiveQsoDirection()) {
        return isReceiveStageActive() ? receiveStarted : lessonStarted;
    }
    return isReceiveStageActive() ? receiveStarted : lessonStarted;
}

function isInteractiveQsoDirection() {
    return lessonDirection && lessonDirection.value === "qso";
}

function getQsoSessionMode() {
    if (!isInteractiveQsoDirection()) return null;
    return qsoType && qsoType.value === "listen" ? "qso-listen" : "qso-call";
}

function getQsoWorkMode() {
    return qsoWork ? qsoWork.value : "normal";
}

// Odliczanie odbioru i przewijanie QSO.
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

let echoActive = false, echoPending = false, echoRevealPending = false, echoGeneration = 0;
let echoRevealTimer = null, echoRevealResolve = null;

// Dane operatora do treści QSO.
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

// Odtwarzanie i przygotowanie tekstu CW.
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
    const dit = Math.round(1200 / getEffectivePlaybackWpm());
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

// Aktualizacja opcji wybranego trybu.
function updateLessonControlsUI() {
    let mode = lessonType.value;
    const isReceive = isReceiveStageActive();
    const isInteractiveQso = isInteractiveQsoDirection();
    if (isInteractiveQso && !qsoSession && targetWord !== "") {
        targetWord = "";
        typedWord = "";
        symbolBuf = "";
    }
    const freeOption = lessonType.querySelector('option[value="free"]');

    if (freeOption) {
        freeOption.hidden = isReceive;
        freeOption.disabled = isReceive;
    }
    if (isReceive && mode === "free") {
        mode = "callsign";
        lessonType.value = mode;
    }

    const isFile = !isInteractiveQso && mode === "file";
    const isQso = !isInteractiveQso && mode === "qso";
    const isKoch = !isInteractiveQso && mode === "koch";
    const isFree = !isInteractiveQso && mode === "free";
    const isCallsign = !isInteractiveQso && mode === "callsign";
    const isShortcuts = !isInteractiveQso && mode === "shortcuts";
    if (receiveStartBtn) {
        if (isInteractiveQsoDirection()) {
            setElementDisplay(receiveStartBtn, "flex");
            if (qsoSession) {
                receiveStartBtn.textContent = "Stop";
                receiveStartBtn.setAttribute("aria-pressed", "true");
                receiveStartBtn.classList.add("m3-btn-destructive");
            } else {
                receiveStartBtn.textContent = "Start";
                receiveStartBtn.setAttribute("aria-pressed", "false");
                receiveStartBtn.classList.remove("m3-btn-destructive");
            }
        } else {
            const receiveActive = isReceive && receiveStarted;
            setElementDisplay(receiveStartBtn, isReceive ? "inline-flex" : "none");
            receiveStartBtn.textContent = receiveActive ? "Stop" : "Start";
            receiveStartBtn.setAttribute("aria-pressed", String(receiveActive));
            receiveStartBtn.classList.toggle("m3-btn-destructive", receiveActive);
        }
    }

    if (lessonLen) {
        const prevVal = lessonLen.value;
        const lengths = isCallsign ? new Array(3, 4, 5, 6, 8) : new Array(1, 2, 3, 4, 5, 6, 8, 10);
        lessonLen.innerHTML = lengths.map(v => `<option value="${v}">${v}</option>`).join("");
        lessonLen.value = lengths.includes(Number(prevVal)) ? prevVal : (isCallsign ? "6" : "3");
    }

    setElementDisplay(qsoTypeWrap, isInteractiveQso ? "flex" : "none");
    setElementDisplay(qsoWorkWrap, isInteractiveQso ? "flex" : "none");
    setElementDisplay(lessonTypeWrap, isInteractiveQso ? "none" : "flex");
    setElementDisplay(lessonLenWrap, (isFile || isQso || isInteractiveQso || isFree || isShortcuts) ? "none" : "flex");
    setElementDisplay(callsignSuffixWrap, isCallsign ? "flex" : "none");
    setElementDisplay(fileOrderWrap, isFile ? "flex" : "none");
    setElementDisplay(shortcutsCategoryWrap, isShortcuts ? "flex" : "none");
    setElementDisplay(shortcutsFrequencyWrap, isShortcuts ? "flex" : "none");
    setElementDisplay(fileControls, isFile ? "flex" : "none");
    setElementDisplay(kochControls, isKoch ? "flex" : "none");
    setElementDisplay(receiveAnswerRow, (isReceive && !isInteractiveQso) ? "flex" : "none");
    if (receiveAnswerRow) {
        const showButtons = isReceive && !isInteractiveQso && receivePlaybackDone && !receiveChecked;
        setElementDisplay(receiveAnswerRow, showButtons ? "flex" : "none");
    }

    if (isFree) lessonLegend.textContent = "Swobodne nadawanie — dekoder CW na żywo";
    else if (isFile) lessonLegend.textContent = "Lekcja telegrafii — własna lista z pliku";
    else if (isQso) {
        lessonLegend.textContent = isReceive
            ? "Lekcja telegrafii — krótkie łączności QSO (losowe znaki)"
            : `Lekcja telegrafii — krótkie łączności QSO (${getMyCall()})`;
    }
    else if (isInteractiveQso) {
        lessonLegend.textContent = qsoType && qsoType.value === "listen"
            ? "QSO — Odpowiedz: odpowiedz na wywołanie i prowadź podstawową łączność."
            : "QSO — Zawołanie: rozpocznij CQ i prowadź podstawową łączność.";
    }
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
// Generowanie treści lekcji.
function randChar(str) { return str[Math.floor(Math.random() * str.length)]; }
function randItem(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function generateCallsign(len) {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", digits = "0123456789";
    if (len <= 3) return randItem(CALLSIGN_PREFIXES_1) + randChar(digits) + (len === 3 ? randChar(letters) : "");
    if (len === 4) return randItem(CALLSIGN_PREFIXES_2) + randChar(digits) + randChar(letters);
    const base = randItem(CALLSIGN_PREFIXES_2) + randChar(digits);
    return base + Array.from({ length: len - base.length }, () => randChar(letters)).join("");
}

function generateQsoPhrase(isReceiveMode = false) {
    const ownCall = getMyCall();
    let me = ownCall;
    let dx = generateCallsign(Math.random() < 0.35 ? 5 : 6);
    let phraseName = getMyName();
    let phraseQth = getMyQth();
    let phraseLoc = getMyLocator();
    if (isReceiveMode) {
        do {
            dx = generateCallsign(Math.random() < 0.35 ? 5 : 6);
        } while (dx === ownCall);
        phraseName = randItem(RECEIVE_NAMES);
        phraseQth = randItem(RECEIVE_QTH);
        phraseLoc = randItem(RECEIVE_LOCATORS);
    }
    const rst = randItem(new Array("599", "579", "589", "559"));
    const nr = String(Math.floor(Math.random() * 199) + 1).padStart(3, "0");

    const txNames = new Array("JAN", "ANNA", "PIOTR", "MARIA", "KRZYSZTOF", "TOMASZ", "AGNIESZKA", "MAREK");
    const txQth = new Array("WARSZAWA", "KRAKOW", "GDANSK", "WROCLAW", "POZNAN", "LODZ", "SZCZECIN", "BYDGOSZCZ", "LUBLIN", "KATOWICE");
    const txLoc = new Array("JO91", "KN09", "JO94", "JO81", "JO82", "JO91", "JO73", "JO93", "KO11", "JO90");
    const dxName = randItem(isReceiveMode ? RECEIVE_NAMES : txNames);
    const dxQth = randItem(isReceiveMode ? RECEIVE_QTH : txQth);
    const dxLoc = randItem(isReceiveMode ? RECEIVE_LOCATORS : txLoc);

    const templates = isReceiveMode
        ? new Array(
            `CQ CQ DE ${dx} ${dx} K`,
            `CQ TEST ${dx} ${dx} TEST`,
            `CQ SOTA ${dx}/P ${dx}/P K`,
            `CQ POTA ${dx}/P ${dx}/P K`,
            `${ownCall} DE ${dx} ${dx} <KN>`,
            `${ownCall} UR ${rst} ${rst} <KN>`,
            `${ownCall} DE ${dx} UR ${rst} ${rst} BK`,
            `${ownCall} TU ${rst} ${nr} ${dx}`,
            `R R TU 73 DE ${dx} <AR> <SK>`,
            `${ownCall} GE TNX FER QSO 73 DE ${dx} <AR>`,
            `${ownCall} DE ${dx} NAME ${phraseName} QTH ${phraseQth} <KN>`,
            `NAME IS ${phraseName} ${phraseName} QTH IS ${phraseQth} ${phraseQth} <KN>`,
            `QTH ${phraseQth} ${phraseQth} LOC ${phraseLoc} ${phraseLoc} <KN>`,
            `TNX ${dxName} QTH ${dxQth} 73 DE ${dx} <AR>`,
            `R R TU ${dxName} QTH ${dxQth} 73 DE ${dx} <SK>`,
            `R R MY ${dxQth} ${dxQth} LOC ${dxLoc} ${dxLoc} 73 DE ${dx} <SK>`,
            `QSL VIA BUREAU 73 DE ${dx} <SK>`
        )
        : new Array(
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
            `${dx} DE ${me} NAME ${phraseName} QTH ${phraseQth} <KN>`,
            `NAME IS ${phraseName} ${phraseName} QTH IS ${phraseQth} ${phraseQth} <KN>`,
            `QTH ${phraseQth} ${phraseQth} LOC ${phraseLoc} ${phraseLoc} <KN>`,
            `TNX ${dxName} QTH ${dxQth} 73 DE ${me} <AR>`,
            `R R TU ${dxName} QTH ${dxQth} 73 DE ${me} <SK>`,
            `R R MY ${dxQth} ${dxQth} LOC ${dxLoc} ${dxLoc} 73 DE ${me} <SK>`,
            `QSL VIA BUREAU 73 DE ${me} <SK>`
        );
    return randItem(templates);
}

function generateQsoRst() {
    const readability = String(Math.floor(Math.random() * 5) + 1);
    const strength = String(Math.floor(Math.random() * 9) + 1);
    const tone = Math.random() < 0.2 ? "N" : String(Math.floor(Math.random() * 9) + 1);
    return readability + strength + tone;
}

function clearQsoRestartTimer() {
    if (qsoRestartTimer !== null) {
        clearTimeout(qsoRestartTimer);
        qsoRestartTimer = null;
    }
}

function createQsoSession(mode) {
    clearQsoRestartTimer();
    const dx = generateCallsign(Math.random() < 0.35 ? 5 : 6);
    qsoSession = {
        mode,
        work: getQsoWorkMode(),
        stage: 0,
        dx,
        dxRst: generateQsoRst(),
        ownRst: generateQsoRst(),
        dxNr: String(Math.floor(Math.random() * 999) + 1).padStart(3, "0"),
        ownNr: String(Math.floor(Math.random() * 999) + 1).padStart(3, "0"),
        dxName: randItem(RECEIVE_NAMES),
        dxQth: randItem(RECEIVE_QTH),
        dxLoc: randItem(RECEIVE_LOCATORS)
    };
}

function getQsoSessionStages() {
    if (!qsoSession) return [];
    const ownCall = getMyCall();
    const ownName = getMyName();
    const ownQth = getMyQth();
    const ownLoc = getMyLocator();
    const sotaOwnCall = `${ownCall.replace(/\/P$/i, "")}/P`;
    const { dx, dxRst, ownRst, dxNr, ownNr, dxName, dxQth, dxLoc } = qsoSession;
    const work = qsoSession.work || "normal";

    if (work === "dx") {
        if (qsoSession.mode === "qso-call") {
            return [
                { receive: false, text: `CQ DX CQ DX DE ${ownCall} ${ownCall} K` },
                { receive: true, text: dx },
                { receive: false, text: `${dx} DE ${ownCall} UR ${dxRst} ${dxRst} BK` },
                { receive: true, text: `${ownCall} DE ${dx} RR ${ownRst} ${ownRst} BK` },
                { receive: false, text: `${dx} DE ${ownCall} RR TNX FER QSO 73 SK` },
                { receive: true, text: `${ownCall} DE ${dx} TU 73 SK` }
            ];
        }
        return [
            { receive: true, text: `CQ DX CQ DX DE ${dx} ${dx} K` },
            { receive: false, text: ownCall },
            { receive: true, text: `${ownCall} DE ${dx} UR ${ownRst} ${ownRst} BK` },
            { receive: false, text: `${dx} DE ${ownCall} RR ${dxRst} ${dxRst} BK` },
            { receive: true, text: `${ownCall} DE ${dx} RR TNX QSO 73 SK` }
        ];
    }

    if (work === "sota") {
        if (qsoSession.mode === "qso-call") {
            return [
                { receive: false, text: `CQ SOTA DE ${sotaOwnCall} K` },
                { receive: true, text: dx },
                { receive: false, text: `${dx} DE ${sotaOwnCall} ${dxRst} BK` },
                { receive: true, text: `R ${ownRst} BK TU` },
                { receive: false, text: `73` }
            ];
        }
        return [
            { receive: true, text: `CQ SOTA DE ${dx}/P K` },
            { receive: false, text: ownCall },
            { receive: true, text: `${ownCall} DE ${dx}/P ${dxRst} BK` },
            { receive: false, text: `R ${ownRst} BK TU` },
            { receive: true, text: `73` }
        ];
    }

    if (work === "contest") {
        if (qsoSession.mode === "qso-call") {
            return [
                { receive: false, text: `CQ TEST DE ${ownCall}` },
                { receive: true, text: dx },
                { receive: false, text: `${dx} 599 ${dxNr}` },
                { receive: true, text: `R 599 ${ownNr}` },
                { receive: false, text: `TU` }
            ];
        }
        return [
            { receive: true, text: `CQ TEST DE ${dx}` },
            { receive: false, text: ownCall },
            { receive: true, text: `${ownCall} 599 ${ownNr}` },
            { receive: false, text: `R 599 ${dxNr}` },
            { receive: true, text: `TU` }
        ];
    }

    if (qsoSession.mode === "qso-call") {
        return [
            { receive: false, text: `CQ CQ DE ${ownCall} ${ownCall} K` },
            { receive: true, text: dx },
            { receive: false, text: `${dx} DE ${ownCall} UR ${dxRst} ${dxRst} KN` },
            { receive: true, text: `${ownCall} DE ${dx} R ${ownRst} ${ownRst} KN` },
            { receive: false, text: `${dx} DE ${ownCall} R NAME ${ownName} QTH ${ownQth} LOC ${ownLoc} KN` },
            { receive: true, text: `${ownCall} DE ${dx} R NAME ${dxName} QTH ${dxQth} LOC ${dxLoc} KN` },
            { receive: false, text: `${dx} DE ${ownCall} R R TU 73 SK` }
        ];
    }

    return [
        { receive: true, text: `CQ CQ DE ${dx} ${dx} K` },
        { receive: false, text: ownCall },
        { receive: true, text: `${ownCall} DE ${dx} UR ${dxRst} ${dxRst} KN` },
        { receive: false, text: `${dx} DE ${ownCall} R ${ownRst} ${ownRst} KN` },
        { receive: true, text: `${ownCall} DE ${dx} R NAME ${dxName} QTH ${dxQth} LOC ${dxLoc} KN` },
        { receive: false, text: `${dx} DE ${ownCall} R NAME ${ownName} QTH ${ownQth} LOC ${ownLoc} KN` },
        { receive: true, text: `${ownCall} DE ${dx} R R TU 73 SK` }
    ];
}

function applyQsoSessionStage(autoPlay = true) {
    if (!qsoSession) return;
    const stages = getQsoSessionStages();
    if (qsoSession.stage >= stages.length) {
        const shouldRestartCall = qsoSession.mode === "qso-call";
        qsoSession = null;
        lessonStarted = false;
        receiveStarted = false;
        targetWord = "";
        typedWord = "";
        symbolBuf = "";
        receiveChecked = false;
        receivePlaybackDone = false;
        receiveTextRevealed = false;
        stopDemoWord();
        lessonMsgEl.style.color = "#00e676";
        lessonMsgEl.textContent = "QSO zakończone!";
        setElementDisplay(receiveAnswerRow, "none");
        updateLessonControlsUI();
        syncFreeModeButtons();
        renderLesson();
        if (shouldRestartCall) {
            qsoRestartTimer = setTimeout(() => {
                qsoRestartTimer = null;
                if (!isInteractiveQsoDirection() || getQsoSessionMode() !== "qso-call" || qsoSession) return;
                createQsoSession("qso-call");
                lessonStarted = true;
                applyQsoSessionStage(true);
            }, 2000);
        }
        return;
    }

    const stage = stages[qsoSession.stage];
    resetQsoScroll();
    lessonGridEl.scrollLeft = 0;
    lessonGridEl.innerHTML = "";
    lessonGridEl.classList.remove("qso-mode", "spaced-word-mode", "scrolling-qso", "interactive-qso", "compact-word", "long-word");
    lessonMsgEl.textContent = "";
    lessonMsgEl.style.color = "";
    targetWord = stage.text;
    typedWord = "";
    symbolBuf = "";
    if (isInteractiveQsoDirection()) {
        receiveStarted = stage.receive;
        lessonStarted = !stage.receive ? false : lessonStarted;
    }
    receiveChecked = false;
    receivePlaybackDone = stage.receive && isInteractiveQsoDirection();
    receiveTextRevealed = false;
    updateLessonControlsUI();
    syncFreeModeButtons();
    renderLesson();

    if (autoPlay && stage.receive) {
        stopDemoWord();
        receiveStarted = true;
        receivePlaybackDone = false;
        receiveTextRevealed = false;
        setElementDisplay(receiveAnswerRow, "none");
        updateLessonControlsUI();
        renderLesson();
        setTimeout(() => {
            if (qsoSession && isReceiveStageActive()) {
                playDemoWord({ skipCountdown: true });
            }
        }, 20);
    }
}

function advanceQsoSession() {
    if (!qsoSession) return;
    if (receiveNextWordTimer !== null) {
        clearTimeout(receiveNextWordTimer);
        receiveNextWordTimer = null;
    }
    clearTimeout(lessonGapTimer);
    lessonGridEl.innerHTML = "";
    lessonMsgEl.textContent = "";
    lessonMsgEl.style.color = "";
    qsoSession.stage++;
    applyQsoSessionStage(true);
}

function isCurrentQsoStageReceive() {
    if (!qsoSession) return false;
    const stages = getQsoSessionStages();
    return Boolean(stages[qsoSession.stage] && stages[qsoSession.stage].receive);
}

function getCurrentQsoContext() {
    if (!isInteractiveQsoDirection() || !qsoSession) return "";
    const stages = getQsoSessionStages();
    const previousStage = stages[qsoSession.stage - 1];
    return previousStage ? previousStage.text : "";
}

function isReceiveStageActive() {
    return isInteractiveQsoDirection()
        ? isCurrentQsoStageReceive()
        : Boolean(lessonDirection && lessonDirection.value === "receive");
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
        if (fileOrder.value === "seq") {
            const word = customWords[customWordIdx % customWords.length];
            fileInfo.textContent = `Pozycja ${(customWordIdx % customWords.length) + 1} / ${customWords.length}`;
            customWordIdx++;
            return word;
        }
        return randItem(customWords);
    }
    if (isInteractiveQsoDirection()) {
        const qsoMode = getQsoSessionMode();
        if (!qsoSession || qsoSession.mode !== qsoMode) createQsoSession(qsoMode);
        const stages = getQsoSessionStages();
        const stage = stages[qsoSession.stage] || stages[0];
        return stage.text;
    }
    if (mode === "koch") return generateKochWord(len);
    if (mode === "qso") {
        const isReceiveMode = isReceiveStageActive();
        return generateQsoPhrase(isReceiveMode);
    }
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

// Wyświetlanie treści i wyników lekcji.
function renderLesson() {
    if (isReceiveStageActive()) {
        resetQsoScroll();
        lessonGridEl.classList.remove("qso-mode", "spaced-word-mode", "long-word", "scrolling-qso", "compact-word", "qso-overflow");
        lessonGridEl.classList.add("receive-mode");
        lessonGridEl.style.removeProperty("--cols");
        lessonGridEl.innerHTML = "";
        if (!isInteractiveQsoDirection()) {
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
        }
        const total = passedCount + errorCount;
        const percent = total === 0 ? 0 : Math.round((passedCount / total) * 100);
        lessonStatsEl.textContent = `Zaliczone: ${passedCount} | Błędy: ${errorCount} | Skuteczność: ${percent}%`;
        return;
    }

    if (lessonType.value === "free") {
        resetQsoScroll();
        lessonGridEl.classList.remove("receive-mode");
        lessonGridEl.classList.remove("spaced-word-mode", "long-word", "scrolling-qso", "interactive-qso", "compact-word", "qso-overflow");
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
    const isScrollingQso = lessonType.value === "qso" || isInteractiveQsoDirection();
    if (!isScrollingQso || typedTokens.length === 0) resetQsoScroll();
    lessonGridEl.classList.remove("spaced-word-mode", "long-word", "scrolling-qso", "compact-word", "qso-overflow");
    lessonGridEl.classList.toggle("interactive-qso", isInteractiveQsoDirection());
    lessonGridEl.innerHTML = "";

    if (isInteractiveQsoDirection()) {
        const context = getCurrentQsoContext();
        if (context) {
            const contextLabel = document.createElement("div");
            contextLabel.className = "qso-context";
            contextLabel.textContent = context;
            lessonGridEl.appendChild(contextLabel);
        }
    }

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
                const overflows = line.scrollWidth > lessonGridEl.clientWidth + 1;
                lessonGridEl.classList.toggle("qso-overflow", overflows);
                if (overflows) {
                    let activeWordIndex = words.findIndex(indices => typedTokens.length <= indices[indices.length - 1]);
                    if (activeWordIndex < 0) activeWordIndex = words.length - 1;
                    const activeWord = wordRows[activeWordIndex];
                    const offset = activeWord.getBoundingClientRect().left
                        - lessonGridEl.getBoundingClientRect().left + lessonGridEl.scrollLeft;
                    scrollQsoTo(offset);
                } else {
                    resetQsoScroll();
                }
            }
        }
    } else {
        lessonGridEl.classList.remove("qso-mode");
        lessonGridEl.style.setProperty("--cols", Math.max(1, targetTokens.length));
        lessonGridEl.classList.toggle("compact-word", targetTokens.length <= 7);
        lessonGridEl.classList.toggle("long-word", targetTokens.length > 7);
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

// Sprawdzanie odpowiedzi w trybie odbioru.
function confirmReceiveAnswer(correct) {
    if (!isReceiveStageActive() ||
        !receivePlaybackDone || receiveChecked) return;
    receiveChecked = true;
    receiveTextRevealed = true;
    clearReceiveRevealTimer();
    lessonMsgEl.textContent = "";
    setElementDisplay(receiveAnswerRow, "none");
    if (correct) {
        passedCount++;
        flashBox("flash-ok");
        if (typeof playFeedback === "function") playFeedback(true);
        applySuccessfulExerciseVariation();
        lessonMsgEl.style.color = "#00e676";
    } else {
        errorCount++;
        flashBox("flash-err");
        if (typeof playFeedback === "function") playFeedback(false);
        lessonMsgEl.style.color = "#ff5252";
    }
    if (isInteractiveQsoDirection() && qsoSession) {
        advanceQsoSession();
    } else {
        nextLessonWord();
    }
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
        !isReceiveStageActive() &&
        currentWordErrorCount >= Number(skipAfterErrorsSlider ? skipAfterErrorsSlider.value : 3);
    if (skipCurrentWord) nextLessonWord();
    else if (echoActive) {
        cancelEchoAttempt();
        lessonGridEl.classList.remove("echo-hidden");
        playEchoAttempt();
    }
}

// Sterowanie odbiorem i zmianą zadania.
function stopDemoWord() {
    demoAbort = true; isPlayingDemo = false; toneOff();
    if (typeof setReceiveQsbPlayback === "function") setReceiveQsbPlayback(false);
    if (typeof setReceiveCracklePlayback === "function") setReceiveCracklePlayback(false);
    if (typeof setReceiveQrmPlayback === "function") setReceiveQrmPlayback(false);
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
        setElementDisplay(receiveAnswerRow, "none");
    }
    updateLessonControlsUI();
    syncFreeModeButtons();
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
    syncFreeModeButtons();
    initAudio();
    if (typeof setReceiveNoisePlayback === "function") setReceiveNoisePlayback(true);
    playDemoWord();
}

function nextLessonWord(restartReceiveCountdown = false, autoStartReceive = true, skipReceiveCountdown = true) {
    const continueEcho = echoActive && lessonDirection && lessonDirection.value === "send" &&
        lessonType.value !== "free";
    if (continueEcho) cancelEchoAttempt();
    else stopEchoSession();
    if (receiveNextWordTimer !== null) {
        clearTimeout(receiveNextWordTimer);
        receiveNextWordTimer = null;
    }
    if (receiveCountdownPromise) cancelReceiveCountdown();
    clearReceiveRevealTimer();
    stopDemoWord(); clearTimeout(lessonGapTimer);
    currentWordErrorCount = 0;
    lessonMsgEl.style.color = "";
    if (isInteractiveQsoDirection()) {
        const qsoMode = getQsoSessionMode();
        if (!qsoSession || qsoSession.mode !== qsoMode) createQsoSession(qsoMode);
    }
    targetWord = generateLessonWord(); typedWord = ""; symbolBuf = "";
    if (restartReceiveCountdown) receiveCountdownShown = false;
    receiveChecked = false;
    receivePlaybackDone = false;
    receiveTextRevealed = false;
    setElementDisplay(receiveAnswerRow, "none");
    updateLessonControlsUI();
    renderLesson();
    if (continueEcho) {
        lessonGridEl.classList.add("echo-hidden");
        syncEchoControls();
        setTimeout(() => {
            if (echoActive && targetWord) playEchoAttempt();
        }, 0);
    }
    if (autoStartReceive && receiveStarted && isReceiveStageActive()) {
        setTimeout(() => {
            if (receiveStarted && !receiveChecked && targetWord) {
                playDemoWord({ skipCountdown: skipReceiveCountdown });
            }
        }, 350);
    }
}

// Sprawdzanie nadawanych odpowiedzi.
function checkLessonLetter(letter) {
    document.dispatchEvent(new CustomEvent("cwActivity"));
    if (isReceiveStageActive()) return;
    if (echoPending) return;
    if (isInteractiveQsoDirection() && !qsoSession) {
        createQsoSession(getQsoSessionMode());
        const stages = getQsoSessionStages();
        targetWord = stages[0].text;
        typedWord = "";
        symbolBuf = "";
        renderLesson();
    }
    lessonStarted = true;
    syncFreeModeButtons();

    // Tryb swobodny.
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

    // Limit długości odpowiedzi.
    if (typedWord.length >= targetWord.length && typedWord !== targetWord) {
        triggerLessonFail("Przekroczono długość wyrazu — cały wyraz od nowa!", "za długie");
        return;
    }
    if (idx >= targetTokens.length) {
        triggerLessonFail("Przekroczono długość wyrazu — cały wyraz od nowa!", "za długie");
        return;
    }

    // Wstawienie wymaganej spacji.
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
    syncFreeModeButtons();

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
        syncFreeModeButtons();
        if (typeof playFeedback === "function") playFeedback(true);
        currentWordErrorCount = 0;
        passedCount++; flashBox("flash-ok");
        lessonMsgEl.style.color = "#00e676"; lessonMsgEl.textContent = "Zaliczone!";
        applySuccessfulExerciseVariation();
        if (qsoSession && isInteractiveQsoDirection()) {
            advanceQsoSession();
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
            }, ditMs * Math.max(charGapMult, maxGapMult));
        } else {
            triggerLessonFail(`Błąd — od nowa!`, "zła litera");
        }
        return;
    }

    if (strictGapCheck.checked) {
        clearTimeout(lessonGapTimer);
        const allowedMult = Math.max(
            charGapMult,
            maxGapMult,
            targetTokens[idx + 1] === " " ? 14 : 0
        );
        const elapsedMs = lastKeyUpAt > 0
            ? Math.max(0, performance.now() - lastKeyUpAt)
            : 0;
        const remainingMs = Math.max(0, ditMs * allowedMult - elapsedMs);
        lessonGapTimer = setTimeout(() => {
            if (typedWord.length > 0 && typedWord !== targetWord) {
                triggerLessonFail("Spróbuj jeszcze raz!", "timeout");
            }
        }, remainingMs);
    }
}

// Odtwarzanie wzoru Morse’a.
async function playDemoWord({ skipCountdown = false, preserveReceiveReveal = false } = {}) {
    document.dispatchEvent(new CustomEvent("cwActivity"));
    if (isPlayingDemo) {
        if (isReceiveStageActive()) receiveCountdownShown = false;
        stopDemoWord();
        return;
    }
    const textToPlay = lessonType.value === "free" ? typedWord : targetWord;
    if (!textToPlay) return;

    if (!skipCountdown && isReceiveStageActive() && !receiveCountdownShown) {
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
        if (!isReceiveStageActive() || demoAbort ||
            countdownGeneration !== receiveCountdownGeneration) return;
    }

    const isReceiveMode = isReceiveStageActive();
    const temporaryReceiveNoise = isReceiveMode && !receiveStarted;
    if (isReceiveMode) {
        clearReceiveRevealTimer();
        if (!preserveReceiveReveal) {
            receivePlaybackDone = false;
            receiveTextRevealed = false;
            setElementDisplay(receiveAnswerRow, "none");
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
    if (isReceiveMode && typeof setReceiveQsbPlayback === "function") setReceiveQsbPlayback(true);
    if (isReceiveMode && typeof setReceiveCracklePlayback === "function") setReceiveCracklePlayback(true);
    if (isReceiveMode && typeof setReceiveQrmPlayback === "function") setReceiveQrmPlayback(true);
    try {
        await playMorseText(textToPlay, () => demoAbort);
    } finally {
        if (isReceiveMode && typeof setReceiveQsbPlayback === "function") setReceiveQsbPlayback(false);
        if (isReceiveMode && typeof setReceiveCracklePlayback === "function") setReceiveCracklePlayback(false);
        if (isReceiveMode && typeof setReceiveQrmPlayback === "function") setReceiveQrmPlayback(false);
        if (temporaryReceiveNoise && !receiveStarted && typeof setReceiveNoisePlayback === "function") {
            setReceiveNoisePlayback(false);
        }
    }
    if (!demoAbort && isReceiveMode) {
        const revealDelayMs = Number(receiveRevealDelaySlider.value) * 1000;
        if (isInteractiveQsoDirection()) {
            receivePlaybackDone = false;
            receiveTextRevealed = false;
            if (qsoSession) advanceQsoSession();
        } else if (!(preserveReceiveReveal && receiveTextRevealed)) {
            receivePlaybackDone = revealDelayMs === 0;
            receiveTextRevealed = revealDelayMs === 0;
        }
        updateLessonControlsUI();
        renderLesson();
        if (!isInteractiveQsoDirection() && revealDelayMs > 0 && !(preserveReceiveReveal && receiveTextRevealed)) {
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

// Widoczność przycisków trybów specjalnych.
function syncFreeModeButtons() {
    const isFree = lessonType.value === "free";
    const isReceive = isReceiveStageActive();
    const nextBtn = document.getElementById("lesson-next-btn");
    const resetBtn = document.getElementById("lesson-reset-btn");
    const statsResetBtn = document.getElementById("stats-reset-btn");
    setElementDisplay(playDemoBtn, (isReceive || isInteractiveQsoDirection()) ? "none" : "inline-flex");
    if (nextBtn) {
        nextBtn.textContent = isInteractiveQsoDirection()
            ? "Dalej"
            : (isFree ? "Wyczyść" : "Następny");
        nextBtn.classList.toggle("m3-btn-destructive", isFree);
        if (isInteractiveQsoDirection()) {
            setElementDisplay(nextBtn, qsoSession ? "inline-flex" : "none");
            nextBtn.disabled = false;
        } else {
            setElementDisplay(nextBtn, isFree ? "inline-flex" : (isLessonStarted() ? "inline-flex" : "none"));
            nextBtn.disabled = !isFree && !isLessonStarted();
        }
    }
    setElementDisplay(resetBtn, (isReceive && !isFree && isLessonStarted()) ? "inline-flex" : "none");
    setElementDisplay(statsResetBtn, isFree ? "none" : "inline-flex");
    setElementDisplay(echoBtn, (isFree || isReceive || isInteractiveQsoDirection()) ? "none" : "inline-flex");
    if (isInteractiveQsoDirection()) {
        setElementDisplay(resetBtn, "none");
    }
}

// Obsługa sesji Echo.
function syncEchoControls() {
    if (echoBtn) {
        echoBtn.textContent = echoActive ? "STOP" : "Echo";
        echoBtn.classList.toggle("m3-btn-destructive", echoActive);
        echoBtn.setAttribute("aria-pressed", String(echoActive));
        if (echoPending || echoRevealPending) echoBtn.setAttribute("aria-busy", "true");
        else echoBtn.removeAttribute("aria-busy");
    }
    if (playDemoBtn) playDemoBtn.disabled = echoActive;
}

function cancelEchoAttempt() {
    echoGeneration++;
    if (echoRevealTimer !== null) clearTimeout(echoRevealTimer);
    echoRevealTimer = null;
    if (echoRevealResolve) {
        const resolve = echoRevealResolve;
        echoRevealResolve = null;
        resolve();
    }
    echoPending = false;
    echoRevealPending = false;
}

function stopEchoSession() {
    echoActive = false;
    cancelEchoAttempt();
    stopDemoWord();
    lessonGridEl.classList.remove("echo-hidden");
    syncEchoControls();
}

function startEchoSession() {
    if (!echoBtn || echoActive || lessonType.value === "free" ||
        isReceiveStageActive() || isInteractiveQsoDirection() || !targetWord) return;

    clearTimeout(lessonGapTimer);
    typedWord = "";
    symbolBuf = "";
    echoActive = true;
    lessonGridEl.classList.add("echo-hidden");
    syncEchoControls();
    playEchoAttempt();
}

async function playEchoAttempt() {
    if (!echoActive || echoPending || !targetWord) return;

    stopDemoWord();
    lessonMsgEl.style.color = "#9aa3b0";
    lessonMsgEl.textContent = "Słuchaj wzoru…";

    echoPending = true;
    const generation = ++echoGeneration;
    const revealDelayMs = Number(receiveRevealDelaySlider.value) * 1000;
    syncEchoControls();
    renderLesson();

    try {
        initAudio();
        const completed = await playMorseText(targetWord, () => !echoActive || generation !== echoGeneration);
        if (generation !== echoGeneration || !echoActive) return;
        if (!completed) {
            stopEchoSession();
            return;
        }

        echoPending = false;
        lessonMsgEl.textContent = "Nadaj usłyszany wzór.";
        if (revealDelayMs > 0) {
            echoRevealPending = true;
            syncEchoControls();
            renderLesson();
            await new Promise(resolve => {
                echoRevealResolve = resolve;
                echoRevealTimer = setTimeout(() => {
                    echoRevealTimer = null;
                    echoRevealResolve = null;
                    resolve();
                }, revealDelayMs);
            });
        }
        if (generation !== echoGeneration || !echoActive) return;

        echoRevealPending = false;
        lessonGridEl.classList.remove("echo-hidden");
        syncEchoControls();
        renderLesson();
    } catch (error) {
        if (generation !== echoGeneration || !echoActive) return;
        stopEchoSession();
        lessonMsgEl.style.color = "#ff5252";
        const message = error && error.message ? error.message : String(error);
        lessonMsgEl.textContent = `Nie udało się odtworzyć wzoru: ${message}`;
    }
}

if (echoBtn) echoBtn.addEventListener("click", () => {
    if (echoActive) {
        stopEchoSession();
        lessonMsgEl.textContent = "Echo zatrzymane.";
        renderLesson();
    } else {
        startEchoSession();
    }
});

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
    clearQsoRestartTimer();
    qsoSession = null;
    lessonStarted = false;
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
    clearQsoRestartTimer();
    receiveStarted = false;
    lessonStarted = false;
    qsoSession = null;
    typedWord = "";
    symbolBuf = "";
    targetWord = "";
    randomizedPlaybackWpm = null;
    updateTxVariationStatus();
    updateQuickWpmBadge();
    if (typeof setReceiveNoisePlayback === "function") setReceiveNoisePlayback(false);
    cancelReceiveCountdown(true);
    updateLessonControlsUI();
    syncFreeModeButtons();
    lessonMsgEl.textContent = "";
    if (isInteractiveQsoDirection()) {
        renderLesson();
    } else {
        nextLessonWord(true, false);
    }
});
lessonLen.addEventListener("change", () => { updateLessonControlsUI(); lessonMsgEl.textContent = ""; nextLessonWord(true); });
if (qsoType) qsoType.addEventListener("change", () => {
    clearQsoRestartTimer();
    if (receiveNextWordTimer !== null) {
        clearTimeout(receiveNextWordTimer);
        receiveNextWordTimer = null;
    }
    stopDemoWord();
    clearTimeout(lessonGapTimer);
    clearReceiveRevealTimer();
    cancelReceiveCountdown(true);
    if (typeof setReceiveNoisePlayback === "function") setReceiveNoisePlayback(false);
    qsoSession = null;
    lessonStarted = false;
    receiveStarted = false;
    receiveChecked = false;
    receivePlaybackDone = false;
    receiveTextRevealed = false;
    targetWord = "";
    typedWord = "";
    symbolBuf = "";
    updateLessonControlsUI();
    lessonMsgEl.textContent = "";
    syncFreeModeButtons();
    if (isInteractiveQsoDirection()) renderLesson();
    else nextLessonWord(true, false);
});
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
document.getElementById("lesson-next-btn").addEventListener("click", () => {
    if (isInteractiveQsoDirection() && !qsoSession) {
        createQsoSession(getQsoSessionMode());
        targetWord = getQsoSessionStages()[0].text;
        typedWord = "";
        symbolBuf = "";
        lessonStarted = true;
        updateLessonControlsUI();
        syncFreeModeButtons();
        renderLesson();
        return;
    }
    if (isInteractiveQsoDirection() && qsoSession) {
        clearTimeout(lessonGapTimer);
        stopDemoWord();
        currentWordErrorCount++;
        errorCount++;
        flashBox("flash-err");
        if (typeof playFeedback === "function") playFeedback(false);
        lessonMsgEl.style.color = "#ff5252";
        lessonMsgEl.textContent = "Dalej — błąd.";
        advanceQsoSession();
        return;
    }

    if (lessonType.value === "free") {
        nextLessonWord(true);
        return;
    }
    if (!isLessonStarted()) return;

    errorCount++;
    currentWordErrorCount++;
    flashBox("flash-err");
    if (typeof playFeedback === "function") playFeedback(false);
    lessonMsgEl.textContent = "";
    lessonMsgEl.style.color = "#ff5252";
    lessonMsgEl.textContent = "Pominięto — błąd.";

    if (isInteractiveQsoDirection() && qsoSession) {
        clearTimeout(lessonGapTimer);
        stopDemoWord();
        advanceQsoSession();
    } else {
        nextLessonWord(true);
    }
});

document.getElementById("lesson-reset-btn").addEventListener("click", async () => {
    if (isReceiveStageActive()) {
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
    setElementDisplay(receiveAnswerRow, "none");
    renderLesson();
    if (isReceiveStageActive() && receiveStarted) setTimeout(() => playDemoWord(), 350);
});

if (playDemoBtn) playDemoBtn.addEventListener("click", () => playDemoWord({
    skipCountdown: isReceiveStageActive()
}));
if (receiveStartBtn) receiveStartBtn.addEventListener("click", () => {
    if (isInteractiveQsoDirection()) {
        if (!qsoSession) {
            createQsoSession(getQsoSessionMode());
            lessonStarted = true;
            applyQsoSessionStage(true);
            return;
        }
        errorCount++;
        flashBox("flash-err");
        if (typeof playFeedback === "function") playFeedback(false);
        stopDemoWord();
        qsoSession = null;
        lessonStarted = false;
        receiveStarted = false;
        targetWord = "";
        typedWord = "";
        symbolBuf = "";
        lessonMsgEl.style.color = "#ff5252";
        lessonMsgEl.textContent = "QSO przerwane.";
        setElementDisplay(receiveAnswerRow, "none");
        updateLessonControlsUI();
        syncFreeModeButtons();
        renderLesson();
        return;
    }
    if (!isReceiveStageActive()) return;
    if (receiveStarted) stopReceiveSession();
    else startReceiveSession();
});
if (receiveGoodBtn) receiveGoodBtn.addEventListener("click", () => confirmReceiveAnswer(true));
if (receiveBadBtn) receiveBadBtn.addEventListener("click", () => confirmReceiveAnswer(false));
document.addEventListener("keydown", (event) => {
    if (event.key === "Enter" &&
        isReceiveStageActive() &&
        receivePlaybackDone && !receiveChecked) {
        event.preventDefault();
        confirmReceiveAnswer(true);
    }
});
updateLessonControlsUI();
syncFreeModeButtons();