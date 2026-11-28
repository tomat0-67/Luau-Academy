import type { TutorialLesson } from '../../../src/learning/types'

export const lessons = [
  {
    id: 'fonctions', order: 8, phase: 'Les outils du langage', title: 'Fonctions',
    description: 'Transforme un bloc d’instructions en action réutilisable avec des paramètres et une valeur de retour.',
    prerequisite: 'Avoir terminé les modules 1 à 7 : bases, conditions et boucles.',
    objectives: ['Déclarer et appeler une fonction.', 'Transmettre des paramètres et renvoyer un résultat avec return.'],
    explanations: [
      'Une fonction donne un nom à une action. Les paramètres sont les informations reçues à l’appel ; la valeur renvoyée avec return peut ensuite être stockée ou utilisée par une autre instruction.',
      'Le deux-points dans une déclaration de méthode, par exemple player:Heal(5), transmet automatiquement self comme premier paramètre. Pour l’instant, nous utilisons une fonction locale simple avec des annotations de type lisibles.'
    ],
    code: `local function addPoints(score: number, points: number): number -- Déclare l’action et ses types.
    local newScore = score + points -- Calcule le nouveau résultat.
    return newScore -- Renvoie la valeur à l’appelant.
end
local total = addPoints(20, 5) -- Appelle la fonction.
print(total) -- Affiche 25.`,
    lineByLine: [
      'Déclare une fonction locale avec deux paramètres number et un résultat number.',
      'Crée une variable qui contient la somme des deux paramètres.',
      'return termine cette exécution de la fonction et renvoie le nombre calculé.',
      'Ferme la déclaration de fonction.',
      'Appelle addPoints avec 20 et 5 puis stocke la valeur renvoyée.',
      'Affiche 25 dans Output.'
    ],
    exercise: { prompt: 'Écris une fonction double qui reçoit un nombre, renvoie son double et affiche le résultat pour 7.', solution: `local function double(number: number): number
    return number * 2
end
print(double(7))` },
    quiz: { question: 'À quoi sert return dans une fonction ?', choices: ['À renvoyer une valeur et terminer l’appel courant', 'À recommencer la fonction sans arrêt', 'À créer une nouvelle variable globale'], answerIndex: 0, explanation: 'return envoie une ou plusieurs valeurs à l’appelant et termine l’exécution de cet appel de fonction.' },
    summary: 'Les fonctions nomment une action. Les paramètres apportent des entrées et return renvoie le résultat.',
    nextLessonId: 'tables', nextLesson: 'Les tables permettent de conserver plusieurs valeurs cohérentes dans une même structure.',
    sources: [{ label: 'Fonctions Luau', url: 'https://create.roblox.com/docs/luau/functions' }]
  },
  {
    id: 'tables', order: 9, phase: 'Les outils du langage', title: 'Tables',
    description: 'Regroupe des valeurs sous forme de listes ordonnées ou de dictionnaires nommés.',
    prerequisite: 'Avoir terminé le module 8 : Fonctions.',
    objectives: ['Créer un tableau et accéder à ses éléments.', 'Créer un dictionnaire avec des clés lisibles.'],
    explanations: [
      'La table est la principale structure de données de Luau. Une liste utilise souvent des indices numériques qui commencent à 1. Un dictionnaire associe une clé, souvent un texte, à une valeur.',
      'Une table est une référence : assigner une table à un second nom ne copie pas son contenu. Les deux noms désignent alors la même table. Une clé ne peut pas être nil ; pour retirer un champ, on lui assigne généralement nil.'
    ],
    code: `local items = {"Potion", "Clé"} -- Une liste dont les indices commencent à 1.
local player = {name = "Mina", coins = 12} -- Un dictionnaire avec des champs nommés.
table.insert(items, "Carte") -- Ajoute un élément à la fin de la liste.
player.coins += 3 -- Modifie un champ du dictionnaire.
print(items[1], player.name, player.coins)`,
    lineByLine: [
      'Crée un tableau contenant deux textes ; le premier élément est items[1].',
      'Crée une table dictionnaire avec deux champs accessibles par leur nom.',
      'table.insert ajoute un nouvel élément après les éléments existants.',
      'Le point accède au champ coins, puis += augmente sa valeur.',
      'Affiche le premier objet, le nom et le solde.'
    ],
    exercise: { prompt: 'Crée une table enemy avec les champs name, health et damage. Affiche le nom et la santé.', solution: `local enemy = {name = "Slime", health = 40, damage = 5}
print(enemy.name, enemy.health)` },
    quiz: { question: 'Quel indice désigne le premier élément d’un tableau Luau ?', choices: ['0', '1', '-1'], answerIndex: 1, explanation: 'Les tableaux Luau utilisent des indices qui commencent généralement à 1 : le premier élément est list[1].' },
    summary: 'Les tables peuvent servir de listes et de dictionnaires. Leur affectation copie une référence, pas leur contenu.',
    nextLessonId: 'iterateurs', nextLesson: 'Tu vas parcourir ces tables en récupérant leurs clés et valeurs.',
    sources: [{ label: 'Tables Luau', url: 'https://create.roblox.com/docs/luau/tables' }, { label: 'Bibliothèque table', url: 'https://create.roblox.com/docs/reference/engine/libraries/table' }]
  },
  {
    id: 'iterateurs', order: 10, phase: 'Les outils du langage', title: 'Itérateurs',
    description: 'Parcours les éléments d’une table pour afficher une liste ou examiner les clés d’un dictionnaire.',
    prerequisite: 'Avoir terminé le module 9 : Tables.',
    objectives: ['Parcourir un tableau séquentiel avec ipairs.', 'Parcourir un dictionnaire avec pairs.'],
    explanations: [
      'Un itérateur fournit successivement des valeurs à une boucle. ipairs est une façon claire de parcourir les indices successifs d’un tableau ; pairs parcourt les clés présentes d’un dictionnaire.',
      'L’ordre de pairs n’est pas garanti : ne l’utilise pas si l’ordre d’affichage est important. Luau permet également une syntaxe de parcours généralisée, mais ipairs et pairs restent faciles à reconnaître dans des exemples et des ressources.'
    ],
    code: `local stages = {"Forêt", "Grotte", "Sommet"} -- Tableau ordonné.
for index, stage in ipairs(stages) do -- Reçoit l’indice et la valeur.
    print(index, stage) -- Affiche chaque étape.
end
local scores = {Mina = 12, Sami = 8} -- Dictionnaire de scores.
for name, score in pairs(scores) do -- Reçoit chaque clé et sa valeur.
    print(name, score)
end`,
    lineByLine: [
      'Crée un tableau séquentiel contenant trois lieux.',
      'ipairs fournit chaque indice numérique puis la valeur correspondante.',
      'Affiche le rang et le nom du lieu courant.',
      'Ferme la boucle du tableau.',
      'Crée un dictionnaire où les clés sont des noms.',
      'pairs fournit une clé et sa valeur pour chaque entrée ; leur ordre peut varier.',
      'Affiche le nom et le score.',
      'Ferme la seconde boucle.'
    ],
    exercise: { prompt: 'Parcours une liste de trois objets et affiche chaque nom avec ipairs. Parcours ensuite un dictionnaire de deux joueurs et de leurs scores avec pairs.', solution: `local items = {"Cristal", "Clé", "Pièce"}
for _, item in ipairs(items) do
    print(item)
end
local scores = {Mina = 10, Sami = 15}
for playerName, score in pairs(scores) do
    print(playerName, score)
end` },
    quiz: { question: 'Pourquoi pairs est-il adapté à un dictionnaire ?', choices: ['Il fournit chaque clé et la valeur associée', 'Il trie toujours les clés par ordre alphabétique', 'Il ne fonctionne qu’avec des nombres'], answerIndex: 0, explanation: 'pairs parcourt les entrées de la table et fournit clé puis valeur. Son ordre de parcours ne doit pas servir à imposer un tri.' },
    summary: 'ipairs parcourt les indices successifs d’une liste ; pairs parcourt les clés d’une table sans ordre garanti.',
    nextLessonId: 'gestion-erreurs', nextLesson: 'Après le parcours des données, tu apprendras à gérer les échecs d’opérations.',
    sources: [{ label: 'Tables et itération', url: 'https://create.roblox.com/docs/luau/tables' }, { label: 'Structures de contrôle', url: 'https://create.roblox.com/docs/luau/control-structures' }]
  },
  {
    id: 'gestion-erreurs', order: 11, phase: 'Les outils du langage', title: 'Gestion des erreurs',
    description: 'Distingue les cas attendus des erreurs et traite proprement un appel qui peut échouer.',
    prerequisite: 'Avoir terminé le module 10 : Itérateurs.',
    objectives: ['Comprendre la différence entre une condition et une erreur d’exécution.', 'Utiliser pcall pour protéger un appel susceptible d’échouer.'],
    explanations: [
      'Une erreur d’exécution arrête normalement le bloc concerné et apparaît dans Output. Pour un cas courant et prévisible, préfère un if clair ; pcall est utile autour d’un appel externe qui peut échouer, comme une requête de données.',
      'pcall exécute une fonction protégée et renvoie d’abord un booléen de réussite, puis le résultat ou l’erreur. Il ne rend pas une opération sûre par magie : le code doit toujours décider quoi faire si l’appel échoue.'
    ],
    code: `local success, result = pcall(function() -- Isole un appel qui peut échouer.
    return tonumber("42") -- Convertit ce texte en nombre.
end)
if success then -- Vérifie le booléen renvoyé par pcall.
    print("Résultat :", result)
else
    warn("Conversion impossible :", result) -- Explique l’échec dans Output.
end`,
    lineByLine: [
      'pcall lance la fonction fournie et renvoie son état de réussite.',
      'tonumber convertit le texte numérique en nombre.',
      'Ferme la fonction passée à pcall.',
      'Teste le premier résultat de pcall.',
      'Affiche la valeur renvoyée lorsque l’appel a réussi.',
      'Introduit le chemin de traitement de l’échec.',
      'warn affiche un avertissement et le détail de l’échec.',
      'Ferme le bloc conditionnel.'
    ],
    exercise: { prompt: 'Protège avec pcall une conversion de texte en nombre. Affiche la valeur si l’appel réussit et un avertissement dans le cas contraire.', solution: `local success, value = pcall(function()
    return tonumber("25")
end)
if success then
    print(value)
else
    warn("Conversion impossible", value)
end` },
    quiz: { question: 'Quelle est la première valeur renvoyée par pcall ?', choices: ['Un booléen indiquant si l’appel a réussi', 'Le nom du script', 'Toujours nil'], answerIndex: 0, explanation: 'pcall renvoie un booléen de réussite, puis les valeurs de retour de la fonction si elle réussit, ou la valeur d’erreur si elle échoue.' },
    summary: 'Utilise une condition pour les situations prévues. Utilise pcall autour d’un appel faillible, puis traite explicitement le résultat.',
    nextLessonId: 'modules', nextLesson: 'Tu vas placer les fonctions réutilisables dans des ModuleScripts.',
    sources: [{ label: 'pcall et fonctions globales', url: 'https://create.roblox.com/docs/reference/engine/globals/LuaGlobals' }]
  },
  {
    id: 'modules', order: 12, phase: 'Les outils du langage', title: 'Modules',
    description: 'Sépare une fonction réutilisable dans un ModuleScript et importe sa valeur avec require.',
    prerequisite: 'Avoir terminé les modules 1 à 11 : fonctions, tables et gestion des erreurs.',
    objectives: ['Reconnaître le rôle d’un ModuleScript.', 'Retourner une valeur depuis un module et la récupérer avec require.'],
    explanations: [
      'Un ModuleScript exécute son code lors du premier require et renvoie exactement une valeur non nil, souvent une table de fonctions. Les appels suivants dans le même environnement récupèrent cette même valeur.',
      'Place les modules partagés dans ReplicatedStorage seulement si le client peut voir leur code. Les données secrètes et la logique d’autorité restent côté serveur. Un ModuleScript exécuté côté client et côté serveur possède des états séparés.'
    ],
    steps: ['Crée un ModuleScript nommé RewardRules dans ReplicatedStorage.', 'Colle le code ci-dessous dans le ModuleScript.', 'Dans un autre script, utilise require(ReplicatedStorage:WaitForChild("RewardRules")).'],
    code: `local RewardRules = {} -- Table exportée par le module.
function RewardRules.coinsForLevel(level: number): number -- Fonction réutilisable.
    return level * 10 -- Calcule une récompense simple.
end
return RewardRules -- Un ModuleScript renvoie une valeur.`,
    lineByLine: [
      'Crée la table qui regroupera les fonctions publiques du module.',
      'Ajoute à la table une fonction typée qui reçoit un niveau.',
      'Renvoie dix pièces par niveau dans cet exemple pédagogique.',
      'Ferme la fonction coinsForLevel.',
      'Renvoie la table à chaque script qui exige ce ModuleScript.'
    ],
    exercise: { prompt: 'Ajoute une fonction getDouble(value) au module RewardRules. Dans un autre Script, exige le module et affiche getDouble(6).', solution: `function RewardRules.getDouble(value: number): number
    return value * 2
end
-- Dans le Script qui utilise le module :
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RewardRules = require(ReplicatedStorage:WaitForChild("RewardRules"))
print(RewardRules.getDouble(6))` },
    quiz: { question: 'Que doit renvoyer un ModuleScript pour être utilisé par require ?', choices: ['Une seule valeur non nil', 'Toujours exactement trois fonctions', 'Rien : require lit seulement son nom'], answerIndex: 0, explanation: 'Un ModuleScript renvoie une seule valeur non nil. Une table de fonctions est une convention pratique, mais la valeur renvoyée peut aussi être une fonction ou un autre type.' },
    summary: 'Un ModuleScript rassemble du code réutilisable et renvoie une valeur. require charge cette valeur dans l’environnement qui l’appelle.',
    nextLessonId: 'poo-tables-metatables', nextLesson: 'Les tables et métatables permettent de construire des objets avec état et méthodes.',
    sources: [{ label: 'Réutiliser du code avec des ModuleScripts', url: 'https://create.roblox.com/docs/scripting/module' }, { label: 'Référence ModuleScript', url: 'https://create.roblox.com/docs/reference/engine/classes/ModuleScript' }]
  },
  {
    id: 'poo-tables-metatables', order: 13, phase: 'Les outils du langage', title: 'Programmation orientée objet avec tables et métatables',
    description: 'Construis un objet simple en regroupant son état et ses méthodes dans une table.',
    prerequisite: 'Avoir terminé les modules 1 à 12 : fonctions, tables et modules.',
    objectives: ['Expliquer le rôle d’un objet comme regroupement d’état et de comportements.', 'Utiliser setmetatable et __index pour partager des méthodes.'],
    explanations: [
      'Luau ne demande pas de déclarer une classe pour créer des objets. Une table peut contenir les données d’une instance et ses méthodes. Une métatable associe à une table des règles spéciales appelées métaméthodes.',
      '__index est consulté lorsqu’un champ est absent. En reliant __index à la table des méthodes, plusieurs objets peuvent partager ces fonctions. Le deux-points dans player:describe() passe automatiquement l’objet comme self.'
    ],
    code: `local Pet = {} -- Table qui contient les méthodes partagées.
Pet.__index = Pet -- Cherche les méthodes absentes dans Pet.
function Pet.new(name: string) -- Fabrique une nouvelle instance.
    return setmetatable({name = name}, Pet) -- Associe état et méthodes.
end
function Pet:describe() -- self désigne l’instance appelée.
    print("Je m’appelle " .. self.name)
end
local buddy = Pet.new("Pixel") -- Crée une instance.
buddy:describe() -- Appelle la méthode avec buddy comme self.`,
    lineByLine: [
      'Déclare la table qui servira de prototype de méthodes.',
      '__index redirige la recherche de champs manquants vers Pet.',
      'Déclare une fonction de construction qui reçoit le nom de l’animal.',
      'Crée une table d’état et lui associe Pet comme métatable.',
      'Ferme la fonction de construction.',
      'Déclare une méthode ; la syntaxe deux-points ajoute self.',
      'Lit le nom dans l’état de cette instance et l’affiche.',
      'Ferme la méthode.',
      'Construit un objet Pet nommé Pixel.',
      'Appelle describe sur buddy ; Luau transmet buddy comme premier argument.'
    ],
    exercise: { prompt: 'Ajoute à Pet une méthode rename(newName) qui remplace self.name. Crée un animal, renomme-le puis affiche sa description.', solution: `function Pet:rename(newName: string)
    self.name = newName
end
local buddy = Pet.new("Pixel")
buddy:rename("Comète")
buddy:describe()` },
    quiz: { question: 'À quoi sert __index dans ce modèle ?', choices: ['À retrouver les méthodes partagées absentes de l’instance', 'À lancer automatiquement toutes les fonctions du module', 'À rendre toutes les tables constantes'], answerIndex: 0, explanation: 'Quand un champ n’existe pas dans l’instance, la métatable peut orienter la recherche vers la table de méthodes via __index.' },
    summary: 'Une table peut représenter un objet. setmetatable et __index relient ses instances à un ensemble de méthodes partagé.',
    nextLessonId: 'typage-luau', nextLesson: 'Les annotations de type aident ensuite Studio à repérer certaines incohérences avant le lancement.',
    sources: [{ label: 'Métatables Luau', url: 'https://create.roblox.com/docs/luau/metatables' }, { label: 'Fonctions et méthodes', url: 'https://create.roblox.com/docs/luau/functions' }]
  },
  {
    id: 'typage-luau', order: 14, phase: 'Les outils du langage', title: 'Typage Luau',
    description: 'Ajoute des annotations et active le mode strict pour détecter davantage de problèmes pendant l’écriture.',
    prerequisite: 'Avoir terminé les modules 1 à 13 et être à l’aise avec fonctions et tables.',
    objectives: ['Annoter les paramètres, retours et formes de table.', 'Comprendre l’objectif de --!strict sans le confondre avec une validation à l’exécution.'],
    explanations: [
      'Luau est progressivement typé : le code peut fonctionner sans annotation, et tu peux en ajouter là où elles clarifient les données. L’inférence déduit certains types à partir des valeurs et des usages.',
      'Le commentaire spécial --!strict demande à l’analyseur de vérifier le script plus strictement. Les annotations aident à repérer des incohérences pendant l’édition ; elles ne remplacent pas la validation des entrées au moment où le jeu tourne.'
    ],
    code: `--!strict -- Active les vérifications de type strictes dans ce script.
type PlayerStats = {coins: number} -- Décrit la forme de la table.
local stats: PlayerStats = {coins = 20} -- Vérifie le champ coins.
local function addCoins(data: PlayerStats, amount: number): number
    data.coins += amount -- amount doit être un nombre.
    return data.coins -- Le résultat annoncé est number.
end
print(addCoins(stats, 5))`,
    lineByLine: [
      'Cette directive spéciale active le mode strict pour le fichier Luau.',
      'Déclare un type nommé qui décrit une table avec un champ coins numérique.',
      'Annote stats et fournit une table compatible avec ce type.',
      'Déclare une fonction avec des types pour ses paramètres et son retour.',
      'Ajoute le montant au nombre de pièces.',
      'Renvoie une valeur correspondant au type de retour number.',
      'Ferme la fonction.',
      'Appelle la fonction et affiche le solde mis à jour.'
    ],
    exercise: { prompt: 'Définis un type Item avec name:string et quantity:number. Écris une fonction qui renvoie la quantité.', solution: `--!strict
type Item = {name: string, quantity: number}
local function getQuantity(item: Item): number
    return item.quantity
end
print(getQuantity({name = "Potion", quantity = 2}))` },
    quiz: { question: 'Que garantit une annotation de type Luau ?', choices: ['Elle aide l’analyseur à repérer des usages incompatibles', 'Elle empêche tout exploit pendant une partie', 'Elle convertit toujours les valeurs au type indiqué'], answerIndex: 0, explanation: 'Les types Luau guident l’analyse statique. Ils n’assainissent pas les données reçues et ne convertissent pas automatiquement les valeurs à l’exécution.' },
    summary: 'Les types documentent les formes de données et permettent à Studio de détecter certaines erreurs pendant l’édition.',
    nextLessonId: 'optimisation', nextLesson: 'Tu vas apprendre à mesurer un problème de performance avant de modifier le code.',
    sources: [{ label: 'Vérification des types Luau', url: 'https://create.roblox.com/docs/luau/type-checking' }, { label: 'Introduction aux types Luau', url: 'https://luau.org/typecheck/' }]
  },
  {
    id: 'optimisation', order: 15, phase: 'Les outils du langage', title: 'Optimisation',
    description: 'Adopte une méthode simple : repérer le ralentissement, mesurer, changer une chose, puis mesurer à nouveau.',
    prerequisite: 'Avoir terminé les modules 1 à 14 : bases du langage et typage.',
    objectives: ['Expliquer pourquoi il faut mesurer avant d’optimiser.', 'Utiliser une mesure de durée simple et découvrir les outils de diagnostic Roblox.'],
    explanations: [
      'Optimiser signifie réduire un coût réel comme le temps de calcul, la mémoire ou le chargement, tout en gardant le comportement attendu. Un code plus court n’est pas forcément plus rapide ; commence par reproduire et mesurer le problème.',
      'Pour une expérience Roblox, Developer Console et MicroProfiler aident à localiser les coûts de calcul et les pics de frame. Cette petite mesure avec os.clock illustre le principe, mais un micro-exemple ne prédit pas la performance sur des appareils et des serveurs réels.'
    ],
    code: `local startedAt = os.clock() -- Mémorise l’heure de départ.
local total = 0 -- Prépare le résultat.
for number = 1, 10000 do -- Effectue un travail mesurable.
    total += number -- Cumule les valeurs.
end
local elapsed = os.clock() - startedAt -- Calcule la durée écoulée.
print("Total :", total, "Durée :", elapsed) -- Affiche la mesure.`,
    lineByLine: [
      'os.clock fournit une horloge adaptée à la mesure d’un temps écoulé.',
      'Initialise le résultat à zéro.',
      'Répète le calcul un nombre défini de fois.',
      'Ajoute la valeur de l’itération au total.',
      'Ferme la boucle.',
      'Soustrait l’instant initial à l’instant actuel.',
      'Affiche le résultat et la durée observée.'
    ],
    exercise: { prompt: 'Mesure le temps nécessaire pour additionner les nombres de 1 à 50 000. Change une seule chose, puis compare les résultats en relançant plusieurs fois.', solution: `local startedAt = os.clock()
local total = 0
for number = 1, 50000 do
    total += number
end
print("Total :", total, "Durée :", os.clock() - startedAt)` },
    quiz: { question: 'Quelle est la première étape raisonnable face à un ralentissement ?', choices: ['Mesurer et repérer la partie coûteuse', 'Réécrire tout le jeu sans mesure', 'Ajouter une boucle par frame'], answerIndex: 0, explanation: 'Une mesure reproductible aide à trouver le vrai coût. Ensuite, modifie une chose à la fois et compare le comportement.' },
    summary: 'Mesure le coût réel avant d’optimiser et contrôle le résultat après chaque changement. Utilise les outils Roblox pour les problèmes réels.',
    nextLessonId: 'introduction-studio', nextLesson: 'La seconde moitié du parcours applique le langage dans l’interface et le modèle de Roblox Studio.',
    sources: [{ label: 'Améliorer les performances', url: 'https://create.roblox.com/docs/performance-optimization/improve' }, { label: 'Identifier les problèmes de performance', url: 'https://create.roblox.com/docs/performance-optimization/identify' }]
  }
] satisfies TutorialLesson[]
