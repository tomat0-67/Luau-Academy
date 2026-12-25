# Installation et builds par plateforme

L’interface React, le contenu et la logique de progression sont partagés. Tauri fournit la fenêtre et le stockage SQLite natif. Le navigateur utilise IndexedDB pour le développement. Le script `npm run platform:check -- <plateforme>` vérifie certains prérequis locaux et retourne un code non nul si un élément manque. Il ne remplace pas un build.

## Préparation commune

Clone le dépôt, entre dans son dossier et installe les dépendances verrouillées.

```bash
git clone https://github.com/tomat0-67/Luau-Academy.git
cd Luau-Academy
npm ci
npm run prepare:icons
```

Utilise Node.js 22.12 ou plus récent et Rust stable. Les icônes sont générées depuis `src-tauri/icons/icon.svg`. Les fichiers générés sont recréés localement. Les commandes suivantes sont à lancer à la racine du dépôt.

## Linux et Arch

Sur Arch, mets le système à jour et installe les dépendances de développement.

```bash
sudo pacman -Syu
sudo pacman -S --needed git base-devel cmake pkgconf webkit2gtk-4.1 gtk3 openssl librsvg nodejs npm rustup
rustup default stable
npm run platform:check -- linux
npm run tauri:dev
```

Pour une compilation de production avec AppImage ou paquet Debian :

```bash
npm run build:appimage
npm run tauri -- build --bundles deb
```

Les paquets sont sous `src-tauri/target/release/bundle/`. Sur Linux, la version de glibc de la machine de compilation peut limiter la compatibilité avec des distributions plus anciennes. Teste l’AppImage sur les distributions visées.

L’installation utilisateur depuis les sources reste disponible avec `./scripts/install-arch.sh`. Pour désinstaller, utilise `./scripts/install-arch.sh --uninstall`. Le modèle `packaging/arch/PKGBUILD` prépare un paquet VCS Arch depuis la branche par défaut du dépôt distant. Il n’est pas publié sur l’AUR. Après examen du fichier, lance `makepkg -si` dans ce dossier. Pour le retirer, utilise `sudo pacman -R luau-academy-git`.

## Windows 10 et 11

Installe Rust stable avec la cible MSVC, les outils de compilation C++ de Visual Studio, Node.js et WebView2 Runtime. Pour MSI, les prérequis WiX de Tauri s’appliquent. Ouvre un terminal développeur Visual Studio pour vérifier le compilateur.

```powershell
npm ci
npm run platform:check -- windows
npm run tauri:dev
npm run build:windows
```

Les installateurs MSI et NSIS se trouvent sous `src-tauri/target/release/bundle/msi` et `nsis`. L’installation et la désinstallation passent par les installateurs et les paramètres Windows. Pour mettre à jour, augmente la version du projet en conservant le même identifiant Tauri, construis un nouvel installateur puis exécute-le sur une installation précédente. Vérifie la conservation du profil local pendant ce test. Aucune mise à jour automatique intégrée n’est fournie.

## Android

Installe Android Studio, un JDK, les SDK Platform, Build Tools, Platform Tools, Command-line Tools et le NDK côté SDK Manager. Configure `ANDROID_HOME` et `NDK_HOME` pour ton installation. Ajoute les cibles Rust.

```bash
rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
npm run platform:check -- android
npm run mobile:prepare -- android
npm run android:dev
npm run build:android:apk -- --debug
npm run build:android:aab
```

Le projet Gradle est généré dans `src-tauri/gen/android`. Les sorties sont sous `app/build/outputs/`. L’APK de débogage sert aux essais. Pour Google Play, prépare une version AAB avec la signature et les exigences de publication de ton compte Play Console. La génération seule ne garantit pas l’acceptation par Google Play.

Vérifie portrait et paysage, clavier tactile et clavier physique, navigation, reprise après mise en arrière-plan et persistance après redémarrage. L’interface partagée utilise les marges de zone sûre et adapte la navigation à la réduction de la fenêtre lors de la saisie.

## iOS

La compilation nécessite macOS, Xcode complet, les outils sélectionnés dans Xcode, les simulateurs utiles et CocoaPods selon les prérequis Tauri. Installe Node.js et Rust stable.

```bash
rustup target add aarch64-apple-ios x86_64-apple-ios aarch64-apple-ios-sim
brew install cocoapods
npm ci
npm run platform:check -- ios
npm run mobile:prepare -- ios
npm run ios:dev
```

Le projet Xcode est généré dans `src-tauri/gen/apple`. Dans Xcode, choisis l’équipe Apple et une identité de bundle associée à ton compte pour les essais sur appareil et la distribution. Pour ouvrir le projet de compilation, utilise `npm run ios:build -- --open`. Pour une archive destinée à App Store Connect, utilise `npm run ios:build -- --export-method app-store-connect` après préparation de la signature. Vérifie les parcours sur simulateur et appareil avant une publication via Xcode et App Store Connect.

## Vérification et limites

Le workflow manuel **Builds multiplateformes** lance les builds sur les hôtes correspondants. Il ne publie rien. Les builds Android de publication et iOS peuvent nécessiter des réglages propres aux comptes de distribution. Les artefacts et résultats doivent être contrôlés sur les appareils cibles.

Les tests Playwright couvrent la navigation tactile en émulation. Ils ne remplacent pas les essais du clavier et des zones sûres dans les WebViews natives. Les résultats de build réellement exécutés sont consignés dans la PR associée.

Références : [prérequis Tauri](https://v2.tauri.app/start/prerequisites/), [AppImage](https://v2.tauri.app/distribute/appimage/), [installateurs Windows](https://v2.tauri.app/distribute/windows-installer/), [Google Play](https://v2.tauri.app/distribute/google-play/), [App Store](https://v2.tauri.app/distribute/app-store/).

## État des vérifications effectuées

- Arch Linux x86_64 : compilation Tauri de production et génération AppImage et DEB réussies. Le runtime de l’AppImage répond à `--appimage-version`. La compatibilité sur d’autres distributions reste à tester.
- Windows : aucun build natif exécuté. La tentative depuis Linux est refusée par le CLI pour les cibles MSI/NSIS.
- Android : initialisation tentée, SDK et NDK absents de l’hôte. Aucun APK/AAB compilé ici.
- iOS : le CLI iOS et Xcode nécessitent macOS. Aucun build iOS exécuté ici.
- Les tests navigateur couvrent le paysage tactile et une réduction simulée du viewport. Le clavier natif reste à tester sur appareil.
