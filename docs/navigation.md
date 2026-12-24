# Navigation et données du tableau de bord

Le routeur utilise l’historique du navigateur et charge les pages à la demande. Les boutons Précédent et Suivant du navigateur restent utilisables. Une adresse inconnue affiche une page de retour au dashboard.

| Adresse | Page |
| --- | --- |
| `/` | Dashboard |
| `/courses` | Catalogue |
| `/courses/:courseId` | Détail du cours |
| `/lessons/:lessonId` | Leçon |
| `/exercises` et `/exercises/:lessonId` | Exercices et propositions de correction |
| `/playground` | Éditeur CodeMirror et brouillon local |
| `/projects` | Projet final du parcours disponible |
| `/achievements` | Succès liés aux leçons terminées |
| `/profile` | Nom affiché et progression locale |
| `/settings` | Thème et réduction des animations |

Les leçons terminées, la dernière leçon ouverte et le nom affiché sont enregistrés dans le stockage local du navigateur ou de la webview. Les succès sont calculés à partir des leçons terminées.

Le niveau, les XP, la série et le temps du dashboard proviennent de `src/progression/demoDashboard.ts`. Ces valeurs sont des exemples et ne sont pas calculées à partir de l’activité. Les cartes correspondantes portent la mention « DÉMO ».

Le Playground permet de modifier, enregistrer et exécuter des fichiers Luau. Voir le [guide du Playground](playground.md). Les scripts Roblox du projet final sont à tester dans Roblox Studio.
