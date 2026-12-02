// ================= ELEMENTS =================
const energyEl = document.getElementById("energy");
const messageEl = document.getElementById("message");
const epsEl = document.getElementById("eps-display");
const mainButton = document.getElementById("main-button");

// ================= CRANK SETTINGS =================
const CLICK_SPIN = 1.5;   // revolutions per second added by each click
const MAX_SPIN = 4;       // top speed in revolutions per second
const FRICTION = 2;       // higher = the crank stops sooner
const POLL_MS = 250;      // how often the game asks the server for updates

// ================= STATUS =================
async function refreshStatus() {
    try {
        const res = await fetch("/status");
        if (!res.ok) throw new Error("Status request failed");

        const data = await res.json();
        energyEl.textContent = Number(data.energy).toFixed(1);
        epsEl.textContent = data.eps + " energy/s";
    } catch (err) {
        console.error("Could not update energy:", err);
    }
}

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

// Upgrade buttons
const upgrades = [
    { id: "upgradeBtn", endpoint: "/upgrade" },
    { id: "upgradeBtn2", endpoint: "/upgrade2" },
    { id: "upgradeBtn3", endpoint: "/upgrade3" },
    { id: "upgradeBtn4", endpoint: "/upgrade4" },
    { id: "upgradeBtn5", endpoint: "/upgrade5" },
    { id: "upgradeBtn6", endpoint: "/upgrade6" }
];

// ================= SOUNDS =================
// Web Audio API soittaa äänet heti ilman viivettä (new Audio() viivästelee)
const audioContext = new AudioContext();

// äänet ladataan muistiin valmiiksi kun sivu avautuu
const buySound = { buffer: null };
const crankSound = { buffer: null };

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
    if (sound.buffer == null) return; // ääni ei ole vielä latautunut

    // selain pitää äänet pausella kunnes käyttäjä klikkaa sivua
    if (audioContext.state == "suspended") {
        audioContext.resume();
    }

    // äänenvoimakkuus tulee main menun asetuksista (0-100), oletus 50
    let volume = localStorage.getItem("volume");
    if (volume == null) {
        volume = 50;
    }
    const gain = audioContext.createGain();
    gain.gain.value = volume / 100;

    // joka soitolle tehdään uusi source, joten äänet voi mennä päällekkäin
    const source = audioContext.createBufferSource();
    source.buffer = sound.buffer;
    source.connect(gain);
    gain.connect(audioContext.destination);
    source.start();
}

function playBuySound() {
    playSound(buySound);
}

upgrades.forEach(function (upgrade) {
    const button = document.getElementById(upgrade.id);

    if (!button) return;

    button.addEventListener("click", async function () {
        playBuySound();

        try {
            const res = await fetch(upgrade.endpoint);
            const data = await res.json();

            messageEl.textContent =
                typeof data === "string" ? data : data.message || "";

            await refreshStatus();
        } catch (err) {
            messageEl.textContent = "Upgrade failed!";
            console.error(err);
        }
    });
});

// ================= PIXEL HAND CRANK =================
const crankCanvas = document.getElementById("crank");
const ctx = crankCanvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const CX = 32, CY = 32;   // centre of the 64x64 sprite
const ARM = 15;           // arm length in pixels
let angle = 0;
let spin = 0;             // current speed in revolutions per second
let lastFrame = performance.now();

// Draw a square "pixel block" centred on x, y
function px(x, y, size, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
}

// Thick pixel line from the hub; each layer is a thinner, lighter pass on top
function pixelLine(a, length, sizes, colors) {
    for (let layer = 0; layer < sizes.length; layer++) {
        for (let d = 0; d <= length; d += 0.5) {
            px(CX + Math.cos(a) * d, CY + Math.sin(a) * d, sizes[layer], colors[layer]);
        }
    }
}

function drawHousing(c) {
    // Box with outline and bevel
    c.fillStyle = "#1a0f05"; c.fillRect(6, 6, 52, 52);
    c.fillStyle = "#613200"; c.fillRect(8, 8, 48, 48);
    c.fillStyle = "#8a4b0a"; c.fillRect(8, 8, 48, 2); c.fillRect(8, 8, 2, 48);
    c.fillStyle = "#3f2000"; c.fillRect(8, 54, 48, 2); c.fillRect(54, 8, 2, 48);

    // Corner bolts
    for (const [bx, by] of [[11, 11], [51, 11], [11, 51], [51, 51]]) {
        c.fillStyle = "#1a0f05"; c.fillRect(bx - 1, by - 1, 4, 4);
        c.fillStyle = "#D6A84B"; c.fillRect(bx, by, 2, 2);
    }

    // Round dial with a gold rim
    for (let y = 8; y < 56; y++) {
        for (let x = 8; x < 56; x++) {
            const d = Math.hypot(x + 0.5 - CX, y + 0.5 - CY);
            if (d <= 22) {
                c.fillStyle = d > 20 ? "#D6A84B" : "#2a1500";
                c.fillRect(x, y, 1, 1);
            }
        }
    }
}

function drawCrank() {
    // Short counterweight on the opposite side
    pixelLine(angle + Math.PI, 7, [7, 5], ["#1a0f05", "#8d8672"]);

    // Main arm: outline, metal, highlight
    pixelLine(angle, ARM, [6, 4, 2], ["#1a0f05", "#B8B2A0", "#F1E6C8"]);

    // Gold handle knob at the end of the arm
    const kx = CX + Math.cos(angle) * ARM;
    const ky = CY + Math.sin(angle) * ARM;
    px(kx, ky, 9, "#1a0f05");
    px(kx, ky, 7, "#D6A84B");
    px(kx - 1, ky - 1, 3, "#F1E6C8");

    // Hub in the middle
    px(CX, CY, 11, "#1a0f05");
    px(CX, CY, 9, "#B8B2A0");
    px(CX, CY, 5, "#D6A84B");
    px(CX, CY, 2, "#1a0f05");
}

// The housing never changes, so draw it once onto a hidden canvas
const housing = document.createElement("canvas");
housing.width = housing.height = 64;
drawHousing(housing.getContext("2d"));

function animateCrank(now) {
    const dt = Math.min((now - lastFrame) / 1000, 0.1);
    lastFrame = now;

    // Each click gives a burst of speed; friction slows the crank back down
    spin = Math.max(0, spin - FRICTION * dt);
    if (spin < 0.01) spin = 0;
    angle += spin * Math.PI * 2 * dt;

    ctx.clearRect(0, 0, 64, 64);
    ctx.drawImage(housing, 0, 0);
    drawCrank();

    requestAnimationFrame(animateCrank);
}

// ================= MAIN BUTTON (THE CRANK) =================
mainButton.addEventListener("click", async function () {
    spin = Math.min(MAX_SPIN, spin + CLICK_SPIN);
    playSound(crankSound);

    try {
        const res = await fetch("/click");
        if (!res.ok) throw new Error("Click request failed");

        const data = await res.json();
        energyEl.textContent = Number(data.energy).toFixed(1);
    } catch (err) {
        messageEl.textContent = "Could not generate energy!";
        console.error(err);
    }
});

// ================= START =================
requestAnimationFrame(animateCrank);
setInterval(refreshStatus, POLL_MS);
refreshStatus();