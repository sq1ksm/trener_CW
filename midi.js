// Obsługa urządzeń i komunikatów MIDI.
let midiAccess = null, currentIn = null, currentOut = null;
let keyDownAt = 0, isDown = false, activeMidiNote = null, receiveMidiNote = null, receiveMidiNoteDownAt = 0, charTimer = null;

const statusEl = document.getElementById("status"), inSel = document.getElementById("midi-in"), outSel = document.getElementById("midi-out");
const chSel = document.getElementById("midi-ch"), reversePaddlesEl = document.getElementById("reverse-paddles");
const vailTimedNote = 0, vailDitNote = 1, vailDahNote = 2;
const wpmOut = document.getElementById("wpm-out"), quickWpmBadge = document.getElementById("quick-wpm-badge"), syncCheck = document.getElementById("sync-decoder");
const syncPlaybackCheck = document.getElementById("sync-playback");
const charGapSlider = document.getElementById("char-gap-slider"), charGapOut = document.getElementById("char-gap-out");
const maxGapRow = document.getElementById("max-gap-row"), maxGapSlider = document.getElementById("max-gap-slider"), maxGapOut = document.getElementById("max-gap-out");
const manualRxBox = document.getElementById("manual-rx-box"), rxWpmSlider = document.getElementById("rx-wpm-slider"), rxWpmOut = document.getElementById("rx-wpm-out");
const manualPlaybackWpmBox = document.getElementById("manual-playback-wpm-box");
const threshInfo = document.getElementById("thresholds-info"), logEl = document.getElementById("log");

function addLog(msg, isCC = false) {
    const div = document.createElement("div");
    if (isCC) div.className = "cc-log";
    div.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    logEl.prepend(div);
    while (logEl.children.length > 50) logEl.lastChild.remove();
}

// Wyliczanie progów czasowych CW.
function updateTiming() {
    const activeRx = syncCheck.checked ? txWpm : rxWpm;
    ditMs = Math.round(1200 / activeRx);
    const charMs = Math.round(ditMs * standardCharGapMult);
    const maxMs = Math.round(ditMs * Math.max(charGapMult, maxGapMult));
    threshInfo.textContent = `dit: ${ditMs} ms | dah ≥ ${Math.round(ditMs * 2.0)} ms | zatwierdzenie litery po ${standardCharGapMult} dit (${charMs} ms) | tolerancja pauzy: ${maxMs} ms`;
}

function calculateEffectiveWpm(wpm, letterGapMult, wordGapMult) {
    const parisUnits = 31 + 4 * letterGapMult + wordGapMult;
    return Math.round(wpm * 50 / parisUnits);
}

function updateQuickWpmBadge() {
    const txLetterGapMult = Math.max(standardCharGapMult, charGapMult);
    const txWordGapMult = Math.max(7, txLetterGapMult, maxGapMult);
    const effectiveTxWpm = calculateEffectiveWpm(txWpm, txLetterGapMult, txWordGapMult);
    const txWpmLabel = effectiveTxWpm === txWpm
        ? `TX-${txWpm}`
        : `TX-${txWpm}/${effectiveTxWpm}`;
    const playbackWpm = getEffectivePlaybackWpm();
    const effectiveRxWpm = calculateEffectiveWpm(playbackWpm, playbackLetterGapMult, playbackWordGapMult);
    const rxWpmLabel = effectiveRxWpm === playbackWpm
        ? `RX-${playbackWpm} WPM`
        : `RX-${playbackWpm}/${effectiveRxWpm} WPM`;
    const isReceiveMode = typeof lessonDirection !== "undefined" && lessonDirection.value === "receive";
    const randomizedWpm = isReceiveMode ? randomizedPlaybackWpm : randomizedTxWpm;
    const randomizedWpmLabel = randomWpmEnabledCheck.checked && randomizedWpm !== null
        ? ` (${randomizedWpm} WPM)`
        : "";
    quickWpmBadge.textContent = `${txWpmLabel}, ${rxWpmLabel}${randomizedWpmLabel}`;
    quickWpmBadge.title = "TX: ustawione / szacowane efektywne tempo przy maksymalnej tolerancji dekodera (nie pomiar rzeczywistych przerw). RX: tempo znaków / efektywne tempo PARIS z przerwami odtwarzania.";
}

