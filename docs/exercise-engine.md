# Moteur d’exercices

Le moteur dans `src/exercises` est indépendant des leçons du cours. `model.ts` décrit les huit types, `engine.ts` valide les réponses et `history.ts` conserve les résultats sur cet appareil. `bank.ts` fournit huit exemples pour illustrer le format.

## Réponses et progression

Les QCM, questions vrai ou faux, recherches d’erreur et questions de compréhension sont corrigés à partir des réponses définies dans la banque. Les indices apparaissent un à un. Une validation réussie rapporte les XP de l’exercice une seule fois. Les tentatives suivantes restent dans l’historique sans ajouter de XP.

Le stockage utilise le stockage local de la webview ou du navigateur. Les XP des exercices sont affichés séparément des indicateurs de démonstration du dashboard.

## Exercices de programmation

Les exercices de code décrivent une fonction, des arguments et des résultats attendus. `validateExercise` transmet ces données à un `LuauTestRunner` fourni par l’application. Le script de départ renvoie la fonction à tester. L’implémentation du runner doit exécuter les tests avec un véritable runtime Luau isolé et renvoyer un résultat par identifiant de test.

Aucun runner Luau n’est intégré actuellement. La validation de code reste indisponible dans l’interface et aucune XP n’est attribuée dans ce cas. Le moteur ne valide pas le code par recherche de mots.

Les tests Vitest couvrent les huit types et le contrat du runner avec un double de test. Ils ne constituent pas une exécution réelle de Luau. Une intégration avec le runtime devra ajouter des tests d’exécution réels.
