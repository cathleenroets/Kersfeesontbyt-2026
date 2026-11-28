/* =========================================================
   KERSFEESONTBYT 2026 – FINALE INTERAKTIEWE JAVASCRIPT
   ========================================================= */

"use strict";

const RSVP_ENDPOINT = "https://script.google.com/macros/s/AKfycbzPYztgq2JJbRP9YkfjQFUFfMfJ2SS8CKtSr3bqhTXsKLzBISWVIXswJLYv2-4lTGP6/exec";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const globe = $("#snowglobe");
const globeSnow = $("#globeSnow");
const revealButton = $("#revealInvitation");
const globeInstruction = $("#globeInstruction");
const navigation = $("#sceneNavigation");
const footer = $(".site-footer");
const musicToggle = $("#musicToggle");
const musicLabel = $("#musicLabel");
const form = $("#rsvpForm");
const formStatus = $("#formStatus");
const submitButton = $("#submitButton");
const photoInput = $("#photos");
const photoNames = $("#photoNames");

const sceneOrder = ["snowglobeScene", "invitationScene", "detailsScene", "countdownScene", "rsvpScene", "wishesScene", "closingScene"];
const scenes = sceneOrder.map(id => document.getElementById(id)).filter(Boolean);
let currentScene = "snowglobeScene";
let invitationRevealed = false;
let revealTimer = null;

function showScene(sceneId) {
    const nextScene = document.getElementById(sceneId);
    if (!nextScene) return;

    scenes.forEach(scene => {
        scene.classList.remove("active");
        scene.hidden = true;
    });

    nextScene.hidden = false;
    void nextScene.offsetWidth;
    nextScene.classList.add("active");
    currentScene = sceneId;

    if (navigation) navigation.hidden = sceneId === "snowglobeScene";
    if (footer) footer.style.display = sceneId === "snowglobeScene" ? "none" : "";

    $$(".nav-dot").forEach(dot => {
        const active = dot.dataset.scene === sceneId;
        dot.classList.toggle("active", active);
        if (active) dot.setAttribute("aria-current", "step");
        else dot.removeAttribute("aria-current");
    });

    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    if (sceneId !== "snowglobeScene") createSceneSparkles();
}

function createSceneSparkles() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const symbols = ["✦", "✧", "❄", "·"];
    for (let i = 0; i < 18; i++) {
        const sparkle = document.createElement("span");
        sparkle.className = "scene-sparkle";
        sparkle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        sparkle.style.left = `${8 + Math.random() * 84}%`;
        sparkle.style.top = `${12 + Math.random() * 76}%`;
        sparkle.style.setProperty("--sparkle-delay", `${Math.random() * .55}s`);
        document.body.appendChild(sparkle);
        window.setTimeout(() => sparkle.remove(), 1500);
    }
}

showScene("snowglobeScene");

$$('[data-next]').forEach(button => button.addEventListener("click", () => showScene(button.dataset.next)));
$$('.nav-dot').forEach(dot => dot.addEventListener("click", () => showScene(dot.dataset.scene)));

/* Sneeubol: sneeu bou geleidelik op met elke tik of foonbeweging. */
let snowBurstCount = 0;
let snowflakeCount = 0;
const MAX_GLOBE_FLAKES = 190;
let motionEnabled = false;
let previousMotion = null;
let lastShakeAt = 0;
function addGlobeSnow(amount = 28, burst = false) {
    if (!globeSnow) return;
    const available = Math.max(0, MAX_GLOBE_FLAKES - snowflakeCount);
    const count = Math.min(amount, available);
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
        const flake = document.createElement("span");
        flake.className = "flake";
        flake.textContent = Math.random() > .62 ? "❄" : "•";
        flake.style.left = `${Math.random() * 100}%`;
        flake.style.animationDuration = `${2.4 + Math.random() * 3.8}s`;
        flake.style.animationDelay = `${Math.random() * .7}s`;
        flake.style.fontSize = `${5 + Math.random() * (burst ? 13 : 9)}px`;
        if (burst) flake.classList.add("flake-burst");
        fragment.appendChild(flake);
    }

    globeSnow.appendChild(fragment);
    snowflakeCount += count;
    window.setTimeout(() => {
        const flakes = globeSnow.querySelectorAll(".flake");
        flakes.forEach(flake => {
            if (flake.getBoundingClientRect().bottom > globeSnow.getBoundingClientRect().bottom - 2) {
                flake.remove();
                snowflakeCount = Math.max(0, snowflakeCount - 1);
            }
        });
    }, 7200);
}