function updateGapSliderColors() {
    charGapSlider.style.accentColor = charGapMult !== standardCharGapMult ? "#ff5252" : "";
    maxGapSlider.style.accentColor = maxGapMult < charGapMult
        ? "#ff9800"
        : (maxGapMult !== 7 ? "#ff5252" : "");
}

charGapSlider.addEventListener("input", () => {
    charGapMult = Number(charGapSlider.value);
    charGapOut.textContent = `${charGapMult.toFixed(1)}x dit`;
    updateGapSliderColors();
    updateTiming();
    updateQuickWpmBadge();
});

strictGapCheck.addEventListener("change", () => {
    setElementDisplay(maxGapRow, strictGapCheck.checked ? "flex" : "none");
    if (!strictGapCheck.checked) clearTimeout(lessonGapTimer);
});

maxGapSlider.addEventListener("input", () => {
    maxGapMult = Number(maxGapSlider.value);
    maxGapOut.textContent = `${maxGapMult}x dit`;
    updateGapSliderColors();
    updateTiming();
    updateQuickWpmBadge();
});

// Synchronizacja tempa z urządzeniem.
function sendDongleWpm(wpm) {
    txWpm = wpm; wpmOut.textContent = `${wpm} WPM`;
    if (syncCheck.checked) {
        rxWpm = wpm; rxWpmSlider.value = wpm; rxWpmOut.textContent = `${wpm} WPM`;
    }
    if (syncPlaybackCheck.checked) {
        randomizedPlaybackWpm = null;
        playbackWpmSlider.value = wpm; playbackWpmOut.textContent = `${wpm} WPM`;
    }
    updateQuickWpmBadge();
    updateTiming();
    updateTxVariationStatus();
    updateManualWpmColors();
    if (currentOut) {
        const txDit = Math.round(1200 / wpm);
        const ccVal = Math.min(127, Math.max(1, Math.round(txDit / 2)));
        currentOut.send([0xB0, 0x01, ccVal]);
        addLog(`TX → Dongle CC#1 = ${ccVal} (${wpm} WPM, dit=${txDit}ms)`, true);
    }
}

wpmSlider.addEventListener("input", () => {
    randomizedTxWpm = null;
    sendDongleWpm(Number(wpmSlider.value));
});
playbackLetterGapSlider.addEventListener("input", updateQuickWpmBadge);
playbackWordGapSlider.addEventListener("input", updateQuickWpmBadge);
playbackCustomGapsEnabledCheck.addEventListener("change", updateQuickWpmBadge);
syncCheck.addEventListener("change", () => {
    updateWpmSyncControls();
    saveSettings();
});
syncPlaybackCheck.addEventListener("change", () => {
    randomizedPlaybackWpm = null;
    updatePlaybackWpmSyncControls();
    updateTxVariationStatus();
    saveSettings();
});

function updateWpmSyncControls() {
    setElementDisplay(manualRxBox, syncCheck.checked ? "none" : "block");
    if (syncCheck.checked) {
        rxWpm = txWpm; rxWpmSlider.value = txWpm; rxWpmOut.textContent = `${txWpm} WPM`;
    }
    updateManualWpmColors();
    updateTiming();
}

function updatePlaybackWpmSyncControls() {
    setElementDisplay(manualPlaybackWpmBox, syncPlaybackCheck.checked ? "none" : "block");
    if (syncPlaybackCheck.checked) {
        playbackWpmSlider.value = txWpm; playbackWpmOut.textContent = `${txWpm} WPM`;
    }
    updateManualWpmColors();
    updateQuickWpmBadge();
}

function updateManualWpmColors() {
    const rxDiffers = !syncCheck.checked && rxWpmSlider.value !== wpmSlider.value;
    rxWpmSlider.style.accentColor = rxDiffers ? "#ff5252" : "";
    rxWpmOut.style.color = rxDiffers ? "#ff5252" : "";
    rxWpmOut.style.fontWeight = rxDiffers ? "700" : "";

    const playbackDiffers = !syncPlaybackCheck.checked && playbackWpmSlider.value !== wpmSlider.value;
    playbackWpmSlider.style.accentColor = playbackDiffers ? "#ff5252" : "";
    playbackWpmOut.style.color = playbackDiffers ? "#ff5252" : "";
    playbackWpmOut.style.fontWeight = playbackDiffers ? "700" : "";
}

