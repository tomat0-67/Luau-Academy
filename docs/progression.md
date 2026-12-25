# Progression locale

Le registre `luau-academy.progress.v1` est enregistré dans le stockage local de la webview ou du navigateur. Il contient les activités validées, leurs dates, les secondes d’apprentissage par jour et l’objectif quotidien.

## Récompenses

- Une leçon rapporte 25 XP après une réponse correcte au quiz de la leçon.
- Un exercice ou un défi rapporte les XP de sa définition après réussite du validateur.
- Un mini-projet rapporte les XP de `content/projects/logic-projects.json` après réussite de tous ses tests Luau.
- Une activité identifiée par son type et son identifiant rapporte des XP une seule fois. Refaire une activité ne modifie pas son total.
- Une première exécution réussie dans le Playground débloque un succès sans ajouter d’XP.

Les seuils des niveaux et les paramètres de l’objectif se trouvent dans `src/progression/config.ts`. Les XP sont calculés depuis le registre et les définitions de récompense. Le dernier niveau est atteint au dernier seuil configuré.

Les anciens résultats d’exercices réussis sont importés une fois avec les récompenses définies dans la banque. Les anciennes cases de leçons cochées manuellement sont conservées et peuvent être validées par quiz. Elles ne donnent pas automatiquement des XP.

## Statistiques et objectifs

Le temps est mesuré par intervalles de cinq secondes sur les pages de leçon, d’exercice, de projet et du Playground. La fenêtre doit être visible et active, avec une interaction au cours des 60 dernières secondes. Les périodes d’inactivité sont exclues. Une journée compte pour la série après une validation ou au moins 60 secondes d’activité mesurée. La série est calculée selon les dates locales, en incluant hier si aujourd’hui n’est pas encore actif.

Le taux de réussite correspond aux tentatives réussies divisées par toutes les tentatives enregistrées pour les exercices de la banque. Les projets affichés valident la logique de mini-projets Luau, et ne certifient pas un jeu complet dans Roblox Studio.

Le stockage est propre à l’appareil et au profil de navigateur. Les données locales peuvent être modifiées ou supprimées par leur propriétaire. Aucun compte distant ni synchronisation ne sont fournis.

## Vérification

```bash
npm test
npm run build
cargo test --locked --manifest-path src-tauri/Cargo.toml --lib
npm run test:e2e
```

Les tests couvrent les conditions de validation, les récompenses uniques, les seuils, les succès, les séries, la migration et l’exécution Luau des solutions des mini-projets.
