document.querySelectorAll(".paivitys").forEach((painallus) =>{
  let maara = 0;

  painallus.addEventListener("click", () => {
    maara+=1;
    painallus.querySelector(".paivitys_maara").textContent = `${maara} kpl`;
  });
});
