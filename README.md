# Luau Academy

Application gratuite et open source pour apprendre Luau et le développement Roblox. Le dépôt fournit une application Tauri 2, React et TypeScript avec un cursus et un moteur d’exercices.

## Prérequis

- Node.js **22.12 ou plus récent** et npm. Vite 8 et Vitest 5 exigent cette version minimale.
- Rust stable installé avec `rustup`.
- Les dépendances système Tauri correspondant au système utilisé (voir les sections ci-dessous).

Versions verrouillées par `package-lock.json` et `src-tauri/Cargo.lock` : Tauri CLI 2.12.6 / crates Rust 2.12.7, React 19.3.1, TypeScript 7.0.2, Vite 8.4.0, Tailwind CSS 4.3.5, CodeMirror 6.0.2, Vitest 5.1.2 et Playwright 1.65.1. Pour reproduire l’installation du dépôt, utilisez `npm ci`.

## Installation complète depuis GitHub (Arch Linux)

Ces commandes partent d’un terminal Arch Linux et montrent toute l’installation, du système fraîchement préparé jusqu’au lancement de Luau Academy.

### 1. Installer les dépendances système

```bash
sudo pacman -Syu
sudo pacman -S --needed git webkit2gtk-4.1 base-devel curl wget file openssl appmenu-gtk-module libappindicator-gtk3 librsvg xdotool nodejs npm rustup
rustup default stable
```

Vite 8 et Vitest 5 demandent Node.js 22.12 ou plus récent. Tu peux vérifier les outils avec :

```bash
node --version
npm --version
rustc --version
cargo --version
```

### 2. Cloner le dépôt

Dans cet exemple, le dépôt sera placé dans ton dossier personnel. Clone le dépôt officiel puis ouvre son dossier :

```bash
cd ~
git clone https://github.com/tomat0-67/Luau-Academy.git
cd Luau-Academy
```

#### Si `git clone` indique que le dossier existe déjà

Ne supprime pas le dossier : il peut contenir des modifications. Vérifie d’abord qu’il s’agit bien du dépôt Luau Academy et regarde son état :

```bash
git -C ~/Luau-Academy remote get-url origin
git -C ~/Luau-Academy status --short --branch
```

Si l’adresse affichée est `https://github.com/tomat0-67/Luau-Academy.git` et que tu n’as pas de modifications locales à garder, mets à jour cette copie puis lance l’installation :

```bash
cd ~/Luau-Academy
git pull --ff-only origin main
./scripts/install-arch.sh
```

Si `git status` affiche des fichiers modifiés, sauvegarde-les avant la mise à jour. Si le dossier n’est pas le bon dépôt, clone dans un autre dossier au lieu de l’écraser :

```bash
cd ~
git clone https://github.com/tomat0-67/Luau-Academy.git Luau-Academy-fresh
cd Luau-Academy-fresh
./scripts/install-arch.sh
```

Si tu préfères un autre emplacement, fais `cd` vers ce dossier avant `git clone` et utilise ce même chemin pour les commandes de mise à jour et de désinstallation ci-dessous.

### 3. Installer et lancer l’application

```bash
./scripts/install-arch.sh
```

Le script vérifie les dépendances, génère les icônes, compile l’application et l’installe pour ton compte dans `~/.local/opt/luau-academy`. Il ajoute un raccourci au menu des applications et la commande `~/.local/bin/luau-academy`. Si des paquets Arch manquent, il te propose de les installer avec `sudo pacman`.

Tu peux ensuite lancer l’application depuis le menu ou avec :

```bash
~/.local/bin/luau-academy
```

Pour mettre à jour le code et reconstruire l’application après un changement :

```bash
cd ~/Luau-Academy
git pull
./scripts/install-arch.sh
```

Pour désinstaller l’application et son raccourci, sans supprimer le dépôt ni les caches npm/Rust :

```bash
cd ~/Luau-Academy
./scripts/install-arch.sh --uninstall
```

