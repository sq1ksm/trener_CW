let wakeAutoEnabled = true;
let wakeIdleMs = 5 * 60 * 1000;

// Zapis ustawień użytkownika.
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
        receiveQsbEnabled: receiveQsbEnabledCheck.checked,
        receiveCrackleEnabled: receiveCrackleEnabledCheck.checked,
        receiveQrmEnabled: receiveQrmEnabledCheck.checked,
        receiveNoiseLevel: receiveNoiseLevelSlider.value,
        rxWpm: rxWpmSlider.value,
        syncDecoder: syncCheck.checked,
        syncPlayback: syncPlaybackCheck.checked,
        vol: volSlider.value,
        freq: freqSlider.value,
        wakeAutoEnabled: wakeAutoEnabled,
        wakeIdleMinutes: String(wakeIdleMs / 60000),
        randomToneEnabled: randomToneEnabledCheck.checked,
        randomToneRange: randomToneRangeSlider.value,
        randomWpmEnabled: randomWpmEnabledCheck.checked,
        randomWpmRange: randomWpmRangeSlider.value,
        charGap: charGapSlider.value,
        maxGap: maxGapSlider.value,
        strictGap: strictGapCheck.checked,
        softError: softErrorCheck ? softErrorCheck.checked : true,
        skipAfterThreeErrors: skipAfterThreeErrorsCheck ? skipAfterThreeErrorsCheck.checked : false,
        skipAfterErrorsCount: skipAfterErrorsSlider ? skipAfterErrorsSlider.value : "3",
        soundFeedback: soundFeedbackCheck ? soundFeedbackCheck.checked : false,
        receiveRevealDelay: receiveRevealDelaySlider.value,
        prog: activeBtn ? activeBtn.dataset.prog : "7",
        lessonDirection: lessonDirection ? lessonDirection.value : "receive",
        lessonType: lessonType.value,
        qsoType: qsoType ? qsoType.value : "call",
        shortcutsCategory: shortcutsCategory.value,
        shortcutsFrequency: shortcutsFrequency.value,
        lessonLen: lessonLen.value,
        callsignSuffix: callsignSuffix ? callsignSuffix.value : "none",
        fileOrder: fileOrder.value,
        kochStage: kochStage ? kochStage.value : "0",
        kochScope: kochScope ? kochScope.value : "only",
        reversePaddles: reversePaddlesEl ? reversePaddlesEl.checked : false
    }));
}

