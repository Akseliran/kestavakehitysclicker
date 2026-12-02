    const energyEl = document.getElementById("energy");
    const messageEl = document.getElementById("message");
    const tabName = document.getElementById("title")
    const energyPerSecond = document.getElementById("EPSShow")
    const ascend = document.getElementById("ascendText")
    let lastEnergy = null;
    let clickGainSum = 0;

    async function refreshStatus() {
      const res = await fetch("/status");
      const data = await res.json();
      energyEl.textContent = data.energy.toFixed(1);
    }
    async function refreshAscend() {
      const res = await fetch("/AscendCheck");
      const data = await res.json();
      const bonusPercent = (data.bonus - 1) * 100;
      ascend.textContent = `Ascension ${data.ascension} (+${bonusPercent.toFixed(1)}% to all upgrades)`;
    }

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

    setInterval(async () => {
      const res = await fetch("/eps");
      const data = await res.json();
      energyEl.textContent = data.energy.toFixed(1);
    }, 10);

  setInterval(async () => {
    const res = await fetch("/eps");
    const data = await res.json();

    tabName.textContent = data.energy.toFixed(1) + "W - Energy Clicker";

    const clickPerSecond = clickGainSum; 
    clickGainSum = 0;                  
    energyPerSecond.textContent = `You are producing ${(data.eps + clickPerSecond).toFixed(1)}W per second`
    lastEnergy = data.energy;
    }, 1000);

    document.getElementById("clickBtn").addEventListener("click", async () => {
      const res = await fetch("/click");
      const data = await res.json();
      energyEl.textContent = data.energy.toFixed(1);
      clickGainSum += data.gain;
    });

    document.getElementById("upgradeBtn").addEventListener("click", async () => {
      const res = await fetch("/upgrade");
      const text = await res.json();
      messageEl.textContent = text;
      refreshStatus();
    });
        document.getElementById("upgradeBtn2").addEventListener("click", async () => {
      const res = await fetch("/upgrade2");
      const text = await res.json();
      messageEl.textContent = text;
      refreshStatus();
    });
        document.getElementById("upgradeBtn3").addEventListener("click", async () => {
      const res = await fetch("/upgrade3");
      const text = await res.json();
      messageEl.textContent = text;
      refreshStatus();
    });
        document.getElementById("upgradeBtn4").addEventListener("click", async () => {
      const res = await fetch("/upgrade4");
      const text = await res.json();
      messageEl.textContent = text;
      refreshStatus();
    });
        document.getElementById("upgradeBtn5").addEventListener("click", async () => {
      const res = await fetch("/upgrade5");
      const text = await res.json();
      messageEl.textContent = text;
      refreshStatus();
    });
        document.getElementById("upgradeBtn6").addEventListener("click", async () => {
      const res = await fetch("/upgrade6");
      const text = await res.json();
      messageEl.textContent = text;
      refreshStatus();
    });
        document.getElementById("clickupgradeBtn").addEventListener("click", async () => {
      const res = await fetch("/clickUpgrade");
      const text = await res.json();
      messageEl.textContent = text;
      refreshStatus();
    });
      document.getElementById("AscensionBtn").addEventListener("click", async () => {
      if (!confirm("Ascend? This resets your energy and upgrades, but all upgrades become 10% stronger.")) return;
      const res = await fetch("/ascend");
      messageEl.textContent = await res.json();
      refreshAscend();
      refreshStatus();
    });

      document.getElementById("reset").addEventListener("click", async () => {
    if (!confirm("Reset the game? This deletes all progress.")) return;
      const res = await fetch("/reset", { method: "POST" });
      messageEl.textContent = await res.json();
      refreshStatus();
    });

    refreshStatus();