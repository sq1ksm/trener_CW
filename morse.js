// Kody Morse’a i ich odwrotne mapowanie.
const MORSE = {
    ".-": "A", "-...": "B", "-.-.": "C", "-..": "D", ".": "E", "..-.": "F", "--.": "G", "....": "H", "..": "I", ".---": "J",
    "-.-": "K", ".-..": "L", "--": "M", "-.": "N", "---": "O", ".--.": "P", "--.-": "Q", ".-.": "R", "...": "S", "-": "T",
    "..-": "U", "...-": "V", ".--": "W", "-..-": "X", "-.--": "Y", "--..": "Z", "-----": "0", ".----": "1", "..---": "2",
    "...--": "3", "....-": "4", ".....": "5", "-....": "6", "--...": "7", "---..": "8", "----.": "9", ".-.-.-": ".",
    "--..--": ",", "..--..": "?", ".----.": "'", "-.-.--": "!", "-..-.": "/", "-.--.": "<KN>", "-.--.-": ")", ".-...": "&",
    "---...": ":", "-.-.-.": ";", "-...-": "=", ".-.-.": "<AR>", "-....-": "-", "..--.-": "_", ".-..-.": "\"", "...-..-": "$",
    ".--.-.": "@", "...-.-": "<SK>", "-.-.-": "<KA>", ".-.-": "Ą", "-.-..": "Ć", "..-..": "Ę", ".-..-": "Ł", "--.--": "Ń",
    "---.": "Ó", "...-...": "Ś", "--..-.": "Ż", "--..-": "Ź"
};

const REV_MORSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));

const PL_MAP = {
    "Ą": "A", "Ć": "C", "Ę": "E", "Ł": "L",
    "Ń": "N", "Ó": "O", "Ś": "S", "Ź": "Z", "Ż": "Z"
};

// Uproszczenie polskich znaków.
function stripPolishChars(str) {
    return str.replace(/[ĄĆĘŁŃÓŚŹŻ]/g, ch => PL_MAP[ch] || ch);
}

// Obsługa panelu ustawień.
const settingsDrawer = document.getElementById("settings-drawer");
const settingsToggleBtn = document.getElementById("toggle-settings-btn");
const closeSettingsBtn = document.getElementById("close-settings-btn");
settingsToggleBtn.setAttribute("aria-controls", "settings-drawer");
settingsToggleBtn.setAttribute("aria-haspopup", "dialog");
settingsToggleBtn.setAttribute("aria-expanded", "false");
settingsToggleBtn.addEventListener("click", () => {
    if (settingsDrawer.open) settingsDrawer.close();
    else {
        if (window.matchMedia("(max-width: 700px)").matches) settingsDrawer.showModal();
        else settingsDrawer.show();
        settingsToggleBtn.setAttribute("aria-expanded", "true");
    }
});
closeSettingsBtn.addEventListener("click", () => settingsDrawer.close());
settingsDrawer.addEventListener("close", () => settingsToggleBtn.setAttribute("aria-expanded", "false"));

const unlockBtn = document.getElementById("unlock-audio-btn");
const unlockBtnSlot = unlockBtn ? unlockBtn.closest(".topbar-action-slot") : null;
// Stan syntezy tonu CW.
let audioCtx = null, osc = null, gainNode = null, volume = 0.5, toneFreq = 700, audioUnlocked = false;
let keepAliveOsc = null, keepAliveGain = null;
let receiveQsbGain = null, receiveQsbFadeTimeout = null, receiveQsbPlaybackActive = false;
let receiveCrackleTimeout = null, receiveCracklePlaybackActive = false;
let receiveQrmOsc = null, receiveQrmGain = null, receiveQrmTimer = null;
let receiveQrmSessionActive = false, receiveQrmPlaybackActive = false;
let receiveNoiseBuffer = null, receiveNoiseSource = null, receiveNoiseFilter = null, receiveNoiseGain = null;
let receiveNoisePlaybackActive = false;

// Zmiana widoczności przez klasy CSS.
function setElementDisplay(element, display) {
    if (!element) return;
    element.classList.toggle("is-hidden", display === "none");
    element.classList.toggle("is-flex", display === "flex");
    element.classList.toggle("is-inline-flex", display === "inline-flex");
    element.classList.toggle("is-block", display === "block");
}

