function saveSettings() {
    const activeBtn = document.querySelector(".mode-btn.active-mode");
    const callsignSuffix = document.getElementById("callsign-suffix");
    localStorage.setItem("cwTrainerPrefs", JSON.stringify({
        myCall: getMyCall(),
        wpm: wpmSlider.value,
        playbackWpm: playbackWpmSlider.value,
        playbackLetterGap: playbackLetterGapSlider.value,
        playbackWordGap: playbackWordGapSlider.value,
        playbackCustomGapsEnabled: playbackCustomGapsEnabledCheck.checked,
        receiveNoiseEnabled: receiveNoiseEnabledCheck.checked,
        receiveNoiseLevel: receiveNoiseLevelSlider.value,
        rxWpm: rxWpmSlider.value,
        syncDecoder: syncCheck.checked,
        syncPlayback: syncPlaybackCheck.checked,
        vol: volSlider.value,
        freq: freqSlider.value,
        charGap: charGapSlider.value,
        maxGap: maxGapSlider.value,
        strictGap: strictGapCheck.checked,
        softError: softErrorCheck ? softErrorCheck.checked : true,
        skipAfterThreeErrors: skipAfterThreeErrorsCheck ? skipAfterThreeErrorsCheck.checked : false,
        skipAfterErrorsCount: skipAfterErrorsSlider ? skipAfterErrorsSlider.value : "3",
        soundFeedback: soundFeedbackCheck ? soundFeedbackCheck.checked : false,
        receiveRevealDelay: receiveRevealDelaySlider.value,
        prog: activeBtn ? activeBtn.dataset.prog : "7",
        lessonType: lessonType.value,
        shortcutsCategory: shortcutsCategory.value,
        shortcutsFrequency: shortcutsFrequency.value,
        lessonLen: lessonLen.value,
        callsignSuffix: callsignSuffix ? callsignSuffix.value : "none",
        fileOrder: fileOrder.checked ? "random" : "seq",
        kochStage: kochStage ? kochStage.value : "0",
        kochScope: kochScope ? kochScope.value : "only",
        noteDit: noteDitEl ? noteDitEl.value : "1",
        noteDah: noteDahEl ? noteDahEl.value : "2",
        anyNote: anyNoteEl ? anyNoteEl.checked : false
    }));
}

