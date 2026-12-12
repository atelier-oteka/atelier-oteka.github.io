# Historique des versions

Numérotation : `majeure.mineure.corrective`.
Majeure = changement de principe, mineure = nouveauté, corrective = correction.

## 1.2.0 — 12 décembre 2026

- Nouveau capital personnalisable au centime dans Tournois, avec récapitulatif et confirmation.
- Archivage par défaut ou effacement des tournois de la période active. Consultation et export CSV par archive.
- Sauvegarde vérifiée avant le changement. Sur Windows, une modification du carnet entre la lecture et la confirmation bloque la réinitialisation.
- Calcul du palier et de la courbe depuis le nouveau capital. La progression pédagogique est conservée.

## 1.1.2 — 12 décembre 2026

- Pause cohérente sur tous les écrans après trois journées de jeu perdantes, jusqu’à la fin du lendemain. La saisie reste accessible.
- Ajouts dans deux onglets préservés et modifications conflictuelles signalées en mode navigateur.
- Confirmation des victoires sans gain et mention du lot non monétaire dans l’historique et le CSV.
- Pots calculés à partir des engagements. Conservation du pot initial pendant chaque tour de mises.
- Harmonisation du scénario 18, des erreurs à rejouer et de la défense de grosse blinde avec le guide. Détail du calcul de la cote brute.
- Quiz final conservé entre les écrans. Chrono de l’École synchronisé avec le réglage de la table. Annulation du passage automatique après changement manuel de main.

## 1.1.1 — Version de travail du 12 décembre 2026

- Nouveau jeton vert et or pour les raccourcis Windows, l’application et l’installateur.
- Validation de chaque évaluation avant restauration et prise en charge des anciens carnets.
- Reprise des écritures de progression en attente sur Windows et bouton de nouvel essai. Une restauration volontaire annule la reprise.
- Fermeture du formulaire quand le tournoi en cours de modification est supprimé. Retour au brouillon après modification, suppression ou annulation.
- Enregistrement du bilan dès la vingtième décision, avant l’ouverture du résultat.

## 1.1.0 — 2026-12-12

- Nouvelle navigation, version affichée, thèmes clair et sombre mémorisés sur le PC.
- Tableau de bord avec courbe filtrable, prochain palier, objectif du jour et reprise du cours.
- Saisie avec résultat net avant validation, recherche dans l’historique, filtre par résultat et accès séparé aux sauvegardes.
- Statistiques de la période et répartition des résultats, avec repérage du palier actuel dans les règles.
- Sommaire des cours et navigation dans les grilles avec les flèches du clavier.
- Table avec pause manuelle (Échap), raccourcis de décision et onglet de progression.

## 1.0.2 — 2026-12-12

- Si le carnet est illisible, les sauvegardes restent accessibles. La restauration conserve l’ancien fichier et reprend la progression de la copie choisie.
- Le calcul des paliers utilise les centimes. Une prime seule peut être distinguée d’une place payée. Les résultats futurs restent modifiables et sont exclus des statistiques jusqu’à leur date.
- Le guide filtre les positions impossibles et partage la grille de petite blinde avec le quiz. Les exercices tiennent compte de la mise et de la cote directe des tirages.
- Les scénarios indiquent les mises et les tapis des joueurs à chaque décision.
- Le chrono attend que les actions soient visibles. La précision sans chrono est distincte du niveau chronométré. La révision distingue le contexte de chaque erreur.

## 1.0.1 — 2026-11-22

- Confirmation de la saisie après écriture du carnet et conservation des champs en cas d’échec.
- Réinitialisation du résultat entre deux tournois pour fiabiliser le taux de places payées.
- Mise en pause des chronos lorsque la table ou l’exercice est masqué.
- Vérification des tirages couleur et correction du scénario AQo face au 3-bet du bouton.
- Installateur Windows 64 bits avec reprise du carnet de la version 1.0.0.

## 1.0.0 — 2026-09-29

Première version installable.

- **Suivi de bankroll** pour les tournois Winamax :
  - paliers de buy-in automatiques : on monte à 100 buy-ins du niveau suivant, on redescend sous 80 buy-ins ;
  - alertes : plafond de session, séries de sessions perdantes ;
  - courbe de la bankroll ;
  - stats par tournoi, par horaire et par résultat, sur 7 jours, 30 jours ou depuis le début ;
  - modification des tournois et export CSV.
- **École** :
  - 12 cours, avec grilles de ranges cliquables, quiz, fiches mémo, quiz final et révision des erreurs ;
  - guide « Que faire ? » avant et après le flop : 120 situations préflop couvertes, en tenant compte de qui a relancé et de la taille du tapis adverse ;
  - exercices de théorie en nombre illimité.
- **Entraînement** sur une table 6-max réaliste, avec un chrono autour de ton siège (15, 10 ou 7 s) :
  - situations préflop et après le flop générées en nombre illimité ;
  - 30 coups complets, du préflop à la river ;
  - mode « Mes points faibles » et rejeu des erreurs.
- **Niveau du héros** :
  - score sur les 100 dernières décisions et 5 niveaux, de Débutant à Expert ;
  - évaluation en 20 décisions ;
  - courbe sur 14 jours et suivi de 20 thèmes.
- **Logiciel Windows** :
  - installateur sans droit administrateur, avec raccourcis sur le Bureau et dans le menu Démarrer, et désinstallation propre ;
  - données dans `%APPDATA%\GrindPoker\carnet.json` ;
  - sauvegardes datées, restaurables depuis le logiciel.