function hideUnlockAudioButton() {
    setElementDisplay(unlockBtn, "none");
    if (unlockBtnSlot) unlockBtnSlot.classList.add("is-collapsed");
}

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        osc = audioCtx.createOscillator();
        gainNode = audioCtx.createGain();
        receiveQsbGain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = toneFreq;
        gainNode.gain.value = 0;
        receiveQsbGain.gain.value = 1;
        osc.connect(gainNode);
        gainNode.connect(receiveQsbGain);
        receiveQsbGain.connect(audioCtx.destination);
        osc.start();

        keepAliveOsc = audioCtx.createOscillator();
        keepAliveGain = audioCtx.createGain();
        keepAliveOsc.type = "sine";
        keepAliveOsc.frequency.value = 18000;
        keepAliveGain.gain.value = 0.001;
        keepAliveOsc.connect(keepAliveGain);
        keepAliveGain.connect(audioCtx.destination);
        keepAliveOsc.start();
    }
    if (audioCtx.state === "suspended") {
        audioCtx.resume().then(() => {
            if (audioCtx.state === "running") {
                audioUnlocked = true;
                hideUnlockAudioButton();
            }
        }).catch(() => { });
    } else if (audioCtx.state === "running") {
        audioUnlocked = true;
        hideUnlockAudioButton();
    }
}

function toneOn() {
    document.dispatchEvent(new CustomEvent("cwActivity"));
    initAudio();
    if (!audioCtx || !gainNode) return;
    const n = audioCtx.currentTime;
    gainNode.gain.cancelScheduledValues(n);
    gainNode.gain.setTargetAtTime(volume * 0.4, n, 0.002);
}

function toneOff() {
    if (!audioCtx || !gainNode) return;
    const n = audioCtx.currentTime;
    gainNode.gain.cancelScheduledValues(n);
    gainNode.gain.setTargetAtTime(0, n, 0.002);
}

// Tempo nadawania i przerwy między znakami.
let txWpm = 20, rxWpm = 20, ditMs = 60, charGapMult = 3.0, maxGapMult = 10;
const standardCharGapMult = 3.0;
let randomizedPlaybackWpm = null, randomizedTxWpm = null;
let playbackLetterGapMult = 3, playbackWordGapMult = 7;
let symbolBuf = "", lessonGapTimer = null;

const wpmSlider = document.getElementById("wpm-slider");
const playbackWpmSlider = document.getElementById("playback-wpm-slider");
const playbackWpmOut = document.getElementById("playback-wpm-out");
const playbackLetterGapSlider = document.getElementById("playback-letter-gap-slider");
const playbackLetterGapOut = document.getElementById("playback-letter-gap-out");
const playbackLetterGapBox = document.getElementById("playback-letter-gap-box");
const playbackWordGapSlider = document.getElementById("playback-word-gap-slider");
const playbackWordGapOut = document.getElementById("playback-word-gap-out");
const playbackCustomGapsEnabledCheck = document.getElementById("playback-custom-gaps-enabled");
const playbackWordGapBox = document.getElementById("playback-word-gap-box");
const receiveNoiseEnabledCheck = document.getElementById("receive-noise-enabled");
const receiveQsbEnabledCheck = document.getElementById("receive-qsb-enabled");
const receiveCrackleEnabledCheck = document.getElementById("receive-crackle-enabled");
const receiveQrmEnabledCheck = document.getElementById("receive-qrm-enabled");
const receiveNoiseLevelBox = document.getElementById("receive-noise-level-box");
const receiveNoiseLevelSlider = document.getElementById("receive-noise-level-slider");
const receiveNoiseLevelOut = document.getElementById("receive-noise-level-out");
const strictGapCheck = document.getElementById("strict-gap-check");
const softErrorCheck = document.getElementById("soft-error-check");
const volSlider = document.getElementById("vol-slider"), volOut = document.getElementById("vol-out");
const freqSlider = document.getElementById("freq-slider"), freqOut = document.getElementById("freq-out");
const randomToneEnabledCheck = document.getElementById("random-tone-enabled");
const randomToneControls = document.getElementById("random-tone-controls");
const randomToneRangeSlider = document.getElementById("random-tone-range");
const randomToneRangeOut = document.getElementById("random-tone-range-out");
const randomWpmEnabledCheck = document.getElementById("random-wpm-enabled");
const randomWpmControls = document.getElementById("random-wpm-controls");
const randomWpmRangeSlider = document.getElementById("random-wpm-range");
const randomWpmRangeOut = document.getElementById("random-wpm-range-out");