function loadSettings() {
    const raw = localStorage.getItem("cwTrainerPrefs");
    if (raw) {
        try {
            const p = JSON.parse(raw);
            if (typeof p.syncDecoder === "boolean") syncCheck.checked = p.syncDecoder;
            else if (typeof p.syncWpm === "boolean") syncCheck.checked = p.syncWpm;
            if (typeof p.syncPlayback === "boolean") syncPlaybackCheck.checked = p.syncPlayback;
            else if (typeof p.syncWpm === "boolean") syncPlaybackCheck.checked = p.syncWpm;
            else if (p.playbackWpm && p.wpm && Number(p.playbackWpm) !== Number(p.wpm)) syncPlaybackCheck.checked = false;
            if (p.myCall && myCallInput) myCallInput.value = p.myCall;
            if (p.wpm) { wpmSlider.value = p.wpm; sendDongleWpm(Number(p.wpm)); }
            if (!syncCheck.checked) {
                const savedRxWpm = p.rxWpm || p.wpm;
                if (savedRxWpm) {
                    rxWpmSlider.value = savedRxWpm;
                    rxWpmOut.textContent = `${rxWpmSlider.value} WPM`;
                    rxWpm = Number(rxWpmSlider.value);
                }
            }
            if (!syncPlaybackCheck.checked) {
                const playbackWpm = p.playbackWpm || p.wpm;
                if (playbackWpm) {
                    playbackWpmSlider.value = playbackWpm;
                    playbackWpmOut.textContent = `${playbackWpmSlider.value} WPM`;
                }
            }
            if (p.playbackLetterGap !== undefined) playbackLetterGapSlider.value = p.playbackLetterGap;
            if (p.playbackWordGap !== undefined) playbackWordGapSlider.value = p.playbackWordGap;
            if (typeof p.receiveNoiseEnabled === "boolean") receiveNoiseEnabledCheck.checked = p.receiveNoiseEnabled;
            if (p.receiveNoiseLevel !== undefined) receiveNoiseLevelSlider.value = p.receiveNoiseLevel;
            if (typeof p.playbackCustomGapsEnabled === "boolean") {
                playbackCustomGapsEnabledCheck.checked = p.playbackCustomGapsEnabled;
            } else if (typeof p.playbackLetterGapEnabled === "boolean" || typeof p.playbackWordGapEnabled === "boolean") {
                playbackCustomGapsEnabledCheck.checked = Boolean(p.playbackLetterGapEnabled || p.playbackWordGapEnabled);
            } else {
                playbackCustomGapsEnabledCheck.checked = Number(p.playbackLetterGap || 3) !== 3
                    || Number(p.playbackWordGap || 7) !== 7;
            }
            if (p.vol) { volSlider.value = p.vol; volume = Number(p.vol) / 100; volOut.textContent = `${p.vol}%`; }
            if (p.freq) { freqSlider.value = p.freq; toneFreq = Number(p.freq); freqOut.textContent = `${p.freq} Hz`; }
            if (p.charGap) { charGapSlider.value = p.charGap; charGapMult = Number(p.charGap); charGapOut.textContent = `${charGapMult.toFixed(1)}x dit`; }
            if (p.maxGap) { maxGapSlider.value = p.maxGap; maxGapMult = Number(p.maxGap); maxGapOut.textContent = `${maxGapMult}x dit`; }
            if (typeof p.strictGap === "boolean") { strictGapCheck.checked = p.strictGap; maxGapRow.style.display = p.strictGap ? "flex" : "none"; }
            if (typeof p.softError === "boolean" && softErrorCheck) { softErrorCheck.checked = p.softError; }
            if (typeof p.skipAfterThreeErrors === "boolean" && skipAfterThreeErrorsCheck) { skipAfterThreeErrorsCheck.checked = p.skipAfterThreeErrors; }
            if (p.skipAfterErrorsCount !== undefined && skipAfterErrorsSlider) { skipAfterErrorsSlider.value = p.skipAfterErrorsCount; }
            if (typeof p.soundFeedback === "boolean" && soundFeedbackCheck) { soundFeedbackCheck.checked = p.soundFeedback; }
            if (p.receiveRevealDelay !== undefined) {
                receiveRevealDelaySlider.value = p.receiveRevealDelay;
                receiveRevealDelayOut.textContent = `${receiveRevealDelaySlider.value} s`;
            }
            if (p.lessonLen) lessonLen.value = p.lessonLen;
            if (["q", "letters", "mixed"].includes(p.shortcutsCategory)) shortcutsCategory.value = p.shortcutsCategory;
            if (["common", "rare", "all"].includes(p.shortcutsFrequency)) shortcutsFrequency.value = p.shortcutsFrequency;
            const callsignSuffix = document.getElementById("callsign-suffix");
            if (p.callsignSuffix && callsignSuffix) callsignSuffix.value = p.callsignSuffix;
            if (p.fileOrder) fileOrder.checked = p.fileOrder !== "seq";
            if (p.kochStage && kochStage) kochStage.value = p.kochStage;
            if (p.kochScope && kochScope) kochScope.value = p.kochScope;
            if (p.lessonType) lessonType.value = p.lessonType;
            if (p.prog) {
                document.querySelectorAll(".mode-btn").forEach(b => {
                    b.classList.toggle("active-mode", b.dataset.prog === String(p.prog));
                });
            }
            if (p.noteDit !== undefined && noteDitEl) noteDitEl.value = p.noteDit;
            if (p.noteDah !== undefined && noteDahEl) noteDahEl.value = p.noteDah;
            if (typeof p.anyNote === "boolean" && anyNoteEl) anyNoteEl.checked = p.anyNote;
        } catch (e) { }
    }

    // Wymuszenie aktualizacji wyglądu suwaków (kolorów) po starcie / wczytaniu z pamięci
    if (freqSlider) freqSlider.dispatchEvent(new Event('input'));
    if (charGapSlider) charGapSlider.dispatchEvent(new Event('input'));
    if (maxGapSlider) maxGapSlider.dispatchEvent(new Event('input'));
    updatePlaybackGapControls();
    updateReceiveNoiseControls();

    updateTiming();
}



if (myCallInput) {
    myCallInput.addEventListener("input", () => {
        myCallInput.value = myCallInput.value.toUpperCase();
        updateLessonControlsUI();
        saveSettings();
        if (lessonType.value === "qso") nextLessonWord();
    });
}

[wpmSlider, playbackWpmSlider, playbackLetterGapSlider, playbackWordGapSlider, playbackCustomGapsEnabledCheck, receiveNoiseEnabledCheck, receiveNoiseLevelSlider, rxWpmSlider, syncCheck, syncPlaybackCheck, receiveRevealDelaySlider, volSlider, freqSlider, charGapSlider, maxGapSlider, strictGapCheck,
    softErrorCheck, skipAfterThreeErrorsCheck, skipAfterErrorsSlider, soundFeedbackCheck, lessonType, shortcutsCategory, shortcutsFrequency, lessonLen, document.getElementById("callsign-suffix"), fileOrder, kochStage, kochScope,
    noteDitEl, noteDahEl, anyNoteEl].forEach(el => {
        if (el) el.addEventListener("change", saveSettings);
    });

