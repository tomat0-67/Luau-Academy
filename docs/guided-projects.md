# Projets Roblox guidés

Le catalogue contient 16 projets répartis en trois niveaux. Les définitions se trouvent dans `content/projects/guided-projects.json`. Chaque projet présente les objectifs, les prérequis, la durée indicative, la préparation de la scène, une fonction à écrire, une explication, une question de compréhension, un code de liaison et une vérification dans Studio.

## Parcours

1. Prépare la scène indiquée dans Roblox Studio.
2. Écris la fonction dans l’éditeur Luau et lance les tests. Une proposition est disponible après réflexion.
3. Copie la fonction dans le ModuleScript indiqué, ajoute le code de liaison et vérifie le résultat dans Studio.
4. Confirme la vérification pour terminer le projet. Les XP sont attribuées une seule fois après réussite des tests et confirmation de la vérification.

Les brouillons et les étapes sont enregistrés via le stockage local. Les tests exécutent la fonction dans le runtime Luau de l’application. La vérification dans Roblox Studio est déclarée par l’apprenant. L’application ne contrôle pas Studio et ne valide pas automatiquement la scène.

Le projet de duel utilise des choix abstraits et des points de manche. Le projet de sauvegarde montre un exemple limité de DataStore. Pour tester la persistance dans Studio, consulte la documentation Roblox et utilise une expérience de test. L’exemple ne couvre pas toutes les situations de panne et de fermeture de serveur.

## Ajouter un projet

Ajoute un identifiant unique, une difficulté parmi `beginner`, `intermediate` et `advanced`, les textes pédagogiques, la fonction de départ, une proposition et au moins trois cas de test. La fonction doit être retournée par le module. Le code de liaison s’exécute dans l’emplacement indiqué par la préparation.

## Références Roblox

- [ProximityPrompt](https://create.roblox.com/docs/ui/proximity-prompts)
- [BasePart](https://create.roblox.com/docs/reference/engine/classes/BasePart)
- [Remote events](https://create.roblox.com/docs/scripting/events/remote)
- [Data stores](https://create.roblox.com/docs/cloud-services/data-stores)