// Aktualizacja kontrolek losowania.
function updateTxVariationStatus() {
    setElementDisplay(randomToneControls, randomToneEnabledCheck.checked ? "block" : "none");
    setElementDisplay(randomWpmControls, randomWpmEnabledCheck.checked ? "block" : "none");
    const baseTone = Number(freqSlider.value);
    const toneDeviationPercent = Number(randomToneRangeSlider.value);
    const minTone = Math.max(300, Math.min(1000, Math.round(baseTone * (1 - toneDeviationPercent / 100))));
    const maxTone = Math.max(300, Math.min(1000, Math.round(baseTone * (1 + toneDeviationPercent / 100))));
    randomToneRangeOut.textContent = `+${maxTone - baseTone}/−${baseTone - minTone} Hz`;
    const isReceiveMode = lessonDirection && lessonDirection.value === "receive";
    const baseWpm = isReceiveMode && !syncPlaybackCheck.checked
        ? Number(playbackWpmSlider.value)
        : Number(wpmSlider.value);
    const deviationPercent = Number(randomWpmRangeSlider.value);
    const minWpm = Math.max(5, Math.min(45, Math.round(baseWpm * (1 - deviationPercent / 100))));
    const maxWpm = Math.max(5, Math.min(45, Math.round(baseWpm * (1 + deviationPercent / 100))));
    randomWpmRangeOut.textContent =
        `+${maxWpm - baseWpm}/−${baseWpm - minWpm} WPM`;
}

function getEffectivePlaybackWpm() {
    return randomizedPlaybackWpm === null ? Number(playbackWpmSlider.value) : randomizedPlaybackWpm;
}

function randomizeAroundBase(base, deviationPercent, min, max) {
    const deviation = base * Number(deviationPercent) / 100;
    return Math.max(min, Math.min(max, Math.round(base + (Math.random() * 2 - 1) * deviation)));
}

// Losowanie tonu i tempa po poprawnym ćwiczeniu.
function applySuccessfulExerciseVariation() {
    if (randomToneEnabledCheck.checked) {
        toneFreq = randomizeAroundBase(Number(freqSlider.value), randomToneRangeSlider.value, 300, 1000);
        freqOut.textContent = `${toneFreq} Hz`;
        if (osc) osc.frequency.value = toneFreq;
    }

    if (randomWpmEnabledCheck.checked) {
        const isReceiveMode = lessonDirection && lessonDirection.value === "receive";
        const baseWpm = isReceiveMode && !syncPlaybackCheck.checked
            ? Number(playbackWpmSlider.value)
            : Number(wpmSlider.value);
        const wpm = randomizeAroundBase(baseWpm, randomWpmRangeSlider.value, 5, 45);
        if (isReceiveMode) {
            randomizedPlaybackWpm = wpm;
            updateQuickWpmBadge();
        } else {
            randomizedPlaybackWpm = null;
            randomizedTxWpm = wpm;
            sendDongleWpm(wpm);
        }
    }

    updateTxVariationStatus();
}

volSlider.addEventListener("input", () => {
    volume = Number(volSlider.value) / 100;
    volOut.textContent = `${volSlider.value}%`;
    initAudio();
    updateReceiveNoiseGain();
});
freqSlider.addEventListener("input", () => {
    toneFreq = Number(freqSlider.value);
    freqOut.textContent = `${toneFreq} Hz`;
    if (osc) osc.frequency.value = toneFreq;
    updateTxVariationStatus();

    let color = "#22c55e"; // Standardowy zakres.
    if (toneFreq < 600) color = "#38bdf8";      // Niższy ton.
    else if (toneFreq > 700) color = "#f59e0b"; // Wyższy ton.

    freqSlider.style.accentColor = color;
    freqOut.style.color = color;
});
playbackWpmSlider.addEventListener("input", () => {
    playbackWpmOut.textContent = `${playbackWpmSlider.value} WPM`;
    randomizedPlaybackWpm = null;
    updateTxVariationStatus();
    updateQuickWpmBadge();
});
randomToneRangeSlider.addEventListener("input", updateTxVariationStatus);
randomWpmRangeSlider.addEventListener("input", updateTxVariationStatus);
randomToneEnabledCheck.addEventListener("change", () => {
    if (!randomToneEnabledCheck.checked) {
        toneFreq = Number(freqSlider.value);
        freqOut.textContent = `${toneFreq} Hz`;
        if (osc) osc.frequency.value = toneFreq;
    }
    updateTxVariationStatus();
});
randomWpmEnabledCheck.addEventListener("change", () => {
    if (!randomWpmEnabledCheck.checked) {
        randomizedPlaybackWpm = null;
        randomizedTxWpm = null;
        if (lessonDirection.value !== "receive") sendDongleWpm(Number(wpmSlider.value));
        updateQuickWpmBadge();
    }
    updateTxVariationStatus();
});