rxWpmSlider.addEventListener("input", () => {
    rxWpm = Number(rxWpmSlider.value);
    rxWpmOut.textContent = `${rxWpm} WPM`;
    updateManualWpmColors();
    updateTiming();
});

playbackWpmSlider.addEventListener("input", () => {
    randomizedPlaybackWpm = null;
    playbackWpmOut.textContent = `${playbackWpmSlider.value} WPM`;
    updateManualWpmColors();
    updateQuickWpmBadge();
});

document.querySelectorAll(".mode-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".mode-btn").forEach(b => b.classList.remove("active-mode"));
        btn.classList.add("active-mode");
        const prog = Number(btn.dataset.prog); updateTiming();
        if (currentOut) { currentOut.send([0xC0, prog]); addLog(`TX → Dongle Tryb Program=${prog} (${btn.textContent})`, true); }
    });
});

// Dekodowanie znaków z wejścia.
function commitChar() {
    if (!symbolBuf) return;
    const letter = MORSE[symbolBuf] || "¤";
    symbolBuf = "";
    checkLessonLetter(letter);
}

let lastKeyUpAt = 0;
let activeMorseElement = null;
function getMappedMorseElement(note) {
    if (note === vailDitNote) return ".";
    if (note === vailDahNote) return "-";
    return null;
}

function onKeyDown(note) {
    if (typeof echoPending !== "undefined" && echoPending) return;
    if (isInteractiveQsoDirection() && isReceiveStageActive()) return;
    if (isDown) return;
    if (isPlayingDemo) stopDemoWord();
    const now = performance.now();
    const gapSinceLastKeyUp = now - lastKeyUpAt;
    clearTimeout(charTimer); clearTimeout(lessonGapTimer);
    if (symbolBuf && lastKeyUpAt > 0 && gapSinceLastKeyUp >= ditMs * standardCharGapMult) {
        commitChar();
        clearTimeout(lessonGapTimer);
        if (isInteractiveQsoDirection() && isReceiveStageActive()) return;
    }
    isDown = true; toneOn();
    activeMidiNote = note;
    activeMorseElement = getMappedMorseElement(note);
    const wordGapMult = 6.5;
    if (typeof lessonType !== "undefined" && lessonType.value === "free" && lastKeyUpAt > 0 && typedWord.length > 0 && !typedWord.endsWith(" ")) {
        if (gapSinceLastKeyUp >= ditMs * wordGapMult) typedWord += " ";
    }
    keyDownAt = performance.now();
}

function onKeyUp() {
    if (!isDown) return;
    isDown = false; toneOff();
    lastKeyUpAt = performance.now();
    const dur = lastKeyUpAt - keyDownAt;
    const morseElement = activeMorseElement;
    activeMorseElement = null;
    activeMidiNote = null;
    if (morseElement) symbolBuf += morseElement;
    else {
        if (dur < 12) return;
        symbolBuf += (dur >= ditMs * 2.0) ? "-" : ".";
    }
    charTimer = setTimeout(commitChar, ditMs * standardCharGapMult);
}

function isAcceptedNote(note) {
    if (note === vailTimedNote) return true;
    return note === vailDitNote || note === vailDahNote;
}

// Obsługa komunikatów z klucza MIDI.
function handleMidiMessage(ev) {
    const [status, d1, d2] = ev.data, cmd = status & 0xF0, ch = (status & 0x0F) + 1;
    if (chSel.value !== "all" && Number(chSel.value) !== ch) return;

    if (cmd === 0x90 && d2 > 0) {
        if (lessonDirection && lessonDirection.value === "receive") {
            if (!receivePlaybackDone || receiveChecked) return;
            if (d1 === vailTimedNote) {
                receiveMidiNote = d1;
                receiveMidiNoteDownAt = performance.now();
                return;
            }
            if (d1 === vailDitNote) confirmReceiveAnswer(true);
            else if (d1 === vailDahNote) confirmReceiveAnswer(false);
            return;
        }
        if (!isAcceptedNote(d1)) return;
        addLog(`RX CH${ch} ON note=${d1} vel=${d2}`);
        onKeyDown(d1);
    }
    else if (cmd === 0x80 || (cmd === 0x90 && d2 === 0)) {
        if (lessonDirection && lessonDirection.value === "receive") {
            if (receiveMidiNote !== d1) return;
            const duration = performance.now() - receiveMidiNoteDownAt;
            receiveMidiNote = null;
            receiveMidiNoteDownAt = 0;
            if (!receivePlaybackDone || receiveChecked || duration < 12) return;
            confirmReceiveAnswer(duration < ditMs * 2.0);
            return;
        }
        if (!isDown || activeMidiNote !== d1) return;
        addLog(`RX CH${ch} OFF note=${d1}`);
        onKeyUp();
    }
    else if (cmd === 0xB0) {
        addLog(`RX CH${ch} CC#${d1} val=${d2}`, true);
    }
}

