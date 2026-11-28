import type { TutorialLesson } from '../../../src/learning/types'

export const lessons = [
  {
    id: 'architecture-jeux', order: 26, phase: 'Construire un jeu', title: 'Architecture de jeux Roblox',
    description: 'Place chaque responsabilité au bon endroit et sépare l’état serveur, l’interface client et les fonctions partagées.',
    prerequisite: 'Avoir terminé les modules 1 à 25 : Luau, Studio, réseau et persistance.',
    objectives: ['Décrire les rôles du serveur, du client et des modules partagés.', 'Organiser les scripts selon leur responsabilité et leur visibilité.'],
    explanations: [
      'Le serveur gère les règles, l’état partagé et les validations. Le client gère les entrées locales et l’affichage. ReplicatedStorage contient des ressources visibles des deux côtés ; ServerScriptService et ServerStorage conservent du code et des ressources serveur.',
      'Un ModuleScript aide à découper le jeu en responsabilités cohérentes, comme inventaire, manches ou récompenses. Un module répliqué peut être lu par le client : n’y place pas de secrets et ne lui confie pas une décision d’autorité.'
    ],
    steps: ['Dans ServerScriptService, crée un dossier Modules puis un ModuleScript Rewards.', 'Dans Rewards, place la fonction serveur qui modifie les pièces.', 'Depuis un Script serveur frère, importe le module avec require.'],
    code: `-- ModuleScript ServerScriptService/Modules/Rewards
local Rewards = {} -- API publique du module serveur.
function Rewards.addCoins(player: Player, amount: number)
    local current = player:GetAttribute("Coins") or 0 -- État serveur actuel.
    player:SetAttribute("Coins", current + amount) -- Le serveur conserve l’autorité.
end
return Rewards -- Rend les méthodes disponibles aux Scripts qui l’exigent.
-- Client : affiche l’état reçu, mais ne décide pas du montant.`,
    lineByLine: [
      'Le commentaire indique l’emplacement serveur du ModuleScript.',
      'Crée la table des méthodes que le module expose.',
      'Déclare une fonction qui reçoit un joueur et un montant.',
      'Lit le solde connu du serveur.',
      'Modifie le solde depuis la logique serveur.',
      'Ferme la fonction de récompense.',
      'Renvoie la table à un Script serveur qui appelle require.',
      'Le client peut afficher la valeur répliquée, mais ne définit pas la récompense.'
    ],
    exercise: { prompt: 'Dessine l’arborescence d’un mini-jeu avec un script serveur, un contrôleur d’interface client, un module de règles partagé et un RemoteEvent. Pour chaque élément, explique quel côté peut le lire.', solution: `ServerScriptService
  Main.server.lua       -- démarre les règles côté serveur
  Modules/Rewards       -- logique privée de récompense
StarterGui
  HUD/Controller        -- interface côté client
ReplicatedStorage
  Remotes/RequestReward -- communication entre les côtés
-- Ne place ni secrets ni décisions d’autorité dans ReplicatedStorage.` },
    quiz: { question: 'Où doit se trouver la logique qui décide et attribue une récompense ?', choices: ['Dans un Script côté serveur', 'Dans un LocalScript uniquement', 'Dans un module répliqué dont le client choisit le montant'], answerIndex: 0, explanation: 'Le serveur contrôle les règles et l’état partagé. Le client peut demander une action et afficher son résultat.' },
    summary: 'Structure le projet autour des responsabilités : logique autoritaire côté serveur, interface côté client, ressources partagées sans secret.',
    nextLessonId: 'optimisation-jeux', nextLesson: 'Tu vas appliquer ces responsabilités tout en mesurant la charge du jeu.',
    sources: [{ label: 'Sécurité client-serveur', url: 'https://create.roblox.com/docs/scripting/security/client-server-boundary' }, { label: 'Réutiliser du code avec des ModuleScripts', url: 'https://create.roblox.com/docs/scripting/module' }]
  },
  {
    id: 'optimisation-jeux', order: 27, phase: 'Construire un jeu', title: 'Optimisation des jeux',
    description: 'Applique une démarche de mesure au client, au serveur, aux scripts, aux instances et à la réplication.',
    prerequisite: 'Avoir terminé les modules 15 et 26 : Optimisation et Architecture de jeux Roblox.',
    objectives: ['Reconnaître le coût d’un travail répété à chaque frame.', 'Remplacer un contrôle périodique inutile par des signaux quand c’est adapté.'],
    explanations: [
      'La performance d’un jeu dépend du calcul, de la mémoire, du chargement et du réseau. Une boucle reliée à un événement par frame peut déclencher du travail jusqu’à 60 fois par seconde ou davantage selon le contexte ; n’y mets que les mises à jour qui en ont réellement besoin.',
      'Commence par reproduire le problème et lire les outils de diagnostic comme Developer Console, Script Profiler et MicroProfiler. Les mises à jour basées sur un événement peuvent éviter de vérifier constamment un état qui change rarement. Puis mesure à nouveau sur des appareils et des scénarios représentatifs.'
    ],
    code: `local Players = game:GetService("Players") -- Service à observer.
local playerCount = #Players:GetPlayers() -- Mesure une fois au démarrage.
local function reportCount() -- Un seul endroit pour afficher l’état.
    print("Joueurs :", playerCount)
end
Players.PlayerAdded:Connect(function() -- Réagit quand l’état change.
    playerCount += 1
    reportCount()
end)
Players.PlayerRemoving:Connect(function() -- Pas besoin de le vérifier chaque frame.
    playerCount -= 1
    reportCount()
end)
reportCount() -- Affiche aussi l’état initial.`,
    lineByLine: [
      'Récupère le service Players.',
      'Lit le nombre de joueurs connectés au démarrage.',
      'Déclare un petit traitement réutilisable.',
      'Affiche le compteur courant.',
      'Ferme la fonction reportCount.',
      'S’abonne à l’événement qui signale une arrivée.',
      'Augmente le compteur lorsque l’état change.',
      'Affiche le nouveau résultat.',
      'Ferme le callback d’arrivée.',
      'S’abonne à l’événement de départ au lieu de sonder constamment.',
      'Diminue le compteur après un départ.',
      'Affiche le résultat actualisé.',
      'Ferme le callback de départ.',
      'Affiche le nombre initial.'
    ],
    exercise: { prompt: 'Dans MicroProfiler, observe ton expérience pendant une situation lente. Note le temps de frame et une zone coûteuse, change une seule chose, puis refais la même mesure.', solution: `-- Note les mêmes mesures avant et après.
-- Vérifie que le changement réduit le coût ciblé.
-- Rejoue le même scénario pour comparer équitablement.
-- Annule une modification qui améliore un chiffre mais brise le jeu.` },
    quiz: { question: 'Pourquoi préférer un événement à une boucle par frame quand une valeur change rarement ?', choices: ['Le code n’est exécuté que lorsque l’état change', 'Les événements suppriment tout coût de réseau', 'Une boucle par frame ne peut jamais s’exécuter'], answerIndex: 0, explanation: 'Un signal déclenche le traitement quand le fait observé change. Il évite un travail répété qui n’apporte pas de mise à jour nouvelle.' },
    summary: 'Mesure les coûts réels et évite le travail fréquent qui n’est pas nécessaire. Les événements et outils de profilage aident à cibler les changements.',
    nextLessonId: 'projets-complets', nextLesson: 'La dernière leçon transforme tout le parcours en projets terminés, testables et présentables.',
    sources: [{ label: 'Améliorer les performances', url: 'https://create.roblox.com/docs/performance-optimization/improve' }, { label: 'MicroProfiler', url: 'https://create.roblox.com/docs/performance-optimization/microprofiler/use-microprofiler' }]
  },
  {
    id: 'projets-complets', order: 28, phase: 'Construire un jeu', title: 'Projets complets',
    description: 'Choisis un projet, découpe-le en petites fonctionnalités et termine par un prototype jouable et vérifié.',
    prerequisite: 'Avoir terminé les modules 1 à 27. Reviens aux leçons liées quand tu bloques.',
    objectives: ['Transformer une idée en fonctionnalités testables.', 'Relier client, serveur, interface et données dans une architecture cohérente.'],
    explanations: [
      'Un projet complet commence par un objectif joueur clair, puis une version minimale qu’on peut tester. Ajoute une fonctionnalité à la fois et vérifie qui doit en être l’autorité : interface côté client, règles et récompenses côté serveur, stockage persistant avec une stratégie d’échec.',
      'Trois pistes sont proposées ci-dessous. Le mini-projet de code montre une collecte validée par le serveur. C’est un point de départ pédagogique : pour un vrai jeu, ajoute des tests multijoueurs, du chargement de données protégé, une interface, des limites de fréquence et des scénarios de reconnexion.'
    ],
    projects: [
      { title: 'Obby à checkpoints', description: 'Un parcours court où le joueur active des points de passage et termine une manche.', milestones: ['Construis départ, obstacles et arrivée dans Workspace.', 'Utilise des événements pour les checkpoints et la fin.', 'Ajoute une interface de progression côté client.', 'Teste les réapparitions et les contacts répétés.'] },
      { title: 'Chasse aux cristaux', description: 'Les joueurs explorent une carte, ramassent des objets et débloquent un petit inventaire.', milestones: ['Crée des objets à collecter et une règle de proximité côté serveur.', 'Affiche le total reçu dans une interface.', 'Ajoute une boutique avec prix vérifiés sur le serveur.', 'Sauvegarde la progression dans une expérience de test.'] },
      { title: 'Mini-aventure coopérative', description: 'Un objectif partagé, un compte à rebours et des récompenses vérifiées par le serveur.', milestones: ['Organise le code en modules serveur et interface client.', 'Synchronise les étapes avec des RemoteEvents.', 'Valide côté serveur chaque action et chaque récompense.', 'Ajoute une sauvegarde puis mesure le chargement et les performances.'] }
    ],
    steps: ['Écris en une phrase ce que le joueur doit pouvoir accomplir.', 'Dessine une version minimale de la carte et des interfaces.', 'Liste les données qui appartiennent au serveur et celles qui ne font qu’afficher.', 'Construis et vérifie chaque jalon avant d’ajouter le suivant.', 'Pour tester l’exemple, place un Script serveur sous une pièce de collecte ancrée dans Workspace.', 'Fais un test multijoueur, puis relis les leçons sur sécurité et données.'],
    code: `local Players = game:GetService("Players") -- Vérifie le personnage touchant.
local pickup = script.Parent :: BasePart -- Script placé sous une pièce ancrée.
local collected = false -- Un seul joueur peut prendre cet objet.
pickup.Touched:Connect(function(hit) -- Le serveur écoute le contact.
    if collected then return end -- Évite une double récompense.
    local character = hit:FindFirstAncestorOfClass("Model")
    if not character or not character:IsA("Model") then return end -- Vérifie le modèle.
    local player = Players:GetPlayerFromCharacter(character)
    if not player then return end -- Ignore les objets sans joueur.
    local root = character:FindFirstChild("HumanoidRootPart")
    if not root or not root:IsA("BasePart") then return end
    if (root.Position - pickup.Position).Magnitude > 10 then return end
    collected = true -- Valide la collecte après les contrôles.
    local coins = player:GetAttribute("Coins")
    if typeof(coins) ~= "number" then coins = 0 end -- Valide le solde.
    player:SetAttribute("Coins", coins + 1) -- Le serveur accorde une pièce.
    pickup:Destroy() -- Retire l’objet partagé du monde.
end)`,
    lineByLine: [
      'Récupère le service qui permet de vérifier qu’un personnage appartient à un joueur.',
      'Déclare l’objet physique qui contient le Script.',
      'Empêche plusieurs demandes de récolter le même objet.',
      'Connecte le serveur au signal de contact de la pièce.',
      'Refuse une collecte déjà attribuée.',
      'Cherche le modèle qui contient le membre ayant touché la pièce.',
      'Ignore la pièce si elle ne se trouve pas dans un modèle.',
      'Récupère le Player correspondant au modèle.',
      'Ignore les objets qui ne sont pas un personnage de joueur.',
      'Cherche la pièce centrale du personnage.',
      'Vérifie sa présence et sa classe.',
      'Vérifie la proximité côté serveur avant toute récompense.',
      'Marque l’objet pris après avoir validé les critères.',
      'Lit le solde serveur actuel.',
      'Remplace une absence ou une donnée mal formée par le solde initial.',
      'Attribue la récompense depuis le serveur.',
      'Détruit la pièce de collecte pour tous les joueurs.',
      'Ferme le callback connecté au signal.'
    ],
    exercise: { prompt: 'Termine une des trois pistes proposées. Ajoute un écran d’accueil, une condition de victoire, un bouton de recommencement et un test à deux joueurs. Note les bugs trouvés et comment tu les as reproduits.', solution: `-- Exemple de plan pour la chasse aux cristaux :
-- 1. Construire une carte et placer trois cristaux.
-- 2. Valider le joueur et la proximité côté serveur.
-- 3. Incrémenter un total serveur, puis actualiser le HUD.
-- 4. Ajouter une boutique dont le serveur fixe les prix.
-- 5. Tester en équipe, reconnecter, puis vérifier les données.` },
    quiz: { question: 'Quel est le meilleur premier jalon pour un projet débutant ?', choices: ['Une version minimale jouable avec un objectif clair', 'Une grande carte avant toute mécanique', 'Une sauvegarde de données avant de définir les règles'], answerIndex: 0, explanation: 'Une version minimale permet de tester le cœur du jeu tôt. Tu peux ensuite ajouter et vérifier les systèmes un par un.' },
    summary: 'Un projet terminé est découpé en jalons, testé et construit autour d’un objectif joueur. Le serveur valide les règles, le client présente l’expérience.',
    nextLessonId: null, nextLesson: 'Parcours terminé : choisis un projet, construis une version jouable, puis améliore-la à partir des retours et des mesures.',
    sources: [{ label: 'Tutoriels de scripting Roblox', url: 'https://create.roblox.com/docs/tutorials/fundamentals/coding-1/create-a-script' }, { label: 'Sécurité client-serveur', url: 'https://create.roblox.com/docs/scripting/security/client-server-boundary' }, { label: 'Données persistantes', url: 'https://create.roblox.com/docs/cloud-services/data-stores' }]
  }
] satisfies TutorialLesson[]