// Generator szumu odbioru.
function ensureReceiveNoiseNodes() {
    if (receiveNoiseGain) return;
    if (!receiveNoiseBuffer) {
        const bufferLength = audioCtx.sampleRate * 2;
        receiveNoiseBuffer = audioCtx.createBuffer(1, bufferLength, audioCtx.sampleRate);
        const samples = receiveNoiseBuffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }

    receiveNoiseSource = audioCtx.createBufferSource();
    receiveNoiseSource.buffer = receiveNoiseBuffer;
    receiveNoiseSource.loop = true;
    receiveNoiseFilter = audioCtx.createBiquadFilter();
    receiveNoiseFilter.type = "lowpass";
    receiveNoiseFilter.frequency.value = 2400;
    receiveNoiseGain = audioCtx.createGain();
    receiveNoiseGain.gain.value = 0;
    receiveNoiseSource.connect(receiveNoiseFilter);
    receiveNoiseFilter.connect(receiveNoiseGain);
    receiveNoiseGain.connect(audioCtx.destination);
    receiveNoiseSource.start();
}

function updateReceiveNoiseGain() {
    if (!receiveNoisePlaybackActive || !receiveNoiseEnabledCheck.checked) {
        if (receiveNoiseGain && audioCtx) {
            const now = audioCtx.currentTime;
            receiveNoiseGain.gain.cancelScheduledValues(now);
            receiveNoiseGain.gain.setTargetAtTime(0, now, 0.02);
        }
        return;
    }

    initAudio();
    ensureReceiveNoiseNodes();
    const now = audioCtx.currentTime;
    receiveNoiseGain.gain.cancelScheduledValues(now);
    receiveNoiseGain.gain.setTargetAtTime(
        volume * 0.4 * Number(receiveNoiseLevelSlider.value) / 100,
        now,
        0.02
    );
}

function setReceiveNoisePlayback(active) {
    receiveNoisePlaybackActive = active;
    updateReceiveNoiseGain();
}

function scheduleReceiveQsbFade() {
    if (!receiveQsbPlaybackActive || !receiveQsbEnabledCheck.checked || !receiveQsbGain || !audioCtx) return;

    const now = audioCtx.currentTime;
    receiveQsbGain.gain.cancelScheduledValues(now);
    receiveQsbGain.gain.setTargetAtTime(0.3 + Math.random() * 0.7, now, 0.7);
    receiveQsbFadeTimeout = setTimeout(scheduleReceiveQsbFade, 1000 + Math.random() * 2500);
}

function updateReceiveQsbGain() {
    if (receiveQsbFadeTimeout !== null) {
        clearTimeout(receiveQsbFadeTimeout);
        receiveQsbFadeTimeout = null;
    }

    if (!receiveQsbPlaybackActive || !receiveQsbEnabledCheck.checked) {
        if (receiveQsbGain && audioCtx) {
            const now = audioCtx.currentTime;
            receiveQsbGain.gain.cancelScheduledValues(now);
            receiveQsbGain.gain.setTargetAtTime(1, now, 0.08);
        }
        return;
    }

    initAudio();
    scheduleReceiveQsbFade();
}

function setReceiveQsbPlayback(active) {
    receiveQsbPlaybackActive = active;
    updateReceiveQsbGain();
}