// Ustawienie kierunku łopatek Vail.
function sendDonglePaddleSwap() {
    if (!currentOut) return;
    const value = reversePaddlesEl && reversePaddlesEl.checked ? 0x40 : 0x00;
    currentOut.send([0xB0, 0x03, value]);
    addLog(`TX → Dongle CC#3 = ${value} (${value ? "łopatki odwrócone" : "łopatki normalnie"})`, true);
}
if (reversePaddlesEl) reversePaddlesEl.addEventListener("change", sendDonglePaddleSwap);


// Łączenie i odświeżanie portów MIDI.
function bindPorts() {
    if (currentIn) currentIn.onmidimessage = null;
    currentIn = midiAccess.inputs.get(inSel.value) || null;
    if (currentIn) { currentIn.onmidimessage = handleMidiMessage; addLog(`Połączono Wejście: ${currentIn.name}`); }

    currentOut = midiAccess.outputs.get(outSel.value) || null;
    if (currentOut) {
        addLog(`Połączono Wyjście (Dongle): ${currentOut.name}`);
        currentOut.send([0xB0, 0x00, 1]);
        addLog("TX → Dongle CC#0 = 1 (Tryb MIDI aktywny)", true);
        sendDongleWpm(Number(wpmSlider.value));
        sendDonglePaddleSwap();
        const saved = JSON.parse(localStorage.getItem("cwTrainerPrefs") || "{}");
        const activeBtn = document.querySelector(".mode-btn.active-mode");
        const prog = saved.prog ? Number(saved.prog) : (activeBtn ? Number(activeBtn.dataset.prog) : 7);
        currentOut.send([0xC0, prog]);
        addLog(`TX → Dongle Tryb Program=${prog}`, true);
    }
}

function refreshPorts() {
    const prevIn = inSel.value, prevOut = outSel.value;
    inSel.innerHTML = ""; outSel.innerHTML = "";
    const inputs = Array.from(midiAccess.inputs.values()), outputs = Array.from(midiAccess.outputs.values());
    if (!inputs.length) inSel.innerHTML = '<option value="">Brak wejść MIDI</option>';
    inputs.forEach(p => { const o = document.createElement("option"); o.value = p.id; o.textContent = p.name; inSel.appendChild(o); });
    if (!outputs.length) outSel.innerHTML = '<option value="">Brak wyjść MIDI</option>';
    outputs.forEach(p => { const o = document.createElement("option"); o.value = p.id; o.textContent = p.name; outSel.appendChild(o); });
    if (inputs.some(p => p.id === prevIn)) inSel.value = prevIn;
    if (outputs.some(p => p.id === prevOut)) outSel.value = prevOut;

    if (inputs.length === 0 && outputs.length === 0) {
        statusEl.textContent = "Brak urządzeń MIDI — podłącz dongle USB.";
        statusEl.classList.add("status-no-midi");
        const rxStatus = document.createElement("span");
        rxStatus.className = "status-rx-note";
        rxStatus.textContent = "Tryb RX jest dostępny.";
        statusEl.append(document.createTextNode(" "), rxStatus);
        statusEl.style.color = "#f87171"; // czerwony
        statusEl.classList.add("status-error");
    } else {
        statusEl.textContent = `Gotowy. Wykryto wejść: ${inputs.length}, wyjść: ${outputs.length}.`;
        statusEl.classList.remove("status-no-midi");
        statusEl.style.color = ""; // przywraca domyślny kolor z style.css (np. zielonkawy/szary)
        statusEl.classList.remove("status-error");
    }

    bindPorts();
}
