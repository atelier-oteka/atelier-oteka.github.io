# Grind Poker

**Faire monter sa bankroll en tournois Winamax, en apprenant à décider juste et vite.** Format Monster Stack, 6 joueurs, petites limites (buy-in de 0,25 € au départ).

Trois outils dans une seule application :

- **Tournois et bankroll** : chaque tournoi est noté, la bankroll suit, et la limite autorisée se calcule toute seule. On monte d'un palier à 100 buy-ins du niveau suivant, on redescend sous 80 buy-ins du niveau actuel. Stats, courbe, alertes et export CSV.
- **École (la théorie)** :
  - 12 cours avec des grilles de ranges cliquables ;
  - le guide « Que faire ? » : ton tapis, ta position et ce qui s'est passé avant toi donnent l'action pour chaque main ;
  - des exercices illimités.
- **Entraînement** sur une table 6-max. Le chrono attend que les actions soient visibles. Les points faibles reviennent plus souvent. Le niveau tient compte des 100 dernières décisions chronométrées et conserve l’historique antérieur. Les nouvelles décisions sans chrono ont leur propre indicateur de précision.

## Structure du projet

```
index.html      L'application entière : HTML + CSS + JS vanilla, sans dépendance
logo.svg        Logo (pique doré et courbe de bankroll sur tapis vert)
logo-512.png    Aperçu du jeton vert et or en 512 px
desktop/icon.ico Icône Windows du logiciel, de l’installateur et des raccourcis (16 à 256 px)
grind-poker.png Capture de l'application (1600 × 900)
desktop/        Enveloppe Windows : application + API du carnet, moteur WebView2
  installateur/ Installateur : raccourcis, registre, désinstallation
CHANGELOG.md    Historique des versions
```

`index.html` est la **source unique**. La version en ligne (claude.ai), le navigateur et l'exécutable servent tous ce même fichier. Rien n'est dupliqué.

Une petite couche commune (`useCap`, en tête du script) choisit où ranger les données :

| Ouverture | Stockage |
|---|---|
| Logiciel Windows | fichier `%APPDATA%\GrindPoker\carnet.json`, via `/api/donnees`, avec des sauvegardes datées |
| claude.ai | base de données de l'artifact |
| Navigateur (fichier ouvert tel quel) | stockage local du navigateur |

## Les données

Le logiciel range tout dans un fichier : `%APPDATA%\GrindPoker\carnet.json`. Des copies datées sont prises dans `sauvegardes\`, au plus une par quart d'heure, et les vingt dernières sont gardées. N'importe quelle copie se restaure depuis l'onglet Tournois.

### Nouvelle bankroll

Dans **Tournois → Réinitialiser la bankroll**, saisis le nouveau capital, y compris 0 €. Choisis **Conserver dans les archives** ou **Effacer cette période**. Clique sur **Vérifier**, relis le solde et le nombre de tournois, puis confirme. Une copie est créée et contrôlée avant le changement. Une erreur de sauvegarde bloque l’opération.

La nouvelle période repart sans tournoi. Le capital ne compte pas comme un gain. Les cours, évaluations et entraînements restent inchangés. **Tournois → Archives** permet de consulter et d’exporter les anciennes périodes conservées.

**Tournois → Sauvegardes** permet de restaurer le carnet entier, progression comprise. Sous Windows, la copie porte la mention « Avant réinitialisation ». Le navigateur hors ligne conserve la dernière copie créée avant une réinitialisation ou une restauration.

## Installation sur Windows 10 ou 11 (64 bits)

Conserver une copie du dossier `%APPDATA%\GrindPoker`, fermer le logiciel puis lancer `GrindPoker-Installation-1.2.0.exe`. L’installation crée les raccourcis du Bureau et du menu Démarrer. La version 1.2.0 lit les anciens carnets au même emplacement. Après réinitialisation, utiliser la 1.2.0 ou une version ultérieure pour tenir compte du nouveau capital. Le logiciel utilise Microsoft Edge WebView2 Runtime.

[Version publique de Grind Poker pour Windows](https://atelier-oteka.github.io/grind-poker.html)

Le bouton en forme de lune ou de soleil change le thème. Dans Tournois, les onglets donnent accès aux résultats, aux mains et aux sauvegardes Windows. À la table, Échap met en pause ou reprend la main. Les chiffres affichés à côté des actions permettent de répondre au clavier.

Pour jouer dans le navigateur, ouvrir `index.html`. Les données de ce mode sont enregistrées dans le navigateur utilisé.

## Compiler l’installateur distribué

Le dossier `desktop/windows` contient l’application WinForms/WebView2 et la fabrication du paquet MSI embarqué dans le lanceur. La compilation utilise le compilateur C# du .NET Framework 4.x et `makecab.exe` sous Windows 64 bits.

Extraire le paquet NuGet `Microsoft.Web.WebView2` version `1.0.2903.40`. Depuis la racine des sources, dans PowerShell, adapter la première ligne au dossier extrait.

```powershell
$sdk = 'C:\SDK\Microsoft.Web.WebView2.1.0.2903.40'
.\desktop\windows\compiler.ps1 -WebView2Assemblies "$sdk\lib\net462" -WebView2Loader "$sdk\runtimes\win-x64\native\WebView2Loader.dll" -Sortie "$PWD\dist"
```

Le dossier `desktop` contient également l’ancienne enveloppe Go et son script de compilation.

## Vérifier la version

Depuis la racine des sources, avec Node.js et Playwright disponibles, lancer `node tests/regress.cjs`, `node tests/test.cjs`, `node tests/fiabilite.cjs`, `node tests/parcours.cjs` et `node tests/ui.cjs`. La variable facultative `POKER_BROWSER` indique le chemin du navigateur Chromium. Les tests utilisent des données fictives.

Lancer également `node tests/bankroll.cjs` pour contrôler les deux modes de réinitialisation, l’annulation, les montants invalides, l’échec de sauvegarde, l’export et la restauration. Sous Windows, `tests/verifier-windows.ps1` accepte le chemin du dossier des quatre fichiers installés dans le paramètre `-Dossier`. Il vérifie les réinitialisations et la restauration dans un profil temporaire distinct du carnet personnel.

## Limites

- Les ranges sont des approximations simplifiées pour les micro-limites, pas des solutions de solveur.
- Il faut 10 tournois pour obtenir les premiers conseils, et 200 à 300 pour que les stats soient fiables.

## Licence

Usage personnel et gratuit. Grind Poker aide à apprendre, il ne garantit aucun gain. Le poker reste un jeu d'argent : joue avec ce que tu peux perdre.

---

Fait par Franck — [L'Atelier d'Oteka](https://atelier-oteka.github.io/)
