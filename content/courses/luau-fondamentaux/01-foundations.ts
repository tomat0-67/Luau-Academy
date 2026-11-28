import type { TutorialLesson } from '../../../src/learning/types'

export const lessons = [
  {
    id: 'introduction-programmation', order: 1, phase: 'Premiers pas', title: 'Introduction à la programmation',
    description: 'Découvre ce qu’un programme fait : suivre des instructions précises pour transformer une entrée en résultat.',
    prerequisite: 'Aucun. Cette leçon commence sans supposer que tu as déjà programmé.',
    objectives: ['Reconnaître une instruction et leur ordre d’exécution.', 'Décrire un petit algorithme avec des mots simples.'],
    explanations: [
      'Programmer, c’est écrire des instructions dans un ordre que l’ordinateur peut suivre. Un algorithme est simplement une suite d’étapes pour résoudre un problème : par exemple, afficher un message puis afficher un score.',
      'Le programme ne devine pas ce que tu voulais dire. Une petite différence dans une instruction peut changer le résultat. Commence par écrire ce que tu veux obtenir, puis transforme chaque étape en code.'
    ],
    code: `-- Une instruction peut afficher un message.
print("Le portail s’ouvre")
-- La ligne suivante s’exécute ensuite.
print("Bienvenue dans le donjon")`,
    lineByLine: [
      'Commentaire : les deux tirets rendent cette ligne explicative ; Luau ne l’exécute pas.',
      'Appelle print pour afficher le texte entre guillemets dans la sortie du script.',
      'Ce commentaire indique l’ordre de la prochaine instruction.',
      'Cette seconde instruction s’exécute après la première.'
    ],
    exercise: {
      prompt: 'Écris trois instructions print qui affichent, dans l’ordre, « Départ », « Trouver la clé », puis « Ouvrir la porte ».',
      solution: `print("Départ")
print("Trouver la clé")
print("Ouvrir la porte")`
    },
    quiz: { question: 'Dans un script composé de trois lignes print, dans quel ordre les messages apparaissent-ils ?', choices: ['Dans l’ordre des lignes, de haut en bas', 'Dans l’ordre alphabétique', 'Tous en même temps, sans ordre'], answerIndex: 0, explanation: 'Luau exécute ces instructions séquentiellement, de haut en bas, sauf si une condition, une boucle ou un événement modifie le parcours.' },
    summary: 'Un programme est une suite d’instructions précises. Un algorithme décrit les étapes nécessaires avant même de les écrire en Luau.',
    nextLessonId: 'decouverte-luau', nextLesson: 'La prochaine leçon présente Luau, le langage utilisé dans Roblox Studio, et son éditeur de scripts.',
    sources: [{ label: 'Créer un premier script', url: 'https://create.roblox.com/docs/tutorials/fundamentals/coding-1/create-a-script' }]
  },
  {
    id: 'decouverte-luau', order: 2, phase: 'Premiers pas', title: 'Découverte de Luau',
    description: 'Repère la forme générale d’un script Luau et exécute tes premières instructions dans Roblox Studio.',
    prerequisite: 'Avoir terminé le module 1 : Introduction à la programmation.',
    objectives: ['Savoir que les scripts Roblox sont écrits en Luau.', 'Lire un commentaire et une instruction print.'],
    explanations: [
      'Luau est le langage de script que les créateurs utilisent dans Roblox Studio. Il est dérivé de Lua 5.1 et ajoute notamment le typage progressif et des fonctionnalités propres à Roblox.',
      'Un commentaire commence par -- et sert à expliquer le code aux personnes qui le lisent. Studio fournit un éditeur avec coloration syntaxique, complétion et analyse. Pour ce premier essai, place un Script dans ServerScriptService et observe la fenêtre Output en lançant Play.'
    ],
    steps: ['Dans Explorer, ajoute un Script à ServerScriptService.', 'Ouvre la fenêtre Output dans Studio.', 'Clique sur Play et repère le message affiché.'],
    code: `-- Le commentaire décrit le but du script.
print("Bonjour, Luau !")
print("Mon premier script Roblox")`,
    lineByLine: [
      'Cette ligne est une note pour la personne qui apprend ; elle ne produit aucun effet dans le jeu.',
      'Affiche le texte entre guillemets dans Output quand le script s’exécute.',
      'Affiche une seconde ligne pour rendre visible l’ordre d’exécution.'
    ],
    exercise: { prompt: 'Remplace le second message par une phrase qui présente un jeu que tu aimerais créer, puis vérifie-la dans Output.', solution: `print("Bonjour, Luau !")
print("Je veux créer un jeu d’exploration")` },
    quiz: { question: 'Quel langage Roblox utilise-t-il pour écrire les scripts dans Studio ?', choices: ['Python', 'Luau', 'JavaScript'], answerIndex: 1, explanation: 'Les scripts d’expérience Roblox s’écrivent en Luau, un langage dérivé de Lua 5.1.' },
    summary: 'Luau est le langage des scripts Roblox. Les commentaires commencent par --, et print affiche un résultat dans Output.',
    nextLessonId: 'variables-constantes', nextLesson: 'Tu vas apprendre à nommer et conserver des valeurs avec des variables et des constantes.',
    sources: [{ label: 'Documentation Luau', url: 'https://create.roblox.com/docs/luau' }, { label: 'Créer un script', url: 'https://create.roblox.com/docs/tutorials/fundamentals/coding-1/create-a-script' }]
  },
  {
    id: 'variables-constantes', order: 3, phase: 'Premiers pas', title: 'Variables et constantes',
    description: 'Stocke des valeurs sous des noms lisibles et choisis si un nom peut être réaffecté.',
    prerequisite: 'Avoir terminé les modules 1 et 2 : programmation et découverte de Luau.',
    objectives: ['Déclarer une variable locale avec local.', 'Déclarer une constante avec const et distinguer son nom de sa valeur.'],
    explanations: [
      'Une variable associe un nom à une valeur. local limite ce nom au bloc de code où il est déclaré. Une constante déclarée avec const ne peut pas être réaffectée après sa création ; choisis un nom qui décrit son rôle.',
      'const rend le lien entre le nom et sa valeur immuable, mais ne rend pas automatiquement immuable le contenu d’une table. On étudiera les tables plus tard. Les noms en camelCase sont courants pour les variables ; les constantes utilisent souvent LOUD_SNAKE_CASE.'
    ],
    code: `local coins = 5 -- Le joueur commence avec cinq pièces.
coins += 2 -- La variable peut recevoir une nouvelle valeur.
const MAX_HEALTH = 100 -- Cette constante ne peut pas être réaffectée.
print(coins, MAX_HEALTH) -- Affiche les deux valeurs.`,
    lineByLine: [
      'Déclare coins dans la portée locale et initialise la valeur à 5.',
      'L’opérateur += ajoute 2 à la valeur actuelle de coins.',
      'Déclare MAX_HEALTH une seule fois ; const interdit de remplacer cette valeur ensuite.',
      'print accepte plusieurs arguments séparés par des virgules et les affiche.'
    ],
    exercise: { prompt: 'Déclare une variable score égale à 0, une constante BONUS égale à 10, ajoute le bonus au score et affiche le résultat.', solution: `local score = 0
const BONUS = 10
score += BONUS
print(score)` },
    quiz: { question: 'Que garantit const dans une déclaration Luau ?', choices: ['Que le nom ne sera pas réaffecté', 'Que tous les objets du jeu deviennent immuables', 'Que le script s’exécute une seule fois'], answerIndex: 0, explanation: 'const empêche de réaffecter le nom. Si sa valeur est une table, ses champs restent modifiables à moins de la figer séparément.' },
    summary: 'local crée un nom à portée limitée et réaffectable. const crée un nom qui ne peut pas être réaffecté.',
    nextLessonId: 'types-de-donnees', nextLesson: 'La leçon suivante compare les nombres, textes, booléens, nil et valeurs Roblox.',
    sources: [{ label: 'Variables et constantes', url: 'https://create.roblox.com/docs/luau/variables' }, { label: 'Portée des variables', url: 'https://create.roblox.com/docs/luau/scope' }]
  },
  {
    id: 'types-de-donnees', order: 4, phase: 'Premiers pas', title: 'Types de données',
    description: 'Choisis une forme de valeur adaptée aux informations de ton jeu.',
    prerequisite: 'Avoir terminé le module 3 : Variables et constantes.',
    objectives: ['Identifier les nombres, textes, booléens et nil.', 'Utiliser type pour observer le type d’une valeur simple.'],
    explanations: [
      'Un type décrit la sorte de valeur manipulée. number sert aux nombres, string aux textes et boolean à true ou false. nil représente l’absence de valeur. Luau peut aussi manipuler des tables, des fonctions, des Instances Roblox et d’autres valeurs.',
      'Le type t’aide à choisir les opérations possibles : on additionne des nombres et on concatène des textes. type(value) indique le type de nombreuses valeurs Luau ; les objets du moteur Roblox ont aussi des classes, que tu peux inspecter avec des méthodes comme IsA().' 
    ],
    code: `local lives = 3 -- number : un nombre.
local playerName = "Mina" -- string : du texte.
local hasKey = false -- boolean : vrai ou faux.
local selectedTool = nil -- nil : aucune valeur choisie.
print(type(lives), type(playerName), type(hasKey))`,
    lineByLine: [
      'lives contient un nombre que le jeu peut compter ou comparer.',
      'playerName contient une suite de caractères entre guillemets.',
      'hasKey ne peut valoir ici que true ou false.',
      'selectedTool ne pointe pour l’instant vers aucune valeur.',
      'type renvoie le type Luau des trois premières valeurs et print les affiche.'
    ],
    exercise: { prompt: 'Crée une variable health avec un nombre, une variable message avec du texte et un booléen isAlive. Affiche leurs types.', solution: `local health = 80
local message = "Encore debout !"
local isAlive = true
print(type(health), type(message), type(isAlive))` },
    quiz: { question: 'Quel type convient à une valeur qui ne peut être que true ou false ?', choices: ['string', 'boolean', 'number'], answerIndex: 1, explanation: 'Le type boolean représente les deux valeurs logiques true et false.' },
    summary: 'Les types de base comprennent number, string, boolean et nil. Le type guide les opérations adaptées à chaque valeur.',
    nextLessonId: 'operateurs', nextLesson: 'Tu vas combiner et comparer ces valeurs avec les opérateurs Luau.',
    sources: [{ label: 'Luau : types et valeurs', url: 'https://create.roblox.com/docs/luau' }, { label: 'Fonction type', url: 'https://create.roblox.com/docs/reference/engine/globals/LuaGlobals' }]
  },
  {
    id: 'operateurs', order: 5, phase: 'Premiers pas', title: 'Opérateurs',
    description: 'Calcule des scores, assemble des textes et compare des valeurs avec les opérateurs.',
    prerequisite: 'Avoir terminé le module 4 : Types de données.',
    objectives: ['Reconnaître les opérateurs arithmétiques et de comparaison.', 'Distinguer affectation, comparaison et concaténation.'],
    explanations: [
      'Les opérateurs arithmétiques comme +, -, * et / calculent des nombres. Les opérateurs ==, ~=, <, >, <= et >= comparent des valeurs et produisent un booléen.',
      'Le signe = affecte une valeur ; il ne teste pas l’égalité. En Luau, .. assemble deux textes. Les opérateurs and, or et not combinent ou inversent des valeurs logiques.'
    ],
    code: `local score = 20 -- Stocke le score de départ.
score = score + 5 -- Calcule un nouveau score.
local passed = score >= 25 -- La comparaison produit true ou false.
local message = "Score : " .. score -- .. assemble du texte.
print(message, passed)`,
    lineByLine: [
      'Initialise le score avec un nombre.',
      'Additionne 5 et réaffecte le résultat à score.',
      'Compare score à 25 et conserve le résultat logique dans passed.',
      'Convertit le nombre dans le contexte de concaténation et construit un texte lisible.',
      'Affiche le message puis le booléen dans Output.'
    ],
    exercise: { prompt: 'Calcule le prix final d’un objet coûtant 30 auquel on ajoute 7, puis crée un booléen indiquant si le prix final dépasse 35.', solution: `local price = 30
price += 7
local isExpensive = price > 35
print("Prix : " .. price, isExpensive)` },
    quiz: { question: 'Quel opérateur compare deux valeurs pour vérifier leur égalité ?', choices: ['=', '==', '..'], answerIndex: 1, explanation: '= affecte une valeur, == compare l’égalité et .. assemble des textes.' },
    summary: 'Les opérateurs calculent, comparent ou combinent des valeurs. = affecte, == compare, et .. concatène du texte.',
    nextLessonId: 'conditions', nextLesson: 'La prochaine leçon utilise les résultats booléens pour choisir une action avec if.',
    sources: [{ label: 'Scripting : notions de Luau', url: 'https://create.roblox.com/docs/scripting' }, { label: 'Chaînes de caractères', url: 'https://create.roblox.com/docs/luau/strings' }]
  },
  {
    id: 'conditions', order: 6, phase: 'Premiers pas', title: 'Conditions',
    description: 'Fais choisir au programme un chemin selon l’état du joueur ou du jeu.',
    prerequisite: 'Avoir terminé le module 5 : Opérateurs.',
    objectives: ['Écrire des blocs if, elseif et else.', 'Combiner plusieurs tests avec and, or et not.'],
    explanations: [
      'Une condition teste une valeur logique. if exécute un bloc si le test est vrai ; elseif teste un autre cas ; else couvre les autres possibilités. Chaque structure se termine par end.',
      'En Luau, seules false et nil sont fausses dans une condition ; les nombres 0 et les textes vides restent vrais. Utilise des comparaisons explicites quand tu testes un score ou une quantité.'
    ],
    code: `local coins = 12 -- Le solde du joueur.
local cost = 10 -- Le prix de la potion.
if coins >= cost then -- Vérifie que le joueur peut payer.
    print("Tu peux acheter la potion") -- Cas vrai.
else
    print("Il te manque des pièces") -- Cas faux.
end`,
    lineByLine: [
      'Déclare le nombre de pièces disponible.',
      'Déclare le prix demandé.',
      'Teste si le solde est supérieur ou égal au coût.',
      'Affiche la confirmation lorsque le test est vrai.',
      'Introduit le chemin exécuté si le test est faux.',
      'Affiche une explication pour le cas où le solde est insuffisant.',
      'Ferme le bloc conditionnel.'
    ],
    exercise: { prompt: 'Écris une condition qui affiche « Niveau débloqué » si level atteint 5, sinon « Continue à jouer ». ', solution: `local level = 3
if level >= 5 then
    print("Niveau débloqué")
else
    print("Continue à jouer")
end` },
    quiz: { question: 'Quand le bloc else s’exécute-t-il ?', choices: ['Quand aucune condition précédente du if/elseif n’est vraie', 'Toujours avant if', 'Seulement quand le script se termine'], answerIndex: 0, explanation: 'else est le chemin de repli : il s’exécute lorsque le test if et tous les elseif précédents sont faux.' },
    summary: 'if, elseif et else choisissent un chemin. and, or et not permettent de composer les tests.',
    nextLessonId: 'boucles', nextLesson: 'Les boucles répètent une action ou parcourent plusieurs valeurs sans copier les mêmes lignes.',
    sources: [{ label: 'Contrôle du flux Luau', url: 'https://create.roblox.com/docs/luau/control-structures' }]
  },
  {
    id: 'boucles', order: 7, phase: 'Premiers pas', title: 'Boucles',
    description: 'Répète des actions proprement avec des boucles numériques et des boucles while.',
    prerequisite: 'Avoir terminé le module 6 : Conditions.',
    objectives: ['Répéter une action un nombre donné de fois avec for.', 'Éviter une boucle while qui ne peut jamais s’arrêter.'],
    explanations: [
      'Une boucle évite de recopier la même instruction. for i = debut, fin fait varier un compteur. while recommence tant que sa condition reste vraie ; il faut donc qu’une étape puisse rendre cette condition fausse.',
      'Dans Roblox, une boucle qui doit attendre utilise généralement task.wait() plutôt qu’une attente sans pause. Une boucle infinie sans yield peut bloquer le script. Les listes et leur parcours seront approfondis dans les modules sur les tables et les itérateurs.'
    ],
    code: `for round = 1, 3 do -- Répète trois fois.
    print("Manche", round) -- Affiche le numéro courant.
end
local countdown = 2 -- Initialise le compte à rebours.
while countdown > 0 do -- Continue tant qu’il reste du temps.
    print(countdown)
    countdown -= 1 -- Fait progresser vers l’arrêt.
end`,
    lineByLine: [
      'Démarre une boucle for avec round égal à 1, puis 2, puis 3.',
      'Affiche le numéro de la manche courante.',
      'Ferme la boucle for.',
      'Prépare une variable qui pourra changer au fil de la boucle.',
      'Teste si le compte à rebours est encore supérieur à zéro.',
      'Affiche la valeur courante pendant cette itération.',
      'Diminue le compteur afin que la condition devienne finalement fausse.',
      'Ferme la boucle while.'
    ],
    exercise: { prompt: 'Affiche les nombres de 1 à 5 avec une boucle for, puis fais un compte à rebours de 3 à 1 avec while.', solution: `for number = 1, 5 do
    print(number)
end
local countdown = 3
while countdown > 0 do
    print(countdown)
    countdown -= 1
end` },
    quiz: { question: 'Que faut-il prévoir dans une boucle while pour éviter qu’elle tourne sans fin ?', choices: ['Une instruction qui peut rendre sa condition fausse', 'Un nouveau nom de fonction à chaque tour', 'Une comparaison avec une chaîne de caractères'], answerIndex: 0, explanation: 'La condition doit pouvoir devenir fausse. Sinon la boucle ne s’arrête pas ; dans Roblox, une boucle longue doit aussi laisser le moteur reprendre la main si nécessaire.' },
    summary: 'for convient à un nombre de répétitions connu. while convient à une répétition conditionnelle ; fais toujours évoluer son état de sortie.',
    nextLessonId: 'fonctions', nextLesson: 'Tu vas rassembler des instructions dans des fonctions réutilisables.',
    sources: [{ label: 'Structures de contrôle', url: 'https://create.roblox.com/docs/luau/control-structures' }, { label: 'Bibliothèque task', url: 'https://create.roblox.com/docs/reference/engine/libraries/task' }]
  }
] satisfies TutorialLesson[]
