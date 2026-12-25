# Runtime Luau

Le module WebAssembly est compilé depuis le compilateur et la VM officiels Luau. Voir [la documentation de compilation et les tests](../../docs/LUAU_RUNTIME.md).

Les fichiers de `generated/` sont livrés avec l’application pour permettre l’exécution hors ligne. Pour les reconstruire, activer Emscripten 4.0.23 puis lancer `bash runtime/luau/build.sh` depuis la racine du projet.