## Développement et builds sur Arch Linux

Après avoir cloné le dépôt et installé les dépendances système indiquées ci-dessus, lance l’application depuis sa racine :

```bash
npm ci
npm run tauri:dev
```

`npm run tauri:dev` lance Vite et la fenêtre Tauri ensemble. Pour lancer uniquement l’interface dans le navigateur, utilisez `npm run dev`; ce mode ne teste pas le backend Rust.

### Icônes

Après `npm ci`, générer les formats d’icônes Tauri depuis le fichier SVG avant de créer les paquets Linux/Windows/macOS ou d’initialiser Android/iOS :

```bash
npm run tauri -- icon src-tauri/icons/icon.svg
```

### Build Linux

Créer les paquets Linux configurés par Tauri :

```bash
npm run tauri:build
```

Compiler seulement l’exécutable natif sans créer d’installateur :

```bash
npm run tauri -- build --no-bundle
```

Les fichiers générés se trouvent sous `src-tauri/target/release/` et `src-tauri/target/release/bundle/`.

## Tests et vérifications

```bash
npm run build
npm test
npx playwright install chromium
npm run test:e2e
cargo check --manifest-path src-tauri/Cargo.toml
```

L’installation Chromium avec Playwright est nécessaire avant le premier test navigateur. Elle peut utiliser un navigateur déjà installé ou télécharger Chromium.

## Tutoriel Luau intégré

L’application contient un cursus hors ligne de 28 modules progressifs, d’environ 8 heures : fondements de la programmation et de Luau, données et typage, objets et événements Roblox, interface, communication client-serveur, sécurité, persistance, architecture, optimisation et projets complets. Chaque module comprend des objectifs, prérequis, explications, un exemple commenté expliqué ligne par ligne, un exercice corrigé, un quiz, un résumé et des liens vers la documentation officielle. La navigation, les quiz et le suivi local de progression fonctionnent.

Les fiches pédagogiques sont regroupées par domaine dans `content/courses/luau-fondamentaux/` et chargées automatiquement par `src/learning/course.ts`. Pour ajouter un module, ajoute une entrée typée dans un fichier de contenu avec un identifiant et un numéro d’ordre uniques, puis relie-la à la suite du parcours avec `nextLessonId`. Le chargement vérifie aussi les références des quiz et le nombre d’explications ligne par ligne.

