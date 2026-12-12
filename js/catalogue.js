const categories = document.querySelectorAll("[data-category], [data-filtre]");
const plateformes = document.querySelectorAll("[data-platform]");
const recherche = document.querySelector('input[type="search"]');
const compteur = document.getElementById("result");
const vide = document.querySelector("#empty, #vide");
const reinitialiser = document.querySelector(".reset");
const tous = categories[0];
let categorie = tous;
let plateforme = null;

function normaliser(texte) {
  return texte.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’ʼ\s-]+/g, "")
    .toLowerCase().trim();
}

function groupe(bouton) {
  return bouton.dataset.category ?? bouton.dataset.filtre;
}

// Préparer une seule fois les champs utiles, sans indexer les anciens numéros de version.
const fiches = Array.from(document.querySelectorAll("article[data-group]"), fiche => {
  const champs = fiche.querySelectorAll("h2, h3, .body p, .carte__desc, .features p, .meta, .badge, .carte__infos span, a[download]");
  const textes = [fiche.dataset.genre, fiche.dataset.device, ...Array.from(champs, el => el.textContent)];
  return { fiche, texte: textes.filter(Boolean).map(normaliser).join(" ") };
});

function afficher() {
  const mots = recherche.value.split(/\s+/).map(normaliser).filter(Boolean);
  let nombre = 0;
  for (const { fiche, texte } of fiches) {
    const bonneCategorie = categorie === tous || fiche.dataset.group === groupe(categorie);
    const bonSupport = !plateforme || fiche.dataset.device === plateforme.dataset.platform;
    fiche.hidden = !bonneCategorie || !bonSupport || !mots.every(mot => texte.includes(mot));
    if (!fiche.hidden) nombre++;
  }
  for (const bouton of categories) bouton.setAttribute("aria-pressed", String(bouton === categorie));
  for (const bouton of plateformes) bouton.setAttribute("aria-pressed", String(bouton === plateforme));
  compteur.firstChild.nodeValue = nombre;
  compteur.lastElementChild.textContent = nombre > 1 ? " créations" : " création";
  reinitialiser.hidden = categorie === tous && !recherche.value;
  vide.hidden = nombre !== 0;
}

for (const bouton of categories) {
  bouton.hidden = bouton !== tous && !fiches.some(({ fiche }) => fiche.dataset.group === groupe(bouton));
  bouton.addEventListener("click", () => {
    categorie = bouton;
    plateforme = null;
    afficher();
  });
}
for (const bouton of plateformes) {
  bouton.addEventListener("click", () => {
    categorie = document.querySelector('[data-category="0"]');
    plateforme = plateforme === bouton ? null : bouton;
    afficher();
  });
}
recherche.addEventListener("input", afficher);
reinitialiser.addEventListener("click", () => {
  recherche.value = "";
  categorie = tous;
  plateforme = null;
  afficher();
  recherche.focus({ preventScroll: true });
});
afficher();
for (const zone of document.querySelectorAll("[data-interactif]")) zone.hidden = false;
const ancienneFiche = new Map([
  ["#fiche-mma-manager", "fiche-born2fight"],
  ["#fiche-le-dernier-chasseur", "fiche-ludory"]
]).get(location.hash);
if (ancienneFiche && document.getElementById(ancienneFiche)) {
  location.replace("#" + ancienneFiche);
}