document.querySelectorAll(".mode-btn").forEach(btn => btn.addEventListener("click", saveSettings));

loadSettings();
const skipAfterErrorsRow = document.getElementById("skip-after-errors-row");
const skipAfterErrorsOut = document.getElementById("skip-after-errors-out");
function updateSkipAfterErrorsUI() {
    if (skipAfterErrorsRow && skipAfterThreeErrorsCheck) {
        skipAfterErrorsRow.style.display = skipAfterThreeErrorsCheck.checked ? "flex" : "none";
    }
    if (skipAfterErrorsOut && skipAfterErrorsSlider) {
        const count = Number(skipAfterErrorsSlider.value);
        const lastTwoDigits = count % 100;
        const lastDigit = count % 10;
        const unit = count === 1 ? "błąd"
            : lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14) ? "błędy"
                : "błędów";
        skipAfterErrorsOut.textContent = `${count} ${unit}`;
    }
}
updateSkipAfterErrorsUI();
if (skipAfterThreeErrorsCheck) skipAfterThreeErrorsCheck.addEventListener("change", updateSkipAfterErrorsUI);
if (skipAfterErrorsSlider) skipAfterErrorsSlider.addEventListener("input", updateSkipAfterErrorsUI);
updateWpmSyncControls();
updatePlaybackWpmSyncControls();

const noteSelectorsEl = document.getElementById("note-selectors");
function updateNoteSelectorsVisibility() {
    if (noteSelectorsEl && anyNoteEl) {
        noteSelectorsEl.style.display = anyNoteEl.checked ? "none" : "inline-flex";
    }
}
if (anyNoteEl) {
    anyNoteEl.addEventListener("change", updateNoteSelectorsVisibility);
    updateNoteSelectorsVisibility();
}

updateLessonControlsUI();

nextLessonWord(true, false);

inSel.addEventListener("change", bindPorts);
outSel.addEventListener("change", bindPorts);
updateTiming();
initAudio();
["pointerdown", "keydown", "touchstart"].forEach(ev => document.addEventListener(ev, initAudio, { once: true }));

let wakeLock = null;
async function requestWakeLock() {
    if (!("wakeLock" in navigator)) return;
    try {
        wakeLock = await navigator.wakeLock.request("screen");
        wakeLock.addEventListener("release", () => { wakeLock = null; });
    } catch (e) { }
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") requestWakeLock(); });
["pointerdown", "keydown", "touchstart"].forEach(ev => document.addEventListener(ev, requestWakeLock, { once: true }));
requestWakeLock();

if (navigator.requestMIDIAccess) {
    navigator.requestMIDIAccess().then(access => {
        midiAccess = access;
        refreshPorts();
        midiAccess.onstatechange = refreshPorts;
    }).catch(err => {
        statusEl.textContent = "Błąd Web MIDI: " + err.message;
        statusEl.style.color = "#f87171";
        statusEl.classList.add("status-error");
    });
} else {
    statusEl.textContent = "Brak obsługi Web MIDI API w tej przeglądarce.";
    statusEl.style.color = "#f87171";
    statusEl.classList.add("status-error");
}

window.addEventListener("beforeunload", () => {
    if (currentOut) currentOut.send([0xB0, 0x00, 0]);
});
const fsBtn = document.getElementById("fullscreen-btn");

function setFocusMode(active) {
    document.body.classList.toggle("focus-mode", active);
    if (fsBtn) {
        fsBtn.textContent = active ? "Wyjdź" : "Pełny ekran";
        fsBtn.classList.toggle("danger-btn", active);
        fsBtn.classList.toggle("nav-btn", !active);
    }
}

function reportFullscreenError(error) {
    const message = error && error.message ? error.message : "Pełny ekran jest niedostępny w tej przeglądarce.";
    const lessonMessage = document.getElementById("lesson-msg");
    if (lessonMessage) {
        lessonMessage.style.color = "#f87171";
        lessonMessage.textContent = `Nie udało się włączyć pełnego ekranu: ${message}`;
    } else {
        console.error("Nie udało się włączyć pełnego ekranu:", error);
    }
}

function enterFocusMode() {
    setFocusMode(true);
    if (!document.documentElement.requestFullscreen) {
        setFocusMode(false);
        reportFullscreenError(null);
        return;
    }
    if (document.fullscreenElement) return;
    document.documentElement.requestFullscreen().catch(error => {
        setFocusMode(false);
        reportFullscreenError(error);
    });
}

function exitFocusMode() {
    setFocusMode(false);
    if (document.fullscreenElement) {
        document.exitFullscreen().catch(error => reportFullscreenError(error));
    }
}

if (fsBtn) {
    fsBtn.addEventListener("click", () => {
        const entering = !document.body.classList.contains("focus-mode");
        if (entering) {
            enterFocusMode();
        } else {
            exitFocusMode();
        }
    });
}

document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && document.body.classList.contains("focus-mode")) {
        setFocusMode(false);
    }
});