function initialiseGlobeSnow() {
    globeSnow?.replaceChildren();
    snowflakeCount = 0;
    snowBurstCount = 0;
    addGlobeSnow(38, false);
}
initialiseGlobeSnow();

function stirSnowGlobe() {
    if (invitationRevealed || currentScene !== "snowglobeScene") return;
    snowBurstCount += 1;
    addGlobeSnow(34 + snowBurstCount * 7, true);

    if (globe) {
        globe.classList.remove("shaking");
        void globe.offsetWidth;
        globe.classList.add("shaking");
        window.setTimeout(() => globe.classList.remove("shaking"), 850);
    }

    if (globeInstruction) {
        const remaining = Math.max(0, 3 - snowBurstCount);
        globeInstruction.textContent = remaining > 0
            ? `Nog ${remaining} ${remaining === 1 ? "keer" : "kere"} ... die sneeu-magie bou op!`
            : "Die sneeu dwarrel ... jou uitnodiging word onthul!";
    }
    playSoftChime();
    if (snowBurstCount >= 3) revealInvitation();
}

function revealInvitation() {
    if (invitationRevealed) return;
    invitationRevealed = true;
    if (revealButton) revealButton.hidden = true;
        if (globeInstruction) globeInstruction.textContent = "Die Kersfees-magie word onthul ...";
    addGlobeSnow(55, true);
    globe?.classList.add("shaking");
    playMagicSound();
    clearTimeout(revealTimer);
    revealTimer = window.setTimeout(() => showScene("invitationScene"), 2100);
}

// Die eerste tik op die sneeubol vra, waar nodig, outomaties vir bewegingsensor-toestemming.
// Geen afsonderlike aktiveringsknoppie is nodig nie. Die tik laat terselfdertyd sneeu bykom.
if (globe) globe.addEventListener("click", () => {
    activateMotionSensor();
    stirSnowGlobe();
});
if (revealButton) revealButton.addEventListener("click", () => {
    activateMotionSensor();
    revealInvitation();
});

// Blaaie sonder toestemmingsvereiste (bv. Android) luister dadelik vir skud.
if ("DeviceMotionEvent" in window && typeof DeviceMotionEvent.requestPermission !== "function") {
    window.addEventListener("devicemotion", detectPhoneShake, { passive: true });
    motionEnabled = true;
}
// iOS: eerste aanraking enige plek op die sneeubol-toneel vra toestemming.
document.addEventListener("pointerdown", () => {
    if (currentScene === "snowglobeScene") activateMotionSensor();
}, { once: false });

async function activateMotionSensor() {
    if (motionEnabled || !("DeviceMotionEvent" in window)) return;
    try {
        // iOS vereis dat requestPermission direk uit 'n gebruikerhandeling geroep word.
        if (typeof DeviceMotionEvent.requestPermission === "function") {
            const permission = await DeviceMotionEvent.requestPermission();
            if (permission !== "granted") throw new Error("Toestemming nie toegestaan nie");
        }
        window.addEventListener("devicemotion", detectPhoneShake, { passive: true });
        motionEnabled = true;
        if (globeInstruction && currentScene === "snowglobeScene" && !invitationRevealed) globeInstruction.textContent = "Skud jou foon of tik weer op die sneeubol — elke beweging voeg meer sneeu by!";
    } catch (error) {
        console.info("Bewegingsensor nie beskikbaar nie:", error.message);
        if (globeInstruction) globeInstruction.textContent = "Tik op die sneeubol om meer sneeu te laat dwarrel, of gebruik die ontdekknoppie.";
    }
}

