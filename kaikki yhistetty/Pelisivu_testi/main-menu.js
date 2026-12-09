// Haetaan napit ja muut elementit
const aloitaNappi = document.getElementById("start-btn");
const jatkaNappi = document.getElementById("load-btn");
const asetuksetNappi = document.getElementById("options");
const takaisinNappi = document.getElementById("options-back");

const paavalikko = document.getElementById("main-menu");
const asetukset = document.getElementById("options-menu");
const viesti = document.getElementById("menu-message");
const tiedosto = document.getElementById("load-file");
const aaniSlider = document.getElementById("volume");
const aaniTeksti = document.getElementById("volume-value");

// Aloita uusi peli nappi
aloitaNappi.addEventListener("click", async function () {
    localStorage.removeItem("saveData");
    await fetch("/reset", { method: "POST" });
    window.location.href = "/game";
});

// Jatka peliä nappi
jatkaNappi.addEventListener("click", function () {
    tiedosto.click();
});

tiedosto.addEventListener("change", function () {
    const valittu = tiedosto.files[0];
    if (!valittu) return;

    const lukija = new FileReader();
    lukija.onload = async function () {
        try {
            const data = JSON.parse(lukija.result);
            const res = await fetch("/load", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            if (!res.ok) throw new Error("Load failed");
            window.location.href = "/game";
        } catch (error) {
            viesti.textContent = "Tallennustiedostoa ei voitu lukea";
        }
    };
    lukija.readAsText(valittu);
});

// Asetukset nappi
asetuksetNappi.addEventListener("click", function () {
    paavalikko.classList.add("hidden");
    asetukset.classList.remove("hidden");
});

takaisinNappi.addEventListener("click", function () {
    asetukset.classList.add("hidden");
    paavalikko.classList.remove("hidden");
});

// Äänenvoimakkuus slideri (jaetaan localStoragessa pelisivun kanssa)
if (localStorage.getItem("volume") != null) {
    aaniSlider.value = localStorage.getItem("volume");
}
aaniTeksti.textContent = aaniSlider.value;

aaniSlider.addEventListener("input", function () {
    aaniTeksti.textContent = aaniSlider.value;
    localStorage.setItem("volume", aaniSlider.value);
});