// Przywracanie zapisanych ustawień.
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
            if (typeof p.receiveQsbEnabled === "boolean") receiveQsbEnabledCheck.checked = p.receiveQsbEnabled;
            if (typeof p.receiveCrackleEnabled === "boolean") receiveCrackleEnabledCheck.checked = p.receiveCrackleEnabled;
            if (typeof p.receiveQrmEnabled === "boolean") receiveQrmEnabledCheck.checked = p.receiveQrmEnabled;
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
            const wakeEnabledEl = document.getElementById("wake-auto-enabled");
            const wakeTimeEl = document.getElementById("wake-auto-time");
            if (typeof p.wakeAutoEnabled === "boolean" && wakeEnabledEl) {
                wakeEnabledEl.checked = p.wakeAutoEnabled;
                wakeAutoEnabled = p.wakeAutoEnabled;
            }
            const wakeTimeOut = document.getElementById("wake-auto-time-out");
            if (p.wakeIdleMinutes && wakeTimeEl) {
                wakeTimeEl.value = p.wakeIdleMinutes;
                wakeIdleMs = Number(p.wakeIdleMinutes) * 60000;
                if (wakeTimeOut) wakeTimeOut.textContent = `${p.wakeIdleMinutes} min`;
                const aboveLimit = Number(p.wakeIdleMinutes) > 15;
                wakeTimeEl.classList.toggle("is-over-limit", aboveLimit);
                wakeTimeEl.style.accentColor = aboveLimit ? "#ff5252" : "";
                if (aboveLimit) wakeTimeEl.style.setProperty("--slider-color", "#ff5252");
                else wakeTimeEl.style.removeProperty("--slider-color");
            }
            const wakeTimeRow = document.getElementById("wake-auto-time-row");
            if (wakeTimeRow) setElementDisplay(wakeTimeRow, wakeAutoEnabled ? "flex" : "none");
            if (typeof p.randomToneEnabled === "boolean") randomToneEnabledCheck.checked = p.randomToneEnabled;
            if (p.randomToneRange !== undefined) randomToneRangeSlider.value = p.randomToneRange;
            if (typeof p.randomWpmEnabled === "boolean") randomWpmEnabledCheck.checked = p.randomWpmEnabled;
            if (p.randomWpmRange !== undefined) randomWpmRangeSlider.value = p.randomWpmRange;
            if (p.charGap) { charGapSlider.value = p.charGap; charGapMult = Number(p.charGap); charGapOut.textContent = `${charGapMult.toFixed(1)}x dit`; }
            if (p.maxGap) { maxGapSlider.value = p.maxGap; maxGapMult = Number(p.maxGap); maxGapOut.textContent = `${maxGapMult}x dit`; }
            if (typeof p.strictGap === "boolean") { strictGapCheck.checked = p.strictGap; setElementDisplay(maxGapRow, p.strictGap ? "flex" : "none"); }
            if (typeof p.softError === "boolean" && softErrorCheck) { softErrorCheck.checked = p.softError; }
            if (typeof p.skipAfterThreeErrors === "boolean" && skipAfterThreeErrorsCheck) { skipAfterThreeErrorsCheck.checked = p.skipAfterThreeErrors; }
            if (p.skipAfterErrorsCount !== undefined && skipAfterErrorsSlider) { skipAfterErrorsSlider.value = p.skipAfterErrorsCount; }
            if (typeof p.soundFeedback === "boolean" && soundFeedbackCheck) { soundFeedbackCheck.checked = p.soundFeedback; }
            if (p.receiveRevealDelay !== undefined) {
                receiveRevealDelaySlider.value = p.receiveRevealDelay;
                receiveRevealDelayOut.textContent = `${receiveRevealDelaySlider.value} s`;
            }
            if (p.lessonLen) lessonLen.value = p.lessonLen;
            if (p.lessonDirection && lessonDirection) {
                lessonDirection.value = p.lessonDirection === "qso" ? "receive" : p.lessonDirection;
            }
            if (["q", "letters", "mixed"].includes(p.shortcutsCategory)) shortcutsCategory.value = p.shortcutsCategory;
            if (["common", "rare", "all"].includes(p.shortcutsFrequency)) shortcutsFrequency.value = p.shortcutsFrequency;
            const callsignSuffix = document.getElementById("callsign-suffix");
            if (p.callsignSuffix && callsignSuffix) callsignSuffix.value = p.callsignSuffix;
            if (p.fileOrder === "random" || p.fileOrder === "seq") fileOrder.value = p.fileOrder;
            if (p.kochStage && kochStage) kochStage.value = p.kochStage;
            if (p.kochScope && kochScope) kochScope.value = p.kochScope;
            if (p.lessonType) lessonType.value = p.lessonType;
            if (p.qsoType && qsoType) qsoType.value = p.qsoType;
            if (p.prog) {
                document.querySelectorAll(".mode-btn").forEach(b => {
                    b.classList.toggle("active-mode", b.dataset.prog === String(p.prog));
                });
            }
            if (typeof p.reversePaddles === "boolean" && reversePaddlesEl) reversePaddlesEl.checked = p.reversePaddles;
        } catch (e) {
            console.error("Nie udało się wczytać zapisanych ustawień:", e);
        }
    }

    // Odświeżenie kontrolek po wczytaniu.
    if (freqSlider) freqSlider.dispatchEvent(new Event('input'));
    updateTxVariationStatus();
    if (charGapSlider) charGapSlider.dispatchEvent(new Event('input'));
    if (maxGapSlider) maxGapSlider.dispatchEvent(new Event('input'));
    updatePlaybackGapControls();
    updateReceiveNoiseControls();

    updateTiming();
    if (currentOut) sendDonglePaddleSwap();
}