function detectPhoneShake(event) {
    if (invitationRevealed || currentScene !== "snowglobeScene") return;
    const acceleration = event.acceleration;
    const gravity = event.accelerationIncludingGravity;
    let strength = 0;
    if (acceleration && [acceleration.x, acceleration.y, acceleration.z].some(Number.isFinite)) {
        strength = Math.hypot(acceleration.x || 0, acceleration.y || 0, acceleration.z || 0);
    } else if (gravity && [gravity.x, gravity.y, gravity.z].some(Number.isFinite)) {
        const current = { x: gravity.x || 0, y: gravity.y || 0, z: gravity.z || 0 };
        if (previousMotion) strength = Math.hypot(current.x - previousMotion.x, current.y - previousMotion.y, current.z - previousMotion.z);
        previousMotion = current;
    }
    const now = Date.now();
    if (strength > 12 && now - lastShakeAt > 650) {
        lastShakeAt = now;
        stirSnowGlobe();
    }
}

/* Sagte, oorspronklike klankeffekte. Geen eksterne musiek word gespeel nie. */
let audioContext = null;
let chimeInterval = null;
let soundEnabled = false;

function getAudioContext() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioContext) audioContext = new AudioCtor();
    if (audioContext.state === "suspended") audioContext.resume();
    return audioContext;
}

function playTone(frequency, delay = 0, duration = 1.25, volume = .035) {
    const context = getAudioContext();
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime + delay;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + .06);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + .05);
}

function playMagicSound() {
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => playTone(frequency, index * .13, 1.45, .04));
}

function playSoftChime() {
    if (!soundEnabled) return;
    const notes = [523.25, 587.33, 659.25, 783.99, 880];
    playTone(notes[Math.floor(Math.random() * notes.length)], 0, 1.1, .018);
}

if (musicToggle) {
    musicToggle.addEventListener("click", async () => {
        try {
            getAudioContext();
            soundEnabled = !soundEnabled;
            musicToggle.setAttribute("aria-pressed", String(soundEnabled));
            if (musicLabel) musicLabel.textContent = soundEnabled ? "Klankeffekte aan" : "Klankeffekte af";
            if (soundEnabled) {
                playSoftChime();
                chimeInterval = window.setInterval(playSoftChime, 6500);
            } else {
                clearInterval(chimeInterval);
            }
        } catch (error) {
            soundEnabled = false;
            if (musicLabel) musicLabel.textContent = "Klank nie beskikbaar nie";
            console.warn("Klank kon nie begin nie:", error);
        }
    });
}

/* Aftelling na 25 Desember 2026 om 09:00 Suid-Afrikaanse plaaslike tyd. */
const christmasDate = Date.parse("2026-12-25T09:00:00+02:00");
function updateCountdown() {
    const ids = ["days", "hours", "minutes", "seconds"];
    const nodes = ids.map(id => document.getElementById(id));
    if (nodes.some(node => !node)) return;
    let remaining = christmasDate - Date.now();
    const message = $("#countdownMessage");
    if (remaining <= 0) {
        nodes.forEach(node => node.textContent = "00");
        if (message) message.textContent = "Vandag is Kersfees! Ons hoop jy geniet elke oomblik.";
        return;
    }
    const days = Math.floor(remaining / 86400000); remaining %= 86400000;
    const hours = Math.floor(remaining / 3600000); remaining %= 3600000;
    const minutes = Math.floor(remaining / 60000); remaining %= 60000;
    const seconds = Math.floor(remaining / 1000);
    [days, hours, minutes, seconds].forEach((value, index) => nodes[index].textContent = String(value).padStart(2, "0"));
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

/* Meerstap-RSVP-vorm */
const formSteps = $$(".form-step");
let currentFormStep = 1;
const totalFormSteps = formSteps.length;

function showFormStep(stepNumber) {
    currentFormStep = Math.min(Math.max(stepNumber, 1), totalFormSteps);
    formSteps.forEach(step => {
        const active = Number(step.dataset.step) === currentFormStep;
        step.hidden = !active;
        step.classList.toggle("active", active);
    });
    const heading = $(`.form-step[data-step="${currentFormStep}"] h3`);
    if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
    }
}

function validateCurrentStep() {
    const step = $(`.form-step[data-step="${currentFormStep}"]`);
    if (!step) return true;
    for (const field of step.querySelectorAll("[required]")) {
        if (!field.checkValidity()) {
            field.reportValidity();
            field.focus();
            return false;
        }
    }
    return true;
}

