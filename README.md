# L’Atelier d’Oteka

[Parcourir le catalogue](https://atelier-oteka.github.io/) · [Télécharger les jeux et logiciels](https://atelier-oteka.github.io/telechargements.html)

Chaque fiche présente une création et ses fonctionnalités. La page des téléchargements regroupe les versions disponibles pour Windows et Android, leur taille et leur historique.

## Jeux

| Jeu | Principe |
| --- | --- |
| [Born2Fight](https://atelier-oteka.github.io/born2fight.html) | Gérer la carrière d’un agent et diriger un club de MMA. |
| [Cap Élysée](https://atelier-oteka.github.io/cap-elysee.html) | Fonder un parti, faire campagne et gouverner après l’élection. |
| [Emberwild](https://atelier-oteka.github.io/emberwild.html) | Explorer une île et construire un camp pour survivre. |
| [Hold’Up](https://atelier-oteka.github.io/hold-up.html) | Apprendre le poker en tournoi avec un coach virtuel. |

## Logiciels

| Logiciel | Utilisation |
| --- | --- |
| [Fluidoscope](https://atelier-oteka.github.io/fluidoscope.html) | Comparer la fluidité de plusieurs animations. |
| [Grind Poker](https://atelier-oteka.github.io/grind-poker.html) | Suivre sa bankroll et s’entraîner au poker. |
| [Ludory](https://atelier-oteka.github.io/ludory.html) | Lire et créer des livres dont vous êtes le héros. |
| [Mainscope](https://atelier-oteka.github.io/mainscope.html) | Étudier des décisions de tournoi au Texas Hold’em. |
| [Mes séances](https://atelier-oteka.github.io/mes-seances.html) | Suivre ses séances de sport et sa progression sur Android. |
| [Myia](https://atelier-oteka.github.io/myia.html) | Découvrir l’IA avec des exercices et des quiz. |
| [Optimeo](https://atelier-oteka.github.io/optimeo.html) | Examiner les performances de son PC et ajuster ses réglages. |

## Maintenir le site

Ouvrir `index.html` dans un navigateur pour prévisualiser le site. Les pages HTML sont statiques. Les styles se trouvent dans `css/atelier.css`, les filtres dans `js/catalogue.js` et le sélecteur de thème dans `js/theme.js`.

### Publier une version

1. Déposer l’installateur avec son numéro de version dans `telechargements/` ou joindre le fichier à une [publication GitHub](https://github.com/atelier-oteka/atelier-oteka.github.io/releases). Conserver les liens des anciennes versions.
2. Mettre à jour la carte dans `index.html`, la fiche du projet et `telechargements.html`. Vérifier le lien, la version, la taille et la date. Sur l’accueil, afficher l’heure de Paris avec le décalage UTC dans l’attribut `datetime`.
3. Actualiser l’historique, les libellés accessibles et les données structurées JSON-LD. Pour une nouvelle fiche, ajouter son adresse à `sitemap.xml` et vérifier les compteurs.
   Pour Mes séances, lancer `android/publier.sh` depuis son dépôt : il dépose l’APK et les fichiers de `maj/mes-seances/`, lus par l’application à chaque ouverture. Ne pas les modifier à la main, leur signature serait refusée.
4. Tester la recherche, les filtres et les boutons sur ordinateur et mobile. Après publication, comparer l’empreinte SHA-256 du téléchargement public avec celle du fichier original.
