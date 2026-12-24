# Moteur d’exercices

La banque dans `src/exercises/bank.ts` décrit huit types d’exercices. Le modèle et le validateur restent indépendants des pages et de Tauri.

Les QCM, questions vrai ou faux, recherches d’erreur et questions de compréhension utilisent les réponses de la banque. Les indices apparaissent un à un. Une validation réussie rapporte les XP une seule fois. Les tentatives suivantes restent dans l’historique sans ajouter de XP.

Le stockage utilise le stockage local de la webview ou du navigateur. Les XP des exercices sont affichés séparément des indicateurs de démonstration du dashboard.

## Exercices de programmation

Les exercices de code fournissent un script qui doit renvoyer la fonction à tester avec `return nomDeLaFonction`. Chaque cas contient des arguments et un résultat attendu. Le backend Tauri exécute le script avec la VM Luau native fournie par `mlua`, dans une nouvelle instance pour chaque cas. Le premier résultat de la fonction est comparé aux valeurs attendues. Les tableaux et objets sont comparés récursivement. Les erreurs et résultats de chaque cas sont affichés dans la page.

Une limite de temps d’exécution de 500 ms par cas interrompt les boucles Luau longues. La VM s’exécute dans le processus de l’application et ne constitue pas une isolation au niveau du système d’exploitation. Les API Roblox ne sont pas disponibles. Dans le navigateur seul, la validation de programmation est indisponible et aucune XP n’est attribuée.

## Vérification

À la racine du dépôt :

```bash
npm ci
npm test
npm run build
cargo test --locked --manifest-path src-tauri/Cargo.toml --lib
```

Vitest vérifie le contrat de l’adaptateur et les types d’exercices. Les tests Rust exécutent les quatre corrections de la banque en Luau réel, ainsi que des cas de syntaxe invalide et de boucle longue. Vitest vérifie que les fixtures Rust restent synchronisées avec la banque. Les dépendances natives Tauri sont nécessaires pour compiler les tests Rust.