function playReceiveCrackle() {
    if (!receiveCracklePlaybackActive || !receiveCrackleEnabledCheck.checked || !audioCtx) return;

    const duration = 0.09 + Math.random() * 0.22;
    const frameCount = Math.ceil(audioCtx.sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, frameCount, audioCtx.sampleRate);
    const samples = buffer.getChannelData(0);
    const bodyDecay = 0.025 + Math.random() * 0.055;
    const spikes = Array.from({ length: 2 + Math.floor(Math.random() * 5) }, () => ({
        frame: Math.floor(Math.random() * frameCount),
        amplitude: 0.35 + Math.random() * 0.65,
        decayFrames: audioCtx.sampleRate * (0.0003 + Math.random() * 0.0008),
        polarity: Math.random() < 0.5 ? -1 : 1
    }));
    for (let i = 0; i < frameCount; i++) {
        const body = (Math.random() * 2 - 1) * 0.4 * Math.exp(-i / (audioCtx.sampleRate * bodyDecay));
        let crackle = 0;
        for (const spike of spikes) {
            const elapsed = i - spike.frame;
            if (elapsed >= 0 && elapsed < spike.decayFrames * 8) {
                crackle += spike.polarity * spike.amplitude * Math.exp(-elapsed / spike.decayFrames);
            }
        }
        samples[i] = Math.max(-1, Math.min(1, body + crackle));
    }

    const source = audioCtx.createBufferSource();
    const filter = audioCtx.createBiquadFilter();
    const crackleGain = audioCtx.createGain();
    source.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.value = 700 + Math.random() * 2200;
    filter.Q.value = 0.45 + Math.random() * 0.6;
    crackleGain.gain.value = volume * (0.15 + Math.random() * 0.18);
    source.connect(filter);
    filter.connect(crackleGain);
    crackleGain.connect(audioCtx.destination);
    source.addEventListener("ended", () => {
        source.disconnect();
        filter.disconnect();
        crackleGain.disconnect();
    }, { once: true });
    source.start();
}

function scheduleReceiveCrackle() {
    if (!receiveCracklePlaybackActive || !receiveCrackleEnabledCheck.checked) return;

    receiveCrackleTimeout = setTimeout(() => {
        receiveCrackleTimeout = null;
        playReceiveCrackle();
        scheduleReceiveCrackle();
    }, 900 + Math.random() * 4400);
}

function updateReceiveCrackle() {
    if (receiveCrackleTimeout !== null) {
        clearTimeout(receiveCrackleTimeout);
        receiveCrackleTimeout = null;
    }
    if (!receiveCracklePlaybackActive || !receiveCrackleEnabledCheck.checked) return;

    initAudio();
    scheduleReceiveCrackle();
}

function setReceiveCracklePlayback(active) {
    receiveCracklePlaybackActive = active;
    updateReceiveCrackle();
}

function ensureReceiveQrmNodes() {
    if (receiveQrmGain) return;

    receiveQrmOsc = audioCtx.createOscillator();
    receiveQrmGain = audioCtx.createGain();
    receiveQrmOsc.type = "sine";
    receiveQrmGain.gain.value = 0;
    receiveQrmOsc.connect(receiveQrmGain);
    receiveQrmGain.connect(audioCtx.destination);
    receiveQrmOsc.start();
}

function createReceiveQrmCallsign() {
    const prefixes = ["SP", "SQ", "DL", "OK", "F", "G", "I", "K", "W", "VE"];
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const suffixLength = 2 + Math.floor(Math.random() * 2);
    let suffix = "";
    for (let i = 0; i < suffixLength; i++) {
        suffix += letters[Math.floor(Math.random() * letters.length)];
    }
    return `${prefix}${Math.floor(Math.random() * 10)}${suffix}`;
}

function playReceiveQrmMessage() {
    const callsign = createReceiveQrmCallsign();
    const message = Math.random() < 0.6 ? `CQ DE ${callsign} K` : `DE ${callsign} 5NN TU`;
    const dit = 1.2 / (14 + Math.random() * 8);
    const startAt = audioCtx.currentTime + 0.03;
    const offset = 140 + Math.random() * 300;
    const listeningTone = toneFreq;
    let qrmTone = Math.max(250, Math.min(1800,
        listeningTone + (Math.random() < 0.5 ? -offset : offset)));
    if (qrmTone === listeningTone) {
        qrmTone = listeningTone < 1000 ? listeningTone + 140 : listeningTone - 140;
    }
    receiveQrmOsc.frequency.setValueAtTime(qrmTone, startAt);
    receiveQrmGain.gain.cancelScheduledValues(startAt);
    receiveQrmGain.gain.setValueAtTime(0, startAt);

    let cursor = startAt;
    for (let i = 0; i < message.length; i++) {
        const code = REV_MORSE[message[i]];
        if (!code) continue;

        for (let j = 0; j < code.length; j++) {
            receiveQrmGain.gain.setTargetAtTime(volume * 0.0392, cursor, 0.004);
            cursor += dit * (code[j] === "-" ? 3 : 1);
            receiveQrmGain.gain.setTargetAtTime(0, cursor, 0.004);
            if (j < code.length - 1) cursor += dit;
        }

        if (message[i + 1] === " ") cursor += dit * 7;
        else if (message[i + 1]) cursor += dit * 3;
    }

    return (cursor - startAt) * 1000;
}