if (myCallInput) {
    myCallInput.addEventListener("input", () => {
        myCallInput.value = myCallInput.value.toUpperCase();
        updateLessonControlsUI();
        saveSettings();
        if (lessonType.value === "qso") nextLessonWord();
    });
}

[wpmSlider, playbackWpmSlider, playbackLetterGapSlider, playbackWordGapSlider, playbackCustomGapsEnabledCheck, receiveNoiseEnabledCheck, receiveQsbEnabledCheck, receiveCrackleEnabledCheck, receiveQrmEnabledCheck, receiveNoiseLevelSlider, rxWpmSlider, syncCheck, syncPlaybackCheck, receiveRevealDelaySlider, volSlider, freqSlider, randomToneEnabledCheck, randomToneRangeSlider, randomWpmEnabledCheck, randomWpmRangeSlider, charGapSlider, maxGapSlider, strictGapCheck,
    softErrorCheck, skipAfterThreeErrorsCheck, skipAfterErrorsSlider, soundFeedbackCheck, lessonDirection, lessonType, qsoType, shortcutsCategory, shortcutsFrequency, lessonLen, document.getElementById("callsign-suffix"), fileOrder, kochStage, kochScope,
    reversePaddlesEl].forEach(el => {
        if (el) el.addEventListener("change", saveSettings);
    });

document.querySelectorAll(".mode-btn").forEach(btn => btn.addEventListener("click", saveSettings));

const helpLink = document.getElementById("help-link");
if (helpLink) {
    helpLink.addEventListener("click", event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const helpWindow = window.open(helpLink.href, "cw-help");
        if (helpWindow) helpWindow.focus();
        else window.location.assign(helpLink.href);
    });
}

loadSettings();
const skipAfterErrorsRow = document.getElementById("skip-after-errors-row");
const skipAfterErrorsOut = document.getElementById("skip-after-errors-out");
// Aktualizacja limitu błędów.
function updateSkipAfterErrorsUI() {
    if (skipAfterErrorsRow && skipAfterThreeErrorsCheck) {
        setElementDisplay(skipAfterErrorsRow, skipAfterThreeErrorsCheck.checked ? "flex" : "none");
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

updateLessonControlsUI();

nextLessonWord(true, false);

// Przywrócenie ustawień domyślnych.
const resetSettingsBtn = document.getElementById("reset-settings-btn");
if (resetSettingsBtn) {
    resetSettingsBtn.addEventListener("click", async () => {
        const settingsDialog = document.getElementById("settings-drawer");
        const settingsToggleBtn = document.getElementById("toggle-settings-btn");
        const reopenSettingsOnCancel = settingsDialog && settingsDialog.open &&
            window.matchMedia("(max-width: 700px)").matches;
        if (reopenSettingsOnCancel) settingsDialog.close();

        const confirmed = await showConfirm({
            title: "Przywrócić ustawienia domyślne?",
            msg: "Wszystkie ustawienia zostaną przywrócone do wartości domyślnych. Tej operacji nie można cofnąć.",
            okText: "Resetuj",
            cancelText: "Anuluj",
            icon: "↻",
            danger: true
        });
        if (!confirmed) {
            if (reopenSettingsOnCancel) {
                settingsDialog.showModal();
                if (settingsToggleBtn) settingsToggleBtn.setAttribute("aria-expanded", "true");
            }
            return;
        }

        localStorage.removeItem("cwTrainerPrefs");
        window.location.reload();
    });
}

inSel.addEventListener("change", bindPorts);
outSel.addEventListener("change", bindPorts);
updateTiming();
initAudio();
["pointerdown", "keydown", "touchstart"].forEach(ev => document.addEventListener(ev, initAudio, { once: true }));

// Utrzymanie ekranu aktywnego podczas ćwiczeń.
let wakeLock = null;
let wakeIdleTimeout = null;

async function requestWakeLock() {
    if (!("wakeLock" in navigator) || document.visibilityState !== "visible") return;
    try {
        if (wakeLock) return;
        wakeLock = await navigator.wakeLock.request("screen");
        wakeLock.addEventListener("release", () => { wakeLock = null; });
    } catch (e) { }
}

async function releaseWakeLock() {
    if (!wakeLock) return;
    try { await wakeLock.release(); } catch (e) { }
    wakeLock = null;
}

function resetWakeIdleTimer() {
    if (wakeIdleTimeout) clearTimeout(wakeIdleTimeout);
    if (!wakeAutoEnabled) {
        releaseWakeLock();
        return;
    }
    requestWakeLock();
    wakeIdleTimeout = setTimeout(() => {
        releaseWakeLock();
        wakeIdleTimeout = null;
    }, wakeIdleMs);
}

document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") resetWakeIdleTimer();
});
["pointerdown", "keydown", "touchstart"].forEach(ev => document.addEventListener(ev, resetWakeIdleTimer));
document.addEventListener("cwActivity", resetWakeIdleTimer);
document.addEventListener("cwStopActivity", () => resetWakeIdleTimer());
resetWakeIdleTimer();

