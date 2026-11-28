import type { TutorialLesson } from '../../../src/learning/types'

export const lessons = [
  {
    id: 'remote-events', order: 22, phase: 'Client, serveur et données', title: 'RemoteEvents',
    description: 'Envoie une demande asynchrone entre le client et le serveur avec un RemoteEvent.',
    prerequisite: 'Avoir terminé les modules 1 à 21 : Luau, Studio, événements et interfaces.',
    objectives: ['Distinguer FireServer, OnServerEvent et FireClient.', 'Traiter la demande côté serveur après validation.'],
    explanations: [
      'Un RemoteEvent transporte un message sans attendre une réponse. Le client peut appeler FireServer ; le serveur reçoit la demande dans OnServerEvent et reçoit automatiquement le Player en premier argument.',
      'Le serveur doit décider de l’effet du message. Place le RemoteEvent dans un conteneur visible par les deux côtés, souvent ReplicatedStorage. Dans cet exemple, le serveur vérifie le nom, la présence de la pièce et la proximité avant de modifier le solde.'
    ],
    steps: ['Crée ReplicatedStorage/Remotes/CollectRequest comme RemoteEvent.', 'Crée une pièce ancrée nommée BlueGem dans Workspace.', 'Depuis un LocalScript, la demande de test est CollectRequest:FireServer("BlueGem").', 'Place le code suivant dans un Script sous ServerScriptService.'],
    code: `local Players = game:GetService("Players") -- Récupère le service des joueurs.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local remotes = ReplicatedStorage:WaitForChild("Remotes") -- Dossier partagé.
local collectRequest = remotes:WaitForChild("CollectRequest") :: RemoteEvent
local gem = workspace:WaitForChild("BlueGem") :: BasePart -- L’objet attendu côté serveur.
collectRequest.OnServerEvent:Connect(function(player, itemName) -- Player est fourni par Roblox.
    if typeof(itemName) ~= "string" or itemName ~= gem.Name then return end
    if not gem.Parent then return end -- La gemme a peut-être déjà été prise.
    local character = player.Character -- Le serveur lit le personnage actuel.
    local root = character and character:FindFirstChild("HumanoidRootPart")
    if not root or not root:IsA("BasePart") then return end
    if (root.Position - gem.Position).Magnitude > 10 then return end -- Vérifie la proximité.
    local coins = player:GetAttribute("Coins") -- Le solde est lu côté serveur.
    if typeof(coins) ~= "number" then coins = 0 end -- Utilise une valeur valide.
    player:SetAttribute("Coins", coins + 1) -- Le serveur décide la récompense.
    collectRequest:FireClient(player, "Cristal collecté") -- Informe ce joueur.
    gem:Destroy() -- Le serveur retire l’objet partagé.
end)`,
    lineByLine: [
      'Récupère Players pour les informations de joueurs.',
      'Récupère ReplicatedStorage, visible des scripts côté serveur et côté client.',
      'Attend le dossier partagé de RemoteEvents.',
      'Récupère le RemoteEvent et précise son type attendu.',
      'Attend la pièce que ce serveur autorise à collecter.',
      'Connecte le serveur aux demandes ; Roblox transmet player en premier.',
      'Refuse une valeur d’un type inattendu ou un autre nom d’objet.',
      'Refuse une gemme déjà retirée du monde.',
      'Lit le personnage courant du joueur côté serveur.',
      'Cherche le point de référence du personnage.',
      'Vérifie que la référence existe et qu’elle est une pièce physique.',
      'Refuse une demande si le personnage est trop loin de la gemme.',
      'Récupère le solde conservé sur le Player côté serveur.',
      'Remplace une absence ou une valeur mal formée par le solde initial.',
      'Le serveur incrémente lui-même le solde au lieu de croire une récompense annoncée par le client.',
      'FireClient envoie un message à ce joueur sans attendre de retour.',
      'Retire la gemme du monde après la validation.',
      'Ferme le callback du RemoteEvent.'
    ],
    additionalExamples: [{
      label: 'Dans un LocalScript — envoyer une demande et recevoir le message',
      code: `local ReplicatedStorage = game:GetService("ReplicatedStorage") -- Code client.
local remotes = ReplicatedStorage:WaitForChild("Remotes")
local collectRequest = remotes:WaitForChild("CollectRequest") :: RemoteEvent
collectRequest.OnClientEvent:Connect(function(message) -- Écoute FireClient.
    print(message) -- Affiche la réponse visuelle dans Output.
end)
collectRequest:FireServer("BlueGem") -- Envoie seulement une demande.`,
      lineByLine: [
        'Récupère ReplicatedStorage depuis le LocalScript.',
        'Attend le dossier de communications répliqué au client.',
        'Récupère le RemoteEvent connu des deux côtés.',
        'Connecte une fonction au signal reçu du serveur.',
        'Affiche le texte transmis par FireClient.',
        'Ferme la fonction reliée au signal.',
        'Envoie un identifiant au serveur ; cette demande ne garantit pas une récompense.'
      ]
    }],
    exercise: { prompt: 'Ajoute une limite de fréquence côté serveur afin qu’un joueur ne puisse pas envoyer plus d’une demande par seconde. Vérifie la distance à la pièce avant toute récompense.', solution: `local lastRequest = {}
collectRequest.OnServerEvent:Connect(function(player, itemName)
    local now = os.clock()
    if now - (lastRequest[player] or 0) < 1 then return end
    lastRequest[player] = now
    -- Vérifie ensuite itemName, personnage, distance et état de la gemme.
end)` },
    quiz: { question: 'Quel argument OnServerEvent reçoit-il automatiquement en premier ?', choices: ['Le Player qui a envoyé la demande', 'Le nom du RemoteEvent', 'Le script client appelant'], answerIndex: 0, explanation: 'Roblox transmet au serveur l’objet Player qui a envoyé FireServer en premier argument de OnServerEvent.' },
    summary: 'RemoteEvent transporte une demande ou une notification sans retour synchrone. Le serveur valide les données et applique les changements partagés.',
    nextLessonId: 'remote-functions', nextLesson: 'Quand le client a réellement besoin d’une réponse, RemoteFunction peut renvoyer une valeur, avec quelques précautions.',
    sources: [{ label: 'RemoteEvents et callbacks', url: 'https://create.roblox.com/docs/scripting/events/remote' }, { label: 'Sécuriser la frontière client-serveur', url: 'https://create.roblox.com/docs/scripting/security/client-server-boundary' }]
  },
  {
    id: 'remote-functions', order: 23, phase: 'Client, serveur et données', title: 'RemoteFunctions',
    description: 'Demande une valeur au serveur avec une RemoteFunction et comprends pourquoi l’appel peut attendre.',
    prerequisite: 'Avoir terminé le module 22 : RemoteEvents.',
    objectives: ['Associer InvokeServer à OnServerInvoke.', 'Choisir RemoteFunction uniquement quand un retour est nécessaire.'],
    explanations: [
      'Une RemoteFunction fournit un aller-retour : le client appelle InvokeServer et le serveur traite la demande dans OnServerInvoke. Le client attend le résultat avant de continuer.',
      'Cette attente peut durer si le traitement tarde ou échoue. Utilise RemoteEvent lorsque tu n’as pas besoin d’une réponse immédiate. N’utilise pas un appel client-serveur pour laisser le client décider d’une valeur importante ; le serveur calcule ou vérifie le résultat.'
    ],
    steps: ['Crée une RemoteFunction nommée GetCoins dans ReplicatedStorage/Remotes.', 'Place le premier exemple dans un Script serveur.', 'Place le second exemple dans un LocalScript et observe qu’il attend le résultat.'],
    code: `local ReplicatedStorage = game:GetService("ReplicatedStorage") -- Script serveur.
local remotes = ReplicatedStorage:WaitForChild("Remotes")
local getCoins = remotes:WaitForChild("GetCoins") :: RemoteFunction
getCoins.OnServerInvoke = function(player) -- Roblox transmet le joueur appelant.
    return player:GetAttribute("Coins") or 0 -- Lit une valeur connue du serveur.
end`,
    lineByLine: [
      'Récupère ReplicatedStorage depuis un Script côté serveur.',
      'Attend le dossier qui contient les communications partagées.',
      'Attend GetCoins et précise le type d’objet attendu.',
      'Définit la fonction serveur appelée par InvokeServer.',
      'Renvoie le solde connu par le serveur, avec zéro comme valeur initiale.',
      'Ferme le callback du serveur.'
    ],
    additionalExamples: [{
      label: 'Dans un LocalScript — demander le solde',
      code: `local ReplicatedStorage = game:GetService("ReplicatedStorage") -- Code client.
local remotes = ReplicatedStorage:WaitForChild("Remotes")
local getCoins = remotes:WaitForChild("GetCoins") :: RemoteFunction
local success, coins = pcall(function() -- Protège l’appel réseau.
    return getCoins:InvokeServer() -- Attend la réponse serveur.
end)
if success then print("Pièces :", coins) else warn(coins) end`,
      lineByLine: [
        'Récupère le dossier partagé depuis le LocalScript.',
        'Attend le dossier Remotes répliqué au client.',
        'Récupère la RemoteFunction GetCoins.',
        'pcall renvoie un état de réussite même si l’appel échoue.',
        'InvokeServer demande le résultat et attend la réponse du serveur.',
        'Ferme la fonction donnée à pcall.',
        'Affiche le solde reçu ou le détail d’une erreur.'
      ]
    }],
    exercise: { prompt: 'Crée une RemoteFunction qui renvoie au client le nombre de pièces du joueur. Gère le résultat avec pcall et affiche une erreur lisible si l’appel échoue.', solution: `getCoins.OnServerInvoke = function(player)
    return player:GetAttribute("Coins") or 0
end
local success, result = pcall(function()
    return getCoins:InvokeServer()
end)
if success then
    print("Pièces :", result)
else
    warn("Impossible de lire les pièces :", result)
end` },
    quiz: { question: 'Que fait l’appelant lorsqu’il exécute InvokeServer ?', choices: ['Il attend la réponse de la fonction serveur', 'Il envoie un événement sans attendre', 'Il exécute le code directement sur le serveur sans réseau'], answerIndex: 0, explanation: 'InvokeServer est un appel synchrone et suspend l’appelant jusqu’au retour de OnServerInvoke ou à une erreur.' },
    summary: 'RemoteFunction sert à obtenir une réponse immédiate du serveur. Comme son appel attend, préfère RemoteEvent si aucun résultat n’est requis.',
    nextLessonId: 'securite-serveur', nextLesson: 'Dans la leçon suivante, tu vas vérifier les demandes du client avant toute action importante.',
    sources: [{ label: 'RemoteFunction : OnServerInvoke', url: 'https://create.roblox.com/docs/reference/engine/classes/RemoteFunction/OnServerInvoke' }, { label: 'RemoteEvents et callbacks', url: 'https://create.roblox.com/docs/scripting/events/remote' }]
  },
  {
    id: 'securite-serveur', order: 24, phase: 'Client, serveur et données', title: 'Sécurité serveur',
    description: 'Traite chaque demande client comme une donnée non fiable et garde les règles décisives sur le serveur.',
    prerequisite: 'Avoir terminé les modules 22 et 23 : RemoteEvents et RemoteFunctions.',
    objectives: ['Valider le type, la valeur, le solde et la fréquence d’une demande.', 'Garder prix, récompenses et progression dans une logique serveur.'],
    explanations: [
      'Un client modifié peut envoyer des valeurs inventées, répéter une requête ou appeler un RemoteEvent à une fréquence élevée. Le serveur valide donc le type, les permissions, l’état actuel du joueur, la distance pertinente et la fréquence.',
      'Ne demande pas au client combien de pièces dépenser ou combien de dégâts appliquer. Le serveur conserve les prix de référence et calcule le coût lui-même. Une limite côté client améliore l’interface, mais seule une limite côté serveur aide à protéger les règles. Pour les mouvements physiques, une distance seule ne suffit pas toujours : les systèmes sensibles doivent aussi tenir compte de la propriété réseau et vérifier la légitimité des déplacements.'
    ],
    steps: ['Crée un RemoteEvent BuyRequest dans ReplicatedStorage/Remotes.', 'Ajoute un attribut Coins de départ au joueur côté serveur pour l’exercice.', 'Le client envoie seulement un identifiant d’objet, par exemple "Potion".'],
    code: `local prices = {Potion = 10} -- Le serveur définit les prix autorisés.
local lastRequest = {} -- Mémorise la dernière demande de chaque joueur.
buyRequest.OnServerEvent:Connect(function(player, itemId)
    if typeof(itemId) ~= "string" or #itemId > 30 then return end -- Valide la forme.
    local price = prices[itemId] -- Ignore tout objet inconnu.
    if not price then return end
    local now = os.clock() -- Limite la fréquence côté serveur.
    if now - (lastRequest[player] or 0) < 1 then return end
    lastRequest[player] = now
    local coins = player:GetAttribute("Coins") -- Lit le solde détenu par le serveur.
    if typeof(coins) ~= "number" or coins < price then return end
    player:SetAttribute("Coins", coins - price) -- Calcule le prix côté serveur.
    -- Le serveur ajoute Potion à l’inventaire après cette validation.
end)`,
    lineByLine: [
      'Seul l’identifiant Potion est autorisé et son prix est fixé côté serveur.',
      'Crée une table de délais indexée par joueur.',
      'Traite chaque demande reçue par le serveur.',
      'Refuse les données d’un type inattendu ou un texte excessivement long.',
      'Cherche le prix autorisé avec l’identifiant fourni.',
      'Refuse un identifiant qui n’existe pas dans le catalogue serveur.',
      'Ferme cette vérification.',
      'Lit une horloge côté serveur pour contrôler la cadence.',
      'Refuse une demande trop proche de la dernière demande.',
      'Enregistre l’heure de la demande acceptée.',
      'Récupère le solde sur le Player côté serveur.',
      'Refuse une valeur mal formée ou un solde inférieur au prix.',
      'Déduit du solde la valeur de référence calculée sur le serveur.',
      'Le serveur peut maintenant donner l’objet, sans demander au client de le créer.'
    ],
    exercise: { prompt: 'Ajoute une vérification de proximité avant un achat en boutique. Refuse l’achat si le personnage est absent ou éloigné du vendeur.', solution: `local character = player.Character
local root = character and character:FindFirstChild("HumanoidRootPart")
if not root or not root:IsA("BasePart") then return end
if (root.Position - shopPart.Position).Magnitude > 12 then return end
-- Vérifie ensuite le solde, puis modifie inventaire et pièces côté serveur.` },
    quiz: { question: 'Pourquoi le serveur doit-il calculer lui-même le prix d’un objet ?', choices: ['Le client peut modifier le montant qu’il envoie', 'Le serveur ne peut pas lire les nombres', 'Le prix doit rester invisible dans Output'], answerIndex: 0, explanation: 'Les valeurs reçues du client sont manipulables. Le serveur doit utiliser son propre catalogue et vérifier que le joueur peut effectuer l’achat.' },
    summary: 'Le client demande ; le serveur vérifie les données, le contexte et la fréquence, puis met à jour l’état autoritaire.',
    nextLessonId: 'datastore-service', nextLesson: 'La leçon suivante conserve des données entre les sessions avec DataStoreService.',
    sources: [{ label: 'Sécuriser la frontière client-serveur', url: 'https://create.roblox.com/docs/scripting/security/client-server-boundary' }, { label: 'Tactiques de sécurité', url: 'https://create.roblox.com/docs/scripting/security/security-tactics' }]
  },
  {
    id: 'datastore-service', order: 25, phase: 'Client, serveur et données', title: 'DataStoreService',
    description: 'Charge et sauvegarde une donnée persistante avec les services de stockage du serveur.',
    prerequisite: 'Avoir terminé le module 24 : Sécurité serveur.',
    objectives: ['Accéder à un DataStore uniquement côté serveur.', 'Encadrer les appels réseau avec pcall et valider les données chargées.'],
    explanations: [
      'DataStoreService conserve des données entre plusieurs sessions et serveurs d’une même expérience. Seuls les scripts côté serveur peuvent l’utiliser. Les opérations réseau peuvent échouer ; protège-les avec pcall et prévois une valeur de départ.',
      'Les appels de DataStore ont des limites de débit. Pour un test Studio, l’accès aux services API doit être activé et il vaut mieux utiliser une expérience de test séparée pour éviter de toucher aux données de production. Un vrai système demande aussi une stratégie de conflits de session, des sauvegardes régulières, une fermeture serveur protégée et une validation du schéma.'
    ],
    steps: ['Place le code dans un Script de ServerScriptService.', 'Pour les essais locaux, publie une expérience de test séparée.', 'Active l’accès aux services API uniquement sur cette expérience de test dans les paramètres de sécurité.'],
    code: `local DataStoreService = game:GetService("DataStoreService") -- Service de données.
local Players = game:GetService("Players") -- Cycle de vie des joueurs.
local coinsStore = DataStoreService:GetDataStore("PlayerCoins_v1") -- Nom stable du magasin.
local function saveCoins(player: Player)
    local coins = player:GetAttribute("Coins") -- Lit l’état serveur.
    if typeof(coins) ~= "number" then -- Refuse une valeur mal formée.
        warn("Solde invalide", player.UserId)
        return
    end
    local success, result = pcall(function() -- Les appels peuvent échouer.
        coinsStore:SetAsync("Player_" .. player.UserId, {coins = coins})
    end)
    if not success then warn("Échec de sauvegarde :", result) end
end
Players.PlayerRemoving:Connect(saveCoins) -- Sauvegarde quand le joueur part.`,
    lineByLine: [
      'Récupère le service de stockage persistant.',
      'Récupère le service des joueurs.',
      'Ouvre un magasin versionné ; un petit ensemble de magasins aux noms stables est préférable.',
      'Déclare la fonction de sauvegarde pour un Player.',
      'Lit le solde géré côté serveur.',
      'Vérifie que le solde a bien le type attendu.',
      'Signale un état invalide au lieu de l’écrire.',
      'Arrête cette sauvegarde si la valeur est invalide.',
      'Ferme le test de validation.',
      'pcall protège l’opération de réseau contre une erreur ou une indisponibilité.',
      'Enregistre une table sous une clé fondée sur l’identifiant stable du joueur.',
      'Ferme la fonction passée à pcall.',
      'Affiche un avertissement quand l’enregistrement échoue.',
      'Ferme la fonction saveCoins.',
      'Relie la sauvegarde à l’événement de départ.'
    ],
    exercise: { prompt: 'Écris la fonction de chargement correspondante avec GetAsync. Si l’appel échoue, affiche un avertissement ; si aucune donnée valide n’existe, initialise le joueur à zéro.', solution: `local function loadCoins(player: Player)
    local success, data = pcall(function()
        return coinsStore:GetAsync("Player_" .. player.UserId)
    end)
    if not success then
        warn("Échec du chargement :", data)
        return
    end
    local coins = 0
    if typeof(data) == "table" and typeof(data.coins) == "number" then
        coins = data.coins
    end
    player:SetAttribute("Coins", coins)
end
Players.PlayerAdded:Connect(loadCoins)` },
    quiz: { question: 'Où un script doit-il appeler DataStoreService:GetDataStore et les méthodes de stockage ?', choices: ['Dans un Script côté serveur', 'Dans une interface locale seulement', 'Dans un module répliqué exécuté uniquement par le client'], answerIndex: 0, explanation: 'Les DataStores sont accessibles aux Scripts côté serveur, pas aux LocalScripts client.' },
    summary: 'DataStoreService persiste les données côté serveur. Les requêtes peuvent échouer : protège-les, vérifie les données et teste sur une expérience séparée.',
    nextLessonId: 'architecture-jeux', nextLesson: 'Tu as vu le réseau et la persistance ; la prochaine leçon les replace dans l’architecture d’un jeu complet.',
    sources: [{ label: 'Data stores', url: 'https://create.roblox.com/docs/cloud-services/data-stores' }, { label: 'Bonnes pratiques DataStore', url: 'https://create.roblox.com/docs/cloud-services/data-stores/best-practices' }]
  }
] satisfies TutorialLesson[]
