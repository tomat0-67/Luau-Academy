# Moteur Luau

## État

Le Playground utilise CodeMirror. Dans le navigateur, son Worker charge le compilateur et la VM officiels Luau en WebAssembly. Dans Tauri, le backend Rust existant utilise mlua. Les exercices et projets conservent leurs moteurs actuels.

## Versions

- Luau [0.751](https://github.com/luau-lang/luau/releases/tag/0.751), commit `658989e5a686c2983fc47bbf28c20a4733aef232`.
- Emscripten 4.0.23, emsdk [commit c0bb220cb6e6f4e0fabb6f6db9efd53390ef5e56](https://github.com/emscripten-core/emsdk/tree/c0bb220cb6e6f4e0fabb6f6db9efd53390ef5e56).
- CMake 3.20 ou supérieur, Git, Bash et Node.js 22.12 ou supérieur.

## Architecture

- `runtime/luau/bridge.cpp` crée un état Luau, compile le texte, charge le bytecode et exécute le programme. Le résultat distingue les erreurs de compilation et d’exécution.
- `runtime/luau/CMakeLists.txt` lie les cibles officielles `Luau.Compiler` et `Luau.VM`. Les exceptions C++ sont activées pour que les erreurs Luau soient remontées correctement.
- `runtime/luau/generated/` contient le module Emscripten, le fichier WASM, sa déclaration TypeScript et la licence Luau.
- `src/runtime/official-playground.worker.ts` charge le module et transmet les sorties et le résultat. `src/runtime/playground.ts` gère l’arrêt et le délai de trois secondes après chargement.
- `src/pages/PlaygroundPage.tsx` fournit la saisie, la console et les commandes.

Chaque exécution démarre un nouveau Worker et un nouvel état Luau. Aucune API Roblox n’est fournie. Le pont ne fournit pas de fonctions d’accès au réseau ou aux fichiers au programme Luau. Un Worker facilite l’arrêt et la réactivité de l’interface. Il ne garantit pas à lui seul une isolation de sécurité. Aucune garantie d’isolation n’a été vérifiée.

La mémoire WASM peut croître. Aucun quota mémoire propre au projet n’est appliqué. La console transmet au plus 500 lignes, puis un avis de troncature. Le délai dépend de l’ordonnancement du navigateur.

## Reconstruction

Depuis la racine du dépôt, installer le SDK dans un répertoire choisi par l’utilisateur. Les commandes suivantes utilisent `$HOME/emsdk-luau`.

```bash
git clone https://github.com/emscripten-core/emsdk.git "$HOME/emsdk-luau"
git -C "$HOME/emsdk-luau" checkout --detach c0bb220cb6e6f4e0fabb6f6db9efd53390ef5e56
"$HOME/emsdk-luau/emsdk" install 4.0.23
"$HOME/emsdk-luau/emsdk" activate 4.0.23
source "$HOME/emsdk-luau/emsdk_env.sh"
bash runtime/luau/build.sh
npm run test:luau
npm run build
```

Le script récupère le commit Luau fixé dans `runtime/luau/.cache/luau` et vérifie sa révision. Pour réutiliser un checkout propre existant, définir `LUAU_SOURCE_DIR` avec son chemin absolu. La compilation utilise `runtime/luau/.cache/build`. `BUILD_JOBS` règle le nombre de tâches parallèles, deux par défaut. Les artefacts sont écrits dans `runtime/luau/generated/`. La reconstruction nécessite un accès réseau si les sources ne sont pas déjà présentes.

## Tests

```bash
npm run test:luau
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Les tests Luau exécutent le WASM réel pour les sorties, variables, constantes, calculs, conditions, boucles, fonctions, tables, caractères UTF-8 et erreurs. Les tests navigateur sont à exécuter séparément pour vérifier le Playground et son interruption.
