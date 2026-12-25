# Rapport de qualité

## Résultats

- `npm run build` réussi, avec vérification TypeScript et compilation Vite.
- `npm test` réussi, 43 tests.
- `cargo test --locked --manifest-path src-tauri/Cargo.toml` réussi, 12 tests.
- `cargo clippy --locked --all-targets --manifest-path src-tauri/Cargo.toml -- -D warnings` réussi.
- `npm run test:e2e -- --workers=2` réussi, 14 tests Chromium.

Les tests existants couvrent notamment les exercices et projets Luau, les migrations SQLite, les sauvegardes, la navigation et la saisie tactile simulée. Les tests de stockage web utilisent IndexedDB. Les tests Rust utilisent SQLite en mémoire.

## Observations

| Gravité | Observation | État |
| --- | --- | --- |
| Faible | Vitest signale « Could not parse CSS stylesheet » dans jsdom. | Les tests passent. Le rendu CSS complet reste à vérifier dans un navigateur. |
| Faible | Vite signale l’externalisation de `node:module` dans luau-web. | Le build et les tests Luau Chromium passent. Vérification des autres moteurs web à poursuivre. |
| Moyenne | Les tests tactiles utilisent une émulation navigateur. | Tester clavier, orientation et affichage sur appareils Android et iOS. |
| Moyenne | L’usage hors ligne de l’application installée n’a pas été vérifié pendant cet audit. | Tester une installation native sans réseau. |
| Moyenne | L’accessibilité a été vérifiée sur quelques parcours clavier et navigation. | Un contrôle complet avec lecteur d’écran reste à faire. |

## Périmètre

Aucune erreur bloquante n’a été observée dans les commandes ci-dessus. Aucun changement de code applicatif n’a été nécessaire pour ces résultats.

L’audit de sécurité demandé n’a pas été réalisé. Les permissions, capabilities, communications, imports, limites de ressources et mécanismes d’isolation n’ont pas fait l’objet d’une évaluation de sécurité. Les tests fonctionnels du runtime ne permettent pas de conclure à son isolation.
