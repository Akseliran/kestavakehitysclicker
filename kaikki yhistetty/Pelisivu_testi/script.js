const energyEl = document.getElementById("energy");
const messageEl = document.getElementById("message");
const tabName = document.getElementById("title");
const energyPerSecond = document.getElementById("EPSShow");
const ascend = document.getElementById("ascendText");
const mainButton = document.getElementById("main-button");

let clickGainSum = 0;

// ================= CRANK SETTINGS =================
const CLICK_SPIN = 1.5;   // revolutions per second added by each click
const MAX_SPIN = 4;       // top speed in revolutions per second
const FRICTION = 2;       // higher = the crank stops sooner

async function refreshStatus() {
    const res = await fetch("/status");
    const data = await res.json();
    energyEl.textContent = data.energy.toFixed(1);

    // Update shop counts and current prices
    const ownedKeys = [
        "cursorOwned",
        "cursorOwned2",
        "cursorOwned3",
        "cursorOwned4",
        "cursorOwned5",
        "cursorOwned6"
    ];

    for (let i = 1; i <= 6; i++) {
        const countEl = document.getElementById(`count${i}`);
        const priceEl = document.getElementById(`price${i}`);
        const gainEl = document.getElementById(`gain${i}`);
        if (gainEl && data.gains) gainEl.textContent = Number(data.gains[`upgrade${i}`].toFixed(2));
        if (countEl) countEl.textContent = `${data[ownedKeys[i - 1]]} ostettu`;
        if (priceEl && data.prices) priceEl.textContent = data.prices[`upgrade${i}`];
    }

    const clickMultEl = document.getElementById("clickMultCount");
    if (clickMultEl) clickMultEl.textContent = `x${data.cursorUpgrades.toFixed(2)}`;

    const ascendCountEl = document.getElementById("ascendCount");
    if (ascendCountEl) ascendCountEl.textContent = `Taso ${data.ascension}`;
}

async function refreshAscend() {
    const res = await fetch("/AscendCheck");
    const data = await res.json();
    const bonusPercent = (data.bonus - 1) * 100;
    ascend.textContent = `Ascension ${data.ascension} (+${bonusPercent.toFixed(1)}% to all upgrades)`;
}

// SAVE LOAD RESET (ihan sairaan vibekoodattu en jaksanu alkaa opettelee miten toimii)
document.getElementById("save").addEventListener("click", async () => {
    const res = await fetch("/save");
    const data = await res.json();

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "save.json";
    a.click();

    URL.revokeObjectURL(url);
});

async function loadFromFile(file) {
    if (!file) return;
    try {
        const data = JSON.parse(await file.text());
        const res = await fetch("/load", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        messageEl.textContent = await res.json();
        refreshStatus();
        refreshAscend();
    } catch (err) {
        messageEl.textContent = "Could not read that file";
    }
}

const loadBtn = document.getElementById("load");
const fileInput = document.createElement("input");
fileInput.type = "file";
fileInput.accept = ".json,application/json";

loadBtn.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => {
    loadFromFile(fileInput.files[0]);
    fileInput.value = "";
});

loadBtn.addEventListener("dragover", (e) => e.preventDefault());
loadBtn.addEventListener("drop", (e) => {
    e.preventDefault();
    loadFromFile(e.dataTransfer.files[0]);
});

document.getElementById("reset").addEventListener("click", async () => {
    if (!confirm("Reset the game? This deletes all progress.")) return;
    const res = await fetch("/reset", { method: "POST" });
    messageEl.textContent = await res.json();
    refreshStatus();
    refreshAscend();
});

// tosi hienot ja kivat tick hommat jotka varmaan päivittää liian usein
setInterval(async () => {
    const res = await fetch("/eps");
    const data = await res.json();
    energyEl.textContent = data.energy.toFixed(1);
    tabName.textContent = `${data.energy.toFixed(1)}W - Energy Clicker`;
}, 10);

setInterval(async () => {
    const res = await fetch("/eps");
    const data = await res.json();

    const clickPerSecond = clickGainSum;
    clickGainSum = 0;
    energyPerSecond.textContent = `You are producing ${(data.eps + clickPerSecond).toFixed(1)}W per second`;
}, 1000);

// ================= SHOP =================
const shop = document.getElementById("shop");
const shopToggle = document.getElementById("shop-toggle");