$$('[data-form-next]').forEach(button => button.addEventListener("click", () => {
    if (validateCurrentStep() && currentFormStep < totalFormSteps) showFormStep(currentFormStep + 1);
}));
$$('[data-form-back]').forEach(button => button.addEventListener("click", () => {
    if (currentFormStep > 1) showFormStep(currentFormStep - 1);
}));
if (formSteps.length) showFormStep(1);

/* Foto-keuse: voorskou, verwydering en validasie */
const MAX_PHOTOS = 10;
const MAX_ORIGINAL_BYTES = 15 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const photoPreviews = $("#photoPreviews");
let selectedPhotos = []; // { file, url }

function showPhotoMessage(text) {
    if (photoNames) photoNames.textContent = text || "";
}

function renderPhotos() {
    if (!photoPreviews) return;
    photoPreviews.replaceChildren();
    selectedPhotos.forEach((item, index) => {
        const li = document.createElement("li");
        li.className = "photo-preview";
        const img = document.createElement("img");
        img.src = item.url;
        img.alt = `Voorskou van ${item.file.name}`;
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "photo-remove";
        remove.setAttribute("aria-label", `Verwyder ${item.file.name}`);
        remove.textContent = "×";
        remove.addEventListener("click", () => {
            URL.revokeObjectURL(item.url);
            selectedPhotos.splice(index, 1);
            renderPhotos();
        });
        li.append(img, remove);
        photoPreviews.appendChild(li);
    });
    showPhotoMessage(selectedPhotos.length
        ? `${selectedPhotos.length} van ${MAX_PHOTOS} foto's gekies.`
        : "");
}

function clearPhotos() {
    selectedPhotos.forEach(item => URL.revokeObjectURL(item.url));
    selectedPhotos = [];
    if (photoInput) photoInput.value = "";
    renderPhotos();
}

if (photoInput) {
    photoInput.addEventListener("change", () => {
        const incoming = Array.from(photoInput.files || []);
        photoInput.value = ""; // laat dieselfde foto weer toe as dit verwyder is
        const problems = [];
        for (const file of incoming) {
            if (selectedPhotos.length >= MAX_PHOTOS) { problems.push("Maksimum tien foto's."); break; }
            if (!ALLOWED_TYPES.includes(file.type)) { problems.push(`${file.name}: gebruik JPG, PNG, WEBP of GIF.`); continue; }
            if (file.size > MAX_ORIGINAL_BYTES) { problems.push(`${file.name}: groter as 15 MB.`); continue; }
            selectedPhotos.push({ file, url: URL.createObjectURL(file) });
        }
        renderPhotos();
        if (problems.length) showPhotoMessage(`${photoNames.textContent} ${problems.join(" ")}`.trim());
    });
}

async function readPhoto(file) {
    // Verklein na JPEG sodat tien foto's betroubaar deur Apps Script kan gaan.
    const imageUrl = URL.createObjectURL(file);
    try {
        const image = new Image();
        image.src = imageUrl;
        try { await image.decode(); }
        catch { throw new Error(`Die foto "${file.name}" se formaat kon nie gelees word nie. Probeer 'n JPG- of PNG-weergawe.`); }
        const maxSide = 1600;
        const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d", { alpha: false });
        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", .78));
        if (!blob) throw new Error(`Die foto "${file.name}" kon nie verwerk word nie.`);
        const data = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result).split(",")[1]);
            reader.onerror = () => reject(new Error(`Die foto "${file.name}" kon nie gelees word nie.`));
            reader.readAsDataURL(blob);
        });
        return { name: file.name.replace(/\.[^.]+$/, "") + ".jpg", mimeType: "image/jpeg", data };
    } finally {
        URL.revokeObjectURL(imageUrl);
    }
}

/* RSVP-stuur */
let submissionId = null; // dieselfde ID word by herpogings gebruik sodat die bediener duplikate kan uitken
let isSubmitting = false;

function setStatus(type, text) {
    if (!formStatus) return;
    formStatus.className = "form-status" + (type ? ` ${type}` : "");
    formStatus.textContent = text || "";
}

