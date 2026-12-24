# Playground Luau

Le Playground fournit un éditeur CodeMirror 6, plusieurs fichiers locaux et une console. Les fichiers sont enregistrés automatiquement dans le stockage local. Le brouillon de l’ancienne version est importé lors du premier accès. Le bouton Réinitialiser demande confirmation avant de remplacer le contenu du fichier actif.

## Exécution

Dans Tauri, le backend Rust utilise Luau via `mlua`. Dans le navigateur, un Web Worker charge `luau-web` 1.5.1 et exécute une VM WebAssembly. Cette bibliothèque tierce utilise une adaptation de Luau et peut différer de la version native. Chaque exécution démarre une nouvelle VM. Le fichier actif est exécuté seul, sans résolution de modules entre fichiers.

La console affiche les sorties de `print` et `warn`, les erreurs, l’état et la durée. L’exécution peut être interrompue depuis l’interface et s’arrête après environ 3 secondes. Aucun plafond mémoire configurable n’est exposé. Le Worker maintient l’interface réactive et permet l’arrêt du calcul. Il ne garantit pas une sandbox de sécurité. Dans Tauri, la VM native s’exécute dans le processus de l’application.

La coloration et les diagnostics syntaxiques reposent sur `@fazelstudio/codemirror-lang-luau`. L’autocomplétion propose des mots-clés et quelques noms prédéfinis. Elle ne fournit pas d’analyse des types ni des API Roblox complètes. La recherche et le remplacement sont disponibles dans le panneau CodeMirror.

## Simulation pédagogique Roblox

La simulation fournit `Instance.new`, `Part`, `workspace`, `game:GetService("Workspace")`, `game:GetService("Players")`, les relations Parent/enfants et des événements simples. Les connexions disposent de `Disconnect()`. Pour les démonstrations, `part:SimulateTouch(objet)` déclenche Touched et `players:AddPlayer(nom)` déclenche PlayerAdded.

```luau
local part = Instance.new("Part", workspace)
part.Name = "Cube"
part.Touched:Connect(function(other)
    print(other.Name)
end)
part:SimulateTouch({ Name = "Joueur" })

local players = game:GetService("Players")
players.PlayerAdded:Connect(function(player)
    print(player.Name)
end)
players:AddPlayer("Alex")
```

La simulation ne reproduit pas la physique, le réseau, les propriétés et services complets, le planificateur ou les outils de Roblox Studio. Les événements simulés sont synchrones et déclenchés explicitement. Les scripts dépendant de Studio doivent être vérifiés dans Studio.

## Choix technique

Le [dépôt officiel Luau](https://github.com/luau-lang/luau) publie le code du compilateur et de la VM. Son [processus de compilation](https://github.com/luau-lang/luau/blob/master/.github/workflows/release.yml) inclut une cible Web compilée avec Emscripten. Le projet utilise `mlua` et sa source Luau intégrée pour Tauri, ainsi que [luau-web](https://github.com/xNasuni/luau-web) pour le navigateur. Cette dernière dépend d’une adaptation tierce de Luau. Les deux moteurs sont testés séparément.

## Vérification

```bash
npm ci
npm test
npm run build
cargo test --locked --manifest-path src-tauri/Cargo.toml --lib
npx playwright install chromium
npm run test:e2e -- tests/e2e/playground.spec.ts
```