function scheduleReceiveQrmMessage(delay = 2000 + Math.random() * 1000) {
    if (!receiveQrmPlaybackActive || !receiveQrmEnabledCheck.checked) return;

    receiveQrmTimer = setTimeout(() => {
        receiveQrmTimer = null;
        if (!receiveQrmPlaybackActive || !receiveQrmEnabledCheck.checked) return;

        const messageDuration = playReceiveQrmMessage();
        scheduleReceiveQrmMessage(messageDuration + 600 + Math.random() * 1800);
    }, delay);
}

function updateReceiveQrmPlayback() {
    const shouldPlay = receiveQrmSessionActive && receiveQrmEnabledCheck.checked;
    if (!shouldPlay) {
        receiveQrmPlaybackActive = false;
        if (receiveQrmTimer !== null) {
            clearTimeout(receiveQrmTimer);
            receiveQrmTimer = null;
        }
        if (receiveQrmGain && audioCtx) {
            const now = audioCtx.currentTime;
            receiveQrmGain.gain.cancelScheduledValues(now);
            receiveQrmGain.gain.setTargetAtTime(0, now, 0.004);
        }
        return;
    }

    if (receiveQrmPlaybackActive) return;
    receiveQrmPlaybackActive = true;
    initAudio();
    ensureReceiveQrmNodes();
    scheduleReceiveQrmMessage();
}

function setReceiveQrmPlayback(active) {
    receiveQrmSessionActive = active;
    updateReceiveQrmPlayback();
}

function updateReceiveNoiseControls() {
    setElementDisplay(receiveNoiseLevelBox, receiveNoiseEnabledCheck.checked ? "block" : "none");
    receiveNoiseLevelOut.textContent = `${receiveNoiseLevelSlider.value}%`;
    updateReceiveNoiseGain();
}

receiveNoiseEnabledCheck.addEventListener("change", updateReceiveNoiseControls);
receiveQsbEnabledCheck.addEventListener("change", updateReceiveQsbGain);
receiveCrackleEnabledCheck.addEventListener("change", updateReceiveCrackle);
receiveQrmEnabledCheck.addEventListener("change", updateReceiveQrmPlayback);
receiveNoiseLevelSlider.addEventListener("input", () => {
    receiveNoiseLevelOut.textContent = `${receiveNoiseLevelSlider.value}%`;
    updateReceiveNoiseGain();
});
updateReceiveNoiseControls();

// Ustawianie przerw w odtwarzaniu.
function updatePlaybackGapControls() {
    const customGapsEnabled = playbackCustomGapsEnabledCheck.checked;
    setElementDisplay(playbackLetterGapBox, customGapsEnabled ? "block" : "none");
    setElementDisplay(playbackWordGapBox, customGapsEnabled ? "block" : "none");
    playbackLetterGapMult = customGapsEnabled ? Number(playbackLetterGapSlider.value) : 3;
    const minimumWordGap = Math.max(7, playbackLetterGapMult);
    playbackWordGapSlider.min = String(minimumWordGap);
    if (Number(playbackWordGapSlider.value) < minimumWordGap) {
        playbackWordGapSlider.value = String(minimumWordGap);
    }
    playbackWordGapMult = customGapsEnabled
        ? Number(playbackWordGapSlider.value)
        : minimumWordGap;
    playbackLetterGapOut.textContent = `${playbackLetterGapMult}x dit`;
    playbackWordGapOut.textContent = `${playbackWordGapMult}x dit`;
}

playbackLetterGapSlider.addEventListener("input", updatePlaybackGapControls);
playbackWordGapSlider.addEventListener("input", updatePlaybackGapControls);
playbackCustomGapsEnabledCheck.addEventListener("change", updatePlaybackGapControls);
updatePlaybackGapControls();

const soundFeedbackCheck = document.getElementById("sound-feedback-check");

// Krótki sygnał wyniku ćwiczenia.
function playFeedback(isSuccess) {
    if (!soundFeedbackCheck || !soundFeedbackCheck.checked) return;
    if (!audioCtx) return;

    // Poziom głośności sygnału.
    const volumeLevel = volume * 1.0;
    const duration = isSuccess ? 0.1 : 0.25;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    // Sukces brzmi wyżej niż błąd.
    osc.type = isSuccess ? "sine" : "triangle";
    osc.frequency.setValueAtTime(isSuccess ? 1046.50 : 196.00, audioCtx.currentTime);

    // Łagodna obwiednia zapobiega trzaskom.
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(volumeLevel, audioCtx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}