function validateAllSteps() {
    for (const step of formSteps) {
        for (const field of step.querySelectorAll("[required]")) {
            if (!field.checkValidity()) {
                showFormStep(Number(step.dataset.step));
                field.reportValidity();
                field.focus();
                return false;
            }
        }
    }
    return true;
}

function newSubmissionId() {
    if (window.crypto?.randomUUID) return crypto.randomUUID();
    return "rsvp-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}

if (form) {
    form.addEventListener("submit", async event => {
        event.preventDefault();
        if (isSubmitting) return;
        setStatus("", "");
        if (!validateAllSteps()) return;

        const consent = $("#photoConsent")?.checked === true;
        if (selectedPhotos.length && !consent) {
            setStatus("error", "Bevestig asseblief dat jy toestemming het om die foto's te deel.");
            $("#photoConsent")?.focus();
            return;
        }

        isSubmitting = true;
        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = selectedPhotos.length ? "Besig om foto's en RSVP te stuur ..." : "Besig om jou RSVP te stuur ...";
        }
        setStatus("", selectedPhotos.length ? "Foto's word verklein en gestuur. Dit kan 'n rukkie neem; moet asseblief nie die bladsy toemaak nie." : "");

        let phase = "voorbereiding";
        try {
            const photos = [];
            for (const item of selectedPhotos) photos.push(await readPhoto(item.file));

            const payload = Object.fromEntries(new FormData(form).entries());
            delete payload.photos;
            delete payload.photoConsent;
            payload.attendees = Number(payload.attendees);
            payload.photos = photos;
            payload.photoConsent = consent;
            submissionId = submissionId || newSubmissionId();
            payload.submissionId = submissionId;

            phase = "versending";
            const controller = new AbortController();
            const timeout = window.setTimeout(() => controller.abort(), 120000);
            let response;
            try {
                response = await fetch(RSVP_ENDPOINT, {
                    method: "POST",
                    headers: { "Content-Type": "text/plain;charset=utf-8" },
                    body: JSON.stringify(payload),
                    redirect: "follow",
                    signal: controller.signal
                });
            } finally {
                window.clearTimeout(timeout);
            }

            phase = "antwoord";
            if (!response.ok) throw new Error(`Die RSVP-diens het met 'n fout geantwoord (kode ${response.status}).`);
            let result;
            try { result = await response.json(); }
            catch { throw new Error("Die RSVP-diens het 'n onverwagte antwoord gegee. Jou RSVP is dalk nie gestoor nie."); }
            if (!result.success) throw new Error(result.message || "Jou RSVP kon nie gestoor word nie.");

            setStatus("success", result.duplicate
                ? "Jou RSVP is reeds ontvang. Baie dankie!"
                : "Baie dankie! Jou RSVP is suksesvol ontvang. Ons sien baie uit daarna om saam Kersfees te vier.");
            form.reset();
            clearPhotos();
            submissionId = null;
            showFormStep(1);
        } catch (error) {
            console.error("RSVP-fout (" + phase + "):", error);
            let message;
            if (error.name === "AbortError") {
                message = "Die versending het te lank geneem. Probeer asseblief weer, of stuur minder foto's.";
            } else if (error instanceof TypeError) {
                message = "Ons kon nie bevestig dat die RSVP-diens jou vorm ontvang het nie. Dit kan jou internet wees, maar ook 'n probleem aan ons kant. Probeer asseblief weer.";
            } else {
                message = error.message;
            }
            setStatus("error", `${message} Jou antwoorde is behou. Indien dit voortduur, kontak ons asseblief by 082 445 9064 (WhatsApp).`);
        } finally {
            isSubmitting = false;
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.innerHTML = 'Stuur my RSVP <span>✧</span>';
            }
        }
    });
}