shopToggle.addEventListener("click", function () {
    shop.classList.toggle("open");
    shopToggle.classList.toggle("open");

    shopToggle.textContent = shop.classList.contains("open")
        ? "Sulje ▶"
        : "Kauppa ◀";
});

// ================= SOUNDS & VOLUME =================
const audioContext = new AudioContext();
const buySound = { buffer: null };
const crankSound = { buffer: null };

const volumeSlider = document.getElementById("myRange");
const savedVolume = localStorage.getItem("volume");
if (savedVolume !== null) {
    volumeSlider.value = savedVolume;
}
volumeSlider.addEventListener("input", (e) => {
    localStorage.setItem("volume", e.target.value);
});

async function loadSound(sound, file) {
    try {
        const res = await fetch(file);
        const data = await res.arrayBuffer();
        sound.buffer = await audioContext.decodeAudioData(data);
    } catch (err) {
        console.error("Could not load sound:", file, err);
    }
}

loadSound(buySound, "sounds/buy.mp3");
loadSound(crankSound, "sounds/crank.wav");

function playSound(sound) {
    if (sound.buffer == null) return;

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    let volume = localStorage.getItem("volume");
    if (volume == null) {
        volume = 50;
    }
    const gain = audioContext.createGain();
    gain.gain.value = volume / 100;

    const source = audioContext.createBufferSource();
    source.buffer = sound.buffer;
    source.connect(gain);
    gain.connect(audioContext.destination);
    source.start();
}

function playBuySound() {
    playSound(buySound);
}

async function handlePurchase(endpoint) {
    const res = await fetch(endpoint);
    const text = await res.json();
    messageEl.textContent = text;
    if (text.startsWith("You bought")) {
        playBuySound();
    }
    refreshStatus();
}

// varmasti ois voinu tehä paljon tehokkaammin mutta oon laiska
document.getElementById("upgradeBtn").addEventListener("click", () => handlePurchase("/upgrade"));
document.getElementById("upgradeBtn2").addEventListener("click", () => handlePurchase("/upgrade2"));
document.getElementById("upgradeBtn3").addEventListener("click", () => handlePurchase("/upgrade3"));
document.getElementById("upgradeBtn4").addEventListener("click", () => handlePurchase("/upgrade4"));
document.getElementById("upgradeBtn5").addEventListener("click", () => handlePurchase("/upgrade5"));
document.getElementById("upgradeBtn6").addEventListener("click", () => handlePurchase("/upgrade6"));
document.getElementById("clickupgradeBtn").addEventListener("click", () => handlePurchase("/clickUpgrade"));

document.getElementById("AscensionBtn").addEventListener("click", async () => {
    if (!confirm("Ascend? This resets your energy and upgrades, but all upgrades become 10% stronger.")) return;
    const res = await fetch("/ascend");
    const text = await res.json();
    messageEl.textContent = text;
    if (text.startsWith("You ascended")) {
        playBuySound();
    }
    refreshAscend();
    refreshStatus();
});

// ================= HAND CRANK =================
const armImg = document.getElementById("crank-arm");
let angle = 0;            // current rotation in degrees
let spin = 0;             // current speed in revolutions per second
let lastFrame = performance.now();

function animateCrank(now) {
    const dt = Math.min((now - lastFrame) / 1000, 0.1);  // seconds since last frame
    lastFrame = now;

    spin = Math.max(0, spin - FRICTION * dt);   // friction slows it down
    if (spin < 0.01) spin = 0;                  // stop when very slow
    angle += spin * 360 * dt;                   // turn the arm

    armImg.style.transform = `rotate(${angle}deg)`;
    requestAnimationFrame(animateCrank);
}

function kickCrank() {
    spin = Math.min(MAX_SPIN, spin + CLICK_SPIN);
}

// ================= MAIN BUTTON (THE CRANK) =================
mainButton.addEventListener("click", async function () {
    kickCrank();                 // <-- was: spin = Math.min(MAX_SPIN, spin + CLICK_SPIN);
    playSound(crankSound);

    try {
        const res = await fetch("/click");
        if (!res.ok) throw new Error("Click request failed");

        const data = await res.json();
        energyEl.textContent = Number(data.energy).toFixed(1);
        clickGainSum += Number(data.gain);
    } catch (err) {
        messageEl.textContent = "Could not generate energy!";
        console.error(err);
    }
});


requestAnimationFrame(animateCrank);
refreshStatus();
refreshAscend();