const wakeEnabledEl = document.getElementById("wake-auto-enabled");
const wakeTimeEl = document.getElementById("wake-auto-time");
if (wakeEnabledEl) {
    wakeEnabledEl.addEventListener("change", () => {
        wakeAutoEnabled = wakeEnabledEl.checked;
        const wakeTimeRow = document.getElementById("wake-auto-time-row");
        if (wakeTimeRow) setElementDisplay(wakeTimeRow, wakeAutoEnabled ? "flex" : "none");
        if (wakeAutoEnabled) resetWakeIdleTimer();
        else releaseWakeLock();
        saveSettings();
    });
}
if (wakeTimeEl) {
    wakeTimeEl.addEventListener("input", () => {
        wakeIdleMs = Number(wakeTimeEl.value) * 60000;
        const wakeTimeOut = document.getElementById("wake-auto-time-out");
        if (wakeTimeOut) wakeTimeOut.textContent = `${wakeTimeEl.value} min`;
        const aboveLimit = Number(wakeTimeEl.value) > 15;
        wakeTimeEl.classList.toggle("is-over-limit", aboveLimit);
        wakeTimeEl.style.accentColor = aboveLimit ? "#ff5252" : "";
        if (aboveLimit) wakeTimeEl.style.setProperty("--slider-color", "#ff5252");
        else wakeTimeEl.style.removeProperty("--slider-color");
        resetWakeIdleTimer();
    });
    wakeTimeEl.addEventListener("change", () => {
        wakeIdleMs = Number(wakeTimeEl.value) * 60000;
        const wakeTimeOut = document.getElementById("wake-auto-time-out");
        if (wakeTimeOut) wakeTimeOut.textContent = `${wakeTimeEl.value} min`;
        const aboveLimit = Number(wakeTimeEl.value) > 15;
        wakeTimeEl.classList.toggle("is-over-limit", aboveLimit);
        wakeTimeEl.style.accentColor = aboveLimit ? "#ff5252" : "";
        if (aboveLimit) wakeTimeEl.style.setProperty("--slider-color", "#ff5252");
        else wakeTimeEl.style.removeProperty("--slider-color");
        resetWakeIdleTimer();
        saveSettings();
    });
}

// Inicjalizacja połączenia MIDI.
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
// Tryb pełnoekranowy.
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

// Instalacja aplikacji i podpowiedzi iOS.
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

// Synchronizacja wyglądu suwaków.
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