Les exemples de cours sont étudiés et copiés dans Roblox Studio. Les exercices de programmation sont exécutés dans la VM Luau native de Tauri. Roblox propose officiellement Studio pour Windows et macOS, pas Linux. Les instructions Roblox de ce parcours nécessitent donc Studio sur un ordinateur pris en charge. Voir la [configuration officielle de Roblox Studio](https://create.roblox.com/docs/studio/setup), la [référence Luau](https://luau.org/syntax/) et la [documentation de sécurité client-serveur](https://create.roblox.com/docs/scripting/security/client-server-boundary).

## Windows 10/11

Installer Node.js 22.12+, Rust stable avec la cible MSVC, **Microsoft C++ Build Tools** avec la charge « Desktop development with C++ », et le runtime **Microsoft Edge WebView2**. Puis, dans PowerShell à la racine du dépôt :

```powershell
npm ci
npm run tauri:dev
```

Pour créer un build Windows, exécuter `npm run tauri:build` sur Windows. Un build Arch Linux ne valide pas le build Windows.

## Android

Android peut être préparé depuis Linux, Windows ou macOS. Installer Android Studio, puis depuis son SDK Manager : Android SDK Platform, Platform-Tools, Build-Tools, Command-line Tools et NDK (Side by side). Après l’installation, configurer `JAVA_HOME`, `ANDROID_HOME` et `NDK_HOME`.

Exemple Linux avec le SDK installé dans `~/Android/Sdk` et Android Studio dans `/opt/android-studio` (adapter ces chemins si nécessaire) :

```bash
export JAVA_HOME=/opt/android-studio/jbr
export ANDROID_HOME="$HOME/Android/Sdk"
export NDK_HOME="$ANDROID_HOME/ndk/$(ls -1 "$ANDROID_HOME/ndk" | tail -n 1)"
export PATH="$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin"
rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
npm ci
npm run tauri -- icon src-tauri/icons/icon.svg
npm run android:init
npm run android:dev
```

Pour compiler le paquet Android : `npm run android:build`. La génération nécessite le SDK et le NDK configurés. Ce dépôt n’a pas encore été validé sur un appareil ou un émulateur Android.

## iOS et macOS

Les builds iOS ne peuvent être créés que sur macOS avec la version complète de Xcode (pas seulement les Command Line Tools), CocoaPods et Rust. Installer Xcode, l’ouvrir une fois pour terminer sa configuration, puis installer CocoaPods avec Homebrew :

```bash
brew install cocoapods
rustup target add aarch64-apple-ios x86_64-apple-ios aarch64-apple-ios-sim
npm ci
npm run tauri -- icon src-tauri/icons/icon.svg
npm run ios:init
npm run ios:dev
```

`npm run ios:build` compile la version iOS. Un Mac avec Xcode est également requis pour construire et tester la version macOS. Ces plateformes ne sont pas validées par le build Linux.

## Configuration et architecture

- Copier `.env.example` vers `.env` pour les variables locales de développement. Ne pas ajouter de secrets dans les variables `VITE_*` : elles sont intégrées au frontend.
- `src/` contient l’interface et les modules applicatifs; `src-tauri/` le backend Rust; `content/` les contenus pédagogiques; le runtime natif est intégré dans `src-tauri/src/` et le Playground dans `src/runtime/`.
- Les données sont enregistrées dans SQLite via Rust sous Tauri et dans IndexedDB en développement web. Les paramètres proposent export, import et restauration. Voir [le guide de stockage](docs/storage.md).
- Le Playground utilise CodeMirror 6 pour éditer plusieurs fichiers et exécute le fichier actif avec Luau. Voir le [guide du Playground](docs/playground.md).
- Les exercices et le Playground utilisent une VM Luau native dans Tauri. Le navigateur utilise WebAssembly dans un Worker pour le Playground.

Voir [ARCHITECTURE.md](ARCHITECTURE.md) et [ROADMAP.md](ROADMAP.md) pour les limites actuelles et les phases prévues.

## Compatibilité vérifiée

Le build frontend, les tests Vitest et Playwright, `cargo check` et la compilation de l’exécutable Tauri Linux ont été exécutés avec succès sur Arch Linux. Windows, Android, macOS et iOS demandent leurs outils natifs et leurs propres vérifications avant de pouvoir être annoncés comme pris en charge.

## Navigation et dashboard

Le dashboard affiche les XP, le niveau, la série, le temps actif et les statistiques réellement enregistrés sur cet appareil. Les objectifs quotidiens sont configurables. Voir le [guide de progression](docs/progression.md). Le catalogue, les leçons, les exercices, les projets, les succès, le profil et les paramètres sont accessibles depuis la navigation.

Les adresses des pages et les limites du Playground sont décrites dans [docs/navigation.md](docs/navigation.md).

## Exercices

Le moteur propose huit types d’exercices avec indices, corrections, tentatives et XP locales. La validation des exercices de programmation utilise la VM Luau native dans l’application Tauri. Voir [le guide du moteur](docs/exercise-engine.md).

### Sauvegardes locales

Dans **Paramètres → Stockage et sauvegardes**, prépare un export JSON, importe une sauvegarde ou restaure un point local. Le guide [stockage et sauvegardes](docs/storage.md) détaille la migration et les limites par plateforme.

### Projets Roblox guidés

Le catalogue propose 16 projets avec exercices Luau, étapes et suivi local. Voir le [guide des projets](docs/guided-projects.md) pour la validation et les limites de l’intégration Studio.
