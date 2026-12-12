const theme = document.querySelector(".theme");
const racine = document.documentElement;
function nomTheme() {
  const texte = racine.dataset.theme === "clair" ? "Activer le thème sombre" : "Activer le thème clair";
  theme.title = texte;
  theme.setAttribute("aria-label", texte);
}
theme.addEventListener("click", () => {
  racine.dataset.theme = racine.dataset.theme === "clair" ? "sombre" : "clair";
  try { localStorage.setItem("oteka-theme", racine.dataset.theme); } catch {}
  nomTheme();
});
nomTheme();
theme.hidden = false;
