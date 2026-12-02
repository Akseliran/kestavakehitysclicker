const klikkausAani = new Audio("/aanet/klikkiaani(mp3cut.net).wav")
const paivitysAani = new Audio("/aanet/ostoaani(mp3cut.net).mp3")
//Päivitysten painaminen ja ääni
document.querySelectorAll(".paivitys").forEach((painallus) =>{
  let maara = 0;

  painallus.addEventListener("click", () => {
    maara+=1;
    painallus.querySelector(".paivitys_maara").textContent = `${maara} kpl`;
    paivitysAani.currentTime=0;
    paivitysAani.play()
  });
});
