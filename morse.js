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

function stripPolishChars(str) {
    return str.replace(/[ĄĆĘŁŃÓŚŹŻ]/g, ch => PL_MAP[ch] || ch);
}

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
let audioCtx = null, osc = null, gainNode = null, volume = 0.5, toneFreq = 700, audioUnlocked = false;
let keepAliveOsc = null, keepAliveGain = null;
let receiveNoiseBuffer = null, receiveNoiseSource = null, receiveNoiseFilter = null, receiveNoiseGain = null;
let receiveNoisePlaybackActive = false;

function hideUnlockAudioButton() {
    if (unlockBtn) unlockBtn.style.display = "none";
    if (unlockBtnSlot) unlockBtnSlot.classList.add("is-collapsed");
}

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        osc = audioCtx.createOscillator();
        gainNode = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = toneFreq;
        gainNode.gain.value = 0;
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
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

let txWpm = 20, rxWpm = 20, ditMs = 60, charGapMult = 3.0, maxGapMult = 10;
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
const receiveNoiseLevelBox = document.getElementById("receive-noise-level-box");
const receiveNoiseLevelSlider = document.getElementById("receive-noise-level-slider");
const receiveNoiseLevelOut = document.getElementById("receive-noise-level-out");
const strictGapCheck = document.getElementById("strict-gap-check");
const softErrorCheck = document.getElementById("soft-error-check");
const volSlider = document.getElementById("vol-slider"), volOut = document.getElementById("vol-out");
const freqSlider = document.getElementById("freq-slider"), freqOut = document.getElementById("freq-out");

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

    let color = "#22c55e"; // zielony: standard Yaesu FT-817 / FT-450 (600 - 700 Hz)
    if (toneFreq < 600) color = "#38bdf8";      // niebieski: niski, łagodny ton (< 600 Hz)
    else if (toneFreq > 700) color = "#f59e0b"; // pomarańczowy: wysoki ton (> 700 Hz)

    freqSlider.style.accentColor = color;
    freqOut.style.color = color;
});
playbackWpmSlider.addEventListener("input", () => {
    playbackWpmOut.textContent = `${playbackWpmSlider.value} WPM`;
});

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

function updateReceiveNoiseControls() {
    receiveNoiseLevelBox.style.display = receiveNoiseEnabledCheck.checked ? "block" : "none";
    receiveNoiseLevelOut.textContent = `${receiveNoiseLevelSlider.value}%`;
    updateReceiveNoiseGain();
}

receiveNoiseEnabledCheck.addEventListener("change", updateReceiveNoiseControls);
receiveNoiseLevelSlider.addEventListener("input", () => {
    receiveNoiseLevelOut.textContent = `${receiveNoiseLevelSlider.value}%`;
    updateReceiveNoiseGain();
});
updateReceiveNoiseControls();

function updatePlaybackGapControls() {
    const customGapsEnabled = playbackCustomGapsEnabledCheck.checked;
    playbackLetterGapBox.style.display = customGapsEnabled ? "block" : "none";
    playbackWordGapBox.style.display = customGapsEnabled ? "block" : "none";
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

// Krótkie dźwięki feedbacku (niezależne od głównego tonu CW)
function playFeedback(isSuccess) {
    if (!soundFeedbackCheck || !soundFeedbackCheck.checked) return;
    if (!audioCtx) return;

    // Głośność to 50% głośności suwaka (np. jeśli suwak na 50%, dźwięk ma 25%)
    const volumeLevel = volume * 1.0; // Możesz dostosować ten współczynnik, aby zmienić głośność feedbacku
    const duration = isSuccess ? 0.1 : 0.25;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    // Sukces: wysoki, czysty dźwięk (C6). Błąd: niski, buczący (G3)
    osc.type = isSuccess ? "sine" : "triangle";
    osc.frequency.setValueAtTime(isSuccess ? 1046.50 : 196.00, audioCtx.currentTime);

    // Obwiednia (fade in/out), aby uniknąć trzasków
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(volumeLevel, audioCtx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}