// Instalacja PWA i obsługa trybu offline
let installPrompt = null;
const installBtn = document.getElementById("install-app-btn");
const installBtnSlot = installBtn ? installBtn.closest(".topbar-action-slot") : null;
let installBtnHideTimeout = null;
const iosInstallModal = document.getElementById("ios-install-modal");
const iosInstallCloseBtn = document.getElementById("ios-install-close");
const isIosDevice = /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let iosInstallPreviousFocus = null;

function showInstallButtonTemporarily() {
    if (!installBtn) return;
    installBtn.hidden = false;
    if (installBtnSlot) installBtnSlot.classList.remove("is-collapsed");
    if (installBtnHideTimeout !== null) clearTimeout(installBtnHideTimeout);
    installBtnHideTimeout = setTimeout(() => {
        installBtnHideTimeout = null;
        hideInstallButton();
    }, 7000);
}

function hideInstallButton() {
    if (installBtnHideTimeout !== null) {
        clearTimeout(installBtnHideTimeout);
        installBtnHideTimeout = null;
    }
    if (installBtn) installBtn.hidden = true;
    if (installBtnSlot) installBtnSlot.classList.add("is-collapsed");
}

function closeIosInstallHelp() {
    if (!iosInstallModal) return;
    iosInstallModal.classList.remove("open");
    iosInstallModal.setAttribute("aria-hidden", "true");
    if (iosInstallPreviousFocus && iosInstallPreviousFocus.isConnected) {
        iosInstallPreviousFocus.focus();
    }
}

function openIosInstallHelp() {
    if (!iosInstallModal || !iosInstallCloseBtn) {
        console.error("Nie znaleziono okna instrukcji instalacji iOS.");
        return;
    }
    iosInstallPreviousFocus = document.activeElement;
    iosInstallModal.classList.add("open");
    iosInstallModal.setAttribute("aria-hidden", "false");
    iosInstallCloseBtn.focus();
}

if (installBtn && isIosDevice) showInstallButtonTemporarily();
if (iosInstallCloseBtn) iosInstallCloseBtn.addEventListener("click", closeIosInstallHelp);
if (iosInstallModal) {
    iosInstallModal.addEventListener("click", event => {
        if (event.target === iosInstallModal) closeIosInstallHelp();
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && iosInstallModal.classList.contains("open")) {
            closeIosInstallHelp();
        }
    });
}

window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    showInstallButtonTemporarily();
});

if (installBtn) {
    installBtn.addEventListener("click", async () => {
        if (!installPrompt) {
            if (isIosDevice) openIosInstallHelp();
            return;
        }

        installPrompt.prompt();
        await installPrompt.userChoice;
        installPrompt = null;
        hideInstallButton();
    });
}

window.addEventListener("appinstalled", () => {
    installPrompt = null;
    hideInstallButton();
});

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(error => {
            console.warn("Nie udało się zarejestrować Service Worker:", error);
        });
    });
}

/* ============================================================
   🎛️ Automatyczna aktualizacja postępu i kolorów suwaków M3
   ============================================================ */
(function initMaterial3Sliders() {
    const syncSlider = (slider) => {
        const min = parseFloat(slider.min) || 0;
        const max = parseFloat(slider.max) || 100;
        const val = parseFloat(slider.value) || 0;
        const percent = max > min ? ((val - min) / (max - min)) * 100 : 0;
        slider.style.setProperty('--progress', `${Math.min(100, Math.max(0, percent))}%`);

        if (slider.style.accentColor) {
            slider.style.setProperty('--slider-color', slider.style.accentColor);
        } else {
            slider.style.removeProperty('--slider-color');
        }
    };

    const sliders = document.querySelectorAll('input[type="range"]');
    const valueDescriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

    sliders.forEach((slider) => {
        slider.addEventListener('input', () => syncSlider(slider));
        slider.addEventListener('change', () => syncSlider(slider));

        Object.defineProperty(slider, 'value', {
            get() {
                return valueDescriptor.get.call(this);
            },
            set(newVal) {
                valueDescriptor.set.call(this, newVal);
                syncSlider(this);
            }
        });

        const observer = new MutationObserver(() => syncSlider(slider));
        observer.observe(slider, { attributes: true, attributeFilter: ['style', 'min', 'max'] });

        syncSlider(slider);
    });
})();
