# Stockage et sauvegardes

## Fonctionnement

Dans l’application Tauri, Rust ouvre `academy.sqlite3` dans le répertoire de données de l’application fourni par Tauri. SQLx 0.8 utilise SQLite intégré. Le schéma contient les enregistrements, les métadonnées et les points de restauration. Les migrations sont appliquées dans une transaction et une base plus récente est refusée.

Le navigateur de développement utilise IndexedDB comme stockage distinct. Il ne partage pas les données de l’application native. Les cours et exercices sont intégrés aux fichiers de l’application et restent disponibles hors ligne dans la version Tauri installée. Le serveur Vite reste nécessaire pour le développement dans le navigateur.

Les préférences, le profil local, la progression, les résultats, les scripts et les projets passent par le même adaptateur. Les données existantes de `localStorage` dont la clé commence par `luau-academy.` sont copiées au premier démarrage. Les anciennes clés restent intactes. Les écritures suivantes sont automatiques. Une erreur de sauvegarde est affichée dans l’interface et peut être réessayée.

## Exporter et restaurer

Dans **Paramètres → Stockage et sauvegardes**, prépare un export et télécharge le JSON ou copie son texte dans un fichier. L’export contient les données du profil et les scripts. Conserve-le dans un endroit privé de ton choix. L’export des modifications en attente permet de récupérer les changements encore en mémoire si une écriture a échoué.

Pour importer, sélectionne un fichier JSON ou colle son contenu, vérifie-le puis confirme. L’import remplace les données locales et crée un point de restauration dans la même transaction. L’application recharge ensuite les données. Un point manuel peut également être créé et restauré depuis cette page. Les cinq points les plus récents sont conservés sur l’appareil. Les points eux-mêmes ne sont pas inclus dans les exports.

Si une autre instance a modifié un enregistrement, l’écriture est refusée pour éviter d’écraser sa révision. Exporte les modifications en attente avant de recharger les données enregistrées. Une fusion automatique n’est pas encore disponible.

## Évolution

Chaque enregistrement possède une révision, une date et un identifiant d’appareil. Le profil dispose d’un identifiant local. Ces métadonnées et l’interface `StorageBackend` fournissent un point de départ pour des comptes et une synchronisation future. Une synchronisation réelle devra définir les identités distantes, les suppressions, la granularité des données et la résolution des conflits. Aucun compte distant ni serveur n’est requis actuellement.

## Compatibilité

SQLx fournit un pilote SQLite intégré pour Rust. Le choix de l’intégrer directement évite de dépendre de la disponibilité du plugin SQL Tauri sur toutes les cibles. Le plugin documente Linux, Windows et Android. Les builds natifs doivent être vérifiés séparément sur chaque plateforme. iOS est préparé par la séparation des adaptateurs, sans validation de build sur cette plateforme.

Références : [plugin SQL Tauri](https://v2.tauri.app/plugin/sql/), [SQLx SQLite 0.8.6](https://docs.rs/crate/sqlx-sqlite/0.8.6).