/* Kalender (.ics-aflaai) */
const calendarButton = $("#addToCalendar");
if (calendarButton) calendarButton.addEventListener("click", () => {
    const lines = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Roets Kersfeesontbyt//AF", "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        "UID:kersfeesontbyt-2026@roets",
        "DTSTAMP:20261128T000000Z",
        "DTSTART:20261225T070000Z", // 09:00 SAST
        "DTEND:20261225T100000Z",
        "SUMMARY:Kersfeesontbyt",
        "DESCRIPTION:Kom vier Kersfees saam met ons. RSVP voor 15 Desember 2026: 082 445 9064.",
        "LOCATION:168 Hornsnek\\, Plot 82\\, Strydfontein\\, Akasia\\, Suid-Afrika",
        "END:VEVENT", "END:VCALENDAR"
    ];
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Kersfeesontbyt-2026.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
});

/* Kerswensboom: wense word ornamente op die boom (slegs op hierdie toestel) */
const wishForm = $("#wishForm");
const wishInput = $("#wishInput");
const treeOrnaments = $("#treeOrnaments");
const wishList = $("#wishList");
const wishCount = $("#wishCount");
const MAX_ORNAMENTS = 24;
let wishTotal = 0;
const ornamentColours = ["#d9bd7c", "#f0dfb5", "#e8a0a8", "#9cc3e6", "#fff4d6"];
// Posisies binne die boomdriehoek (persentasie van die boom se breedte/hoogte)
function ornamentPosition(index) {
    const row = Math.min(5, Math.floor(Math.sqrt(index)));
    const top = 22 + row * 12 + Math.random() * 6;
    const halfWidth = 8 + (top - 15) * 0.55;
    const left = 50 + (Math.random() * 2 - 1) * halfWidth;
    return { top, left };
}

if (wishForm) wishForm.addEventListener("submit", event => {
    event.preventDefault();
    const text = (wishInput?.value || "").trim();
    if (!text) { wishInput?.focus(); return; }

    wishTotal += 1;
    if (treeOrnaments) {
        if (treeOrnaments.children.length >= MAX_ORNAMENTS) treeOrnaments.firstElementChild.remove();
        const { top, left } = ornamentPosition(treeOrnaments.children.length + 1);
        const ornament = document.createElement("span");
        ornament.className = "ornament";
        ornament.textContent = "●";
        ornament.style.top = `${top}%`;
        ornament.style.left = `${left}%`;
        ornament.style.color = ornamentColours[wishTotal % ornamentColours.length];
        ornament.title = text;
        treeOrnaments.appendChild(ornament);
    }
    if (wishList) {
        const item = document.createElement("li");
        item.textContent = text; // textContent: geen HTML-inspuiting
        wishList.prepend(item);
        while (wishList.children.length > 6) wishList.lastElementChild.remove();
    }
    if (wishCount) wishCount.textContent = wishTotal === 1
        ? "Jou eerste wens hang aan die boom!"
        : `${wishTotal} wense hang nou aan die boom.`;
    wishInput.value = "";
    createSceneSparkles();
    playSoftChime();
});

/* Herbegin die ervaring */
const restartButton = $("#restartExperience");
if (restartButton) restartButton.addEventListener("click", () => {
    invitationRevealed = false;
    clearTimeout(revealTimer);
    if (globe) globe.classList.remove("shaking");
    if (revealButton) revealButton.hidden = false;
    if (globeInstruction) globeInstruction.textContent = "Tik op die sneeubol of skud jou foon om die sneeu te laat dwarrel.";
    initialiseGlobeSnow();
    treeOrnaments?.replaceChildren();
    wishList?.replaceChildren();
    wishTotal = 0;
    if (wishCount) wishCount.textContent = "Die boom wag vir sy eerste wens.";
    showScene("snowglobeScene");
});

/* Klein sprankel wanneer die agtergrond aangeraak word. */
document.addEventListener("click", event => {
    if (event.target.closest("button, a, input, textarea, label")) return;
    const sparkle = document.createElement("span");
    sparkle.textContent = "✦";
    Object.assign(sparkle.style, {
        position: "fixed", left: `${event.clientX}px`, top: `${event.clientY}px`,
        color: "#e4c987", fontSize: "17px", pointerEvents: "none", zIndex: "999",
        animation: "sparkleDisappear 1s ease forwards"
    });
    document.body.appendChild(sparkle);
    window.setTimeout(() => sparkle.remove(), 1000);
});

console.info("Kersfeesontbyt 2026: interaktiewe ervaring gelaai.");
