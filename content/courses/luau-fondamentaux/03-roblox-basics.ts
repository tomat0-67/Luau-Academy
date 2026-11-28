import type { TutorialLesson } from '../../../src/learning/types'

export const lessons = [
  {
    id: 'introduction-studio', order: 16, phase: 'Découvrir Roblox Studio', title: 'Introduction à Roblox Studio',
    description: 'Repère les panneaux utiles de Studio et crée un premier script dans un emplacement adapté.',
    prerequisite: 'Avoir terminé les modules 1 à 15 : bases de programmation et outils de Luau.',
    objectives: ['Identifier Explorer, Properties, Output et la vue 3D.', 'Lancer et arrêter une session de test.'],
    explanations: [
      'Roblox Studio est l’environnement de création des expériences Roblox. Explorer affiche les objets du DataModel sous forme d’arbre ; Properties montre les réglages de l’objet sélectionné ; Output affiche les messages et erreurs des scripts.',
      'Un Script serveur peut être placé dans ServerScriptService. Appuie sur Play pour lancer un test et Stop pour le terminer. Le code d’un Script s’exécute dans un contexte différent d’un LocalScript, qui sert souvent aux entrées du joueur et à l’interface.'
    ],
    steps: ['Ouvre une expérience de test dans Roblox Studio.', 'Dans Explorer, ajoute un Script sous ServerScriptService.', 'Ouvre Output puis clique sur Play.', 'Observe le message, puis clique sur Stop.'],
    code: `-- Ce Script s’exécute sur le serveur.
print("Le serveur démarre le test")
warn("Les avertissements apparaissent aussi dans Output")`,
    lineByLine: [
      'Le commentaire rappelle que l’emplacement du Script détermine son contexte d’exécution.',
      'Affiche un message d’information dans Output.',
      'Affiche un avertissement de test dans Output.'
    ],
    exercise: { prompt: 'Crée un Script nommé FirstScript dans ServerScriptService. Affiche ton prénom dans Output et vérifie le message en lançant Play.', solution: `print("Bonjour, Alex !") -- Remplace Alex par ton prénom.` },
    quiz: { question: 'Quel panneau permet de lire les print et les erreurs pendant un test ?', choices: ['Output', 'Properties', 'Toolbox'], answerIndex: 0, explanation: 'Output affiche les messages produits par print, warn et les erreurs des scripts.' },
    summary: 'Explorer montre la hiérarchie, Properties les réglages, Output les messages. Utilise Play et Stop pour tester un script.',
    nextLessonId: 'instances', nextLesson: 'Dans la prochaine leçon, tu manipuleras les objets du jeu appelés Instances.',
    sources: [{ label: 'Explorer l’interface de Studio', url: 'https://create.roblox.com/docs/tutorials/curriculums/studio/explore-ui' }, { label: 'Vue d’ensemble de Studio', url: 'https://create.roblox.com/docs/studio/overview' }]
  },
  {
    id: 'instances', order: 17, phase: 'Découvrir Roblox Studio', title: 'Instances',
    description: 'Comprends l’arbre d’objets Roblox et crée une pièce avec Instance.new.',
    prerequisite: 'Avoir terminé le module 16 : Introduction à Roblox Studio.',
    objectives: ['Définir une Instance comme objet du DataModel.', 'Créer, configurer, placer et détruire une Part.'],
    explanations: [
      'Une Instance est un objet du DataModel : une Part, un modèle, un service ou un script sont des exemples d’instances. Les objets sont organisés par relations Parent et enfant.',
      'Instance.new crée un objet, mais il n’apparaît pas nécessairement dans le monde avant d’avoir un parent. Configure ses propriétés avant de définir Parent. Quand il n’est plus nécessaire, Destroy le retire avec ses enfants et ses connexions.'
    ],
    code: `local part = Instance.new("Part") -- Crée une nouvelle pièce.
part.Name = "PracticeBlock" -- Donne un nom facile à retrouver.
part.Anchored = true -- Empêche la gravité de la faire tomber.
part.Position = Vector3.new(0, 5, 0) -- La place au-dessus de l’origine.
part.Parent = workspace -- L’ajoute au monde visible.
-- Quand elle n’est plus utile : part:Destroy()`,
    lineByLine: [
      'Instance.new construit un objet de classe Part.',
      'Name facilite l’identification de l’objet dans Explorer.',
      'Anchored maintient la pièce en place pendant la simulation physique.',
      'Vector3.new fournit les coordonnées X, Y et Z.',
      'Parent rattache la pièce à Workspace pour la placer dans le monde.',
      'Destroy supprime proprement l’objet quand le jeu n’en a plus besoin.'
    ],
    exercise: { prompt: 'Crée un Part ancré nommé Checkpoint, place-le à (0, 3, 0), puis vérifie qu’il apparaît dans Workspace.', solution: `local checkpoint = Instance.new("Part")
checkpoint.Name = "Checkpoint"
checkpoint.Anchored = true
checkpoint.Position = Vector3.new(0, 3, 0)
checkpoint.Parent = workspace` },
    quiz: { question: 'Quelle propriété rattache une Instance à l’arbre du jeu ?', choices: ['Parent', 'Anchored', 'Position'], answerIndex: 0, explanation: 'Parent place l’objet dans l’arbre hiérarchique du DataModel. Une Part doit être descendante de Workspace pour apparaître dans le monde 3D.' },
    summary: 'Instance.new crée un objet, ses propriétés le configurent, Parent le place dans l’arbre et Destroy le retire.',
    nextLessonId: 'workspace', nextLesson: 'Tu vas observer le rôle particulier de Workspace dans le monde 3D.',
    sources: [{ label: 'Classe Instance', url: 'https://create.roblox.com/docs/reference/engine/classes/Instance' }, { label: 'Propriétés dans Studio', url: 'https://create.roblox.com/docs/studio/properties' }]
  },
  {
    id: 'workspace', order: 18, phase: 'Découvrir Roblox Studio', title: 'Workspace',
    description: 'Découvre le service qui contient les objets actifs du monde 3D et accède à une pièce par son nom.',
    prerequisite: 'Avoir terminé le module 17 : Instances.',
    objectives: ['Situer Workspace dans le DataModel.', 'Récupérer un service et attendre un objet enfant.'],
    explanations: [
      'Workspace contient notamment les objets 3D qui doivent être rendus et participer au monde. game est la racine du DataModel ; game:GetService("Workspace") fournit une référence au service.',
      'WaitForChild attend qu’un enfant nommé soit disponible. Cette méthode est particulièrement utile quand la réplication peut prendre du temps côté client. Le nom doit correspondre exactement à celui visible dans Explorer.'
    ],
    steps: ['Dans Workspace, crée une Part et nomme-la PracticePart.', 'Ajoute un Script sous ServerScriptService.', 'Lance le script et vérifie la couleur de la pièce.'],
    code: `local Workspace = game:GetService("Workspace") -- Récupère le service du monde.
local part = Workspace:WaitForChild("PracticePart") :: BasePart -- Attend la Part nommée.
part.Anchored = true -- La maintient immobile.
part.Color = Color3.fromRGB(120, 80, 255) -- Change sa couleur.`,
    lineByLine: [
      'Demande au DataModel le service Workspace.',
      'Attend PracticePart et indique à l’analyseur que cette Instance est une BasePart.',
      'Ancre la pièce pour qu’elle ne tombe pas.',
      'Color3.fromRGB construit une couleur à partir de trois composantes.'
    ],
    exercise: { prompt: 'Crée une pièce dans Workspace nommée Goal. Récupère-la dans un Script serveur et règle sa transparence à 0.25.', solution: `local Workspace = game:GetService("Workspace")
local goal = Workspace:WaitForChild("Goal")
goal.Transparency = 0.25` },
    quiz: { question: 'Quel est le rôle principal de Workspace ?', choices: ['Contenir les objets actifs du monde 3D', 'Stocker les préférences de l’éditeur', 'Héberger uniquement les scripts privés du serveur'], answerIndex: 0, explanation: 'Workspace contient les objets que le moteur place dans le monde 3D, tels que les pièces, modèles et terrains.' },
    summary: 'Workspace est le service qui contient le monde 3D. GetService récupère un service ; WaitForChild attend un objet nommé.',
    nextLessonId: 'players', nextLesson: 'La prochaine leçon réagit à l’arrivée et au départ des joueurs.',
    sources: [{ label: 'Workspace', url: 'https://create.roblox.com/docs/workspace' }, { label: 'DataModel', url: 'https://create.roblox.com/docs/projects/data-model' }]
  },
  {
    id: 'players', order: 19, phase: 'Découvrir Roblox Studio', title: 'Players',
    description: 'Écoute les événements d’arrivée et de départ pour suivre le cycle de vie des joueurs.',
    prerequisite: 'Avoir terminé le module 18 : Workspace.',
    objectives: ['Récupérer le service Players.', 'Gérer les événements PlayerAdded et PlayerRemoving.'],
    explanations: [
      'Players est le service qui contient les joueurs actuellement connectés au serveur. PlayerAdded fournit l’objet Player qui vient de rejoindre ; PlayerRemoving signale qu’un joueur est sur le point de partir.',
      'Pour couvrir aussi les joueurs déjà présents quand un Script démarre, définis une fonction de traitement, connecte PlayerAdded, puis parcours Players:GetPlayers(). Un Player n’est pas son personnage : CharacterAdded et CharacterRemoving suivent le cycle de vie du personnage.'
    ],
    code: `local Players = game:GetService("Players") -- Récupère le service des joueurs.
local function welcome(player: Player) -- Traite un joueur.
    print("Bienvenue, " .. player.Name) -- Affiche son nom.
end
Players.PlayerAdded:Connect(welcome) -- Écoute les prochaines arrivées.
for _, player in Players:GetPlayers() do -- Traite aussi les présents.
    welcome(player)
end
Players.PlayerRemoving:Connect(function(player) -- Écoute les départs.
    print(player.Name .. " quitte la partie")
end)`,
    lineByLine: [
      'Récupère le service qui gère les joueurs connectés.',
      'Déclare une fonction qui reçoit un objet Player.',
      'Affiche le nom associé à ce Player.',
      'Ferme la fonction welcome.',
      'Connecte le traitement aux prochaines arrivées.',
      'Parcourt les joueurs présents au moment où ce Script s’exécute.',
      'Réutilise la fonction welcome pour ne pas dupliquer son comportement.',
      'Ferme la boucle des joueurs présents.',
      'Connecte une fonction anonyme à l’événement de départ.',
      'Affiche un message quand un joueur quitte le serveur.',
      'Ferme le callback du départ.'
    ],
    exercise: { prompt: 'Ajoute un message dans Output quand un joueur quitte. Puis, dans un second traitement, utilise CharacterAdded pour afficher quand son personnage apparaît.', solution: `Players.PlayerRemoving:Connect(function(player)
    print(player.Name .. " est parti")
end)
Players.PlayerAdded:Connect(function(player)
    player.CharacterAdded:Connect(function(character)
        print(character.Name .. " apparaît")
    end)
end)` },
    quiz: { question: 'Quel événement signale qu’un nouveau Player rejoint le serveur ?', choices: ['Players.PlayerAdded', 'Workspace.ChildRemoved', 'Players.PlayerRemoving'], answerIndex: 0, explanation: 'PlayerAdded se déclenche quand un objet Player rejoint le service Players. CharacterAdded concerne l’apparition d’un personnage.' },
    summary: 'Players expose les joueurs connectés. PlayerAdded et PlayerRemoving suivent le joueur ; CharacterAdded suit son personnage.',
    nextLessonId: 'evenements', nextLesson: 'Les signaux Roblox permettent de réagir à des contacts et à d’autres actions du jeu.',
    sources: [{ label: 'Players et cycle de vie', url: 'https://create.roblox.com/docs/players' }, { label: 'Référence du service Players', url: 'https://create.roblox.com/docs/reference/engine/classes/Players' }]
  },
  {
    id: 'evenements', order: 20, phase: 'Découvrir Roblox Studio', title: 'Événements',
    description: 'Connecte une fonction à un signal Roblox et empêche un contact répété de déclencher trop d’actions.',
    prerequisite: 'Avoir terminé le module 19 : Players.',
    objectives: ['Réagir à un signal avec Connect.', 'Reconnaître les déclenchements répétés de Touched et ajouter une protection simple.'],
    explanations: [
      'Un événement ou signal indique qu’une action vient d’avoir lieu. Connect relie une fonction au signal ; la fonction reçoit souvent des informations sur l’événement, comme la pièce qui a touché un objet.',
      'Touched peut se déclencher plusieurs fois pendant un même contact, car différentes pièces du personnage peuvent toucher la pièce. Un debounce est un état qui limite les activations répétées. Pour un vrai système de jeu, valide aussi le personnage et la fréquence côté serveur.'
    ],
    steps: ['Crée une Part ancrée dans Workspace et nomme-la Trap.', 'Ajoute un Script comme enfant de Trap.', 'Colle le code et lance Play pour toucher la pièce.'],
    code: `local trap = script.Parent :: BasePart -- La pièce qui contient ce Script.
local busy = false -- Empêche une activation immédiate répétée.
trap.Touched:Connect(function(hit) -- Reçoit la pièce entrée en contact.
    if busy then return end -- Ignore le contact pendant l’attente.
    local character = hit:FindFirstAncestorOfClass("Model") -- Cherche le personnage.
    local humanoid = character and character:FindFirstChildOfClass("Humanoid")
    if not humanoid or not humanoid:IsA("Humanoid") then return end -- Ignore les autres objets.
    busy = true
    humanoid:TakeDamage(10) -- Applique les dégâts côté serveur.
    task.delay(1, function() busy = false end) -- Réarme après une seconde.
end)`,
    lineByLine: [
      'script.Parent désigne la Part qui contient le Script ; l’assertion précise sa classe.',
      'busy garde l’état de la petite protection anti-répétition.',
      'Connect écoute le signal Touched et transmet la pièce touchante.',
      'Quitte cette exécution si un contact précédent est encore traité.',
      'Cherche le modèle qui contient la pièce touchante, même si elle appartient à un accessoire.',
      'Cherche dans ce modèle un objet de classe Humanoid.',
      'Quitte si aucun Humanoid valide n’a été trouvé.',
      'Active la protection avant d’appliquer l’action.',
      'Applique dix points de dégâts au Humanoid depuis le serveur.',
      'Réinitialise la protection après une seconde sans bloquer le fil avec une attente.',
      'Ferme le callback connecté au signal Touched.'
    ],
    exercise: { prompt: 'Adapte le script pour afficher le nom du personnage qui touche Trap, sans appliquer de dégâts. Ignore les objets sans Humanoid.', solution: `local trap = script.Parent
trap.Touched:Connect(function(hit)
    local character = hit.Parent
    local humanoid = character:FindFirstChildOfClass("Humanoid")
    if humanoid then
        print(character.Name)
    end
end)` },
    quiz: { question: 'Pourquoi le signal Touched peut-il appeler ta fonction plusieurs fois pendant un seul contact ?', choices: ['Plusieurs pièces du personnage peuvent toucher l’objet', 'Connect exécute toujours le code deux fois', 'Touched ne fournit jamais la pièce touchante'], answerIndex: 0, explanation: 'Un personnage est composé de plusieurs pièces physiques. Un debounce ou une logique par joueur aide à contrôler les activations répétées.' },
    summary: 'Connect associe un signal à une fonction. Touched peut se répéter ; valide le cas attendu et limite les répétitions.',
    nextLessonId: 'interfaces-utilisateur', nextLesson: 'Tu vas créer une interface simple et réagir à l’activation d’un bouton.',
    sources: [{ label: 'Événements Roblox', url: 'https://create.roblox.com/docs/scripting/events' }, { label: 'Sécurité des interactions', url: 'https://create.roblox.com/docs/scripting/security/client-server-boundary' }]
  },
  {
    id: 'interfaces-utilisateur', order: 21, phase: 'Découvrir Roblox Studio', title: 'Interfaces utilisateur',
    description: 'Ajoute un bouton à l’écran et réponds à une activation à la souris, au toucher ou à la manette.',
    prerequisite: 'Avoir terminé le module 20 : Événements.',
    objectives: ['Situer une interface écran dans StarterGui.', 'Réagir à un bouton avec l’événement Activated.'],
    explanations: [
      'Un ScreenGui contient des objets d’interface affichés à l’écran. Quand un élément placé sous StarterGui est copié dans le PlayerGui du joueur, un LocalScript peut piloter son affichage et les interactions locales.',
      'TextButton affiche du texte et possède un événement Activated adapté aux clics, appuis et interactions tactiles. L’interface est côté client ; une récompense ou une modification importante du jeu doit quand même être validée par le serveur.'
    ],
    steps: ['Dans StarterGui, crée un ScreenGui, puis un TextButton.', 'Donne au bouton le nom AddClickButton et règle son texte.', 'Ajoute un LocalScript comme enfant du bouton et colle le code.'],
    code: `local button = script.Parent :: TextButton -- Le LocalScript est enfant du bouton.
local clicks = 0 -- Garde le compteur de cette interface.
button.Activated:Connect(function() -- Réagit au clic ou à l’appui.
    clicks += 1 -- Ajoute une activation.
    button.Text = "Activations : " .. tostring(clicks) -- Met à jour le texte affiché.
end)`,
    lineByLine: [
      'L’assertion de type indique que le parent attendu est un TextButton.',
      'Initialise un compteur local à cette interface.',
      'Activated répond aux modes d’entrée compatibles du bouton.',
      'Ajoute un au nombre d’activations.',
      'tostring convertit le compteur en texte avant la concaténation.',
      'Ferme la fonction et sa connexion au signal.'
    ],
    exercise: { prompt: 'Ajoute un second label qui affiche le nombre d’activations au lieu de changer le texte du bouton. Teste la souris, le toucher ou la manette.', solution: `local button = script.Parent :: TextButton
local screenGui = button.Parent :: ScreenGui
local label = screenGui:WaitForChild("ClickCount") :: TextLabel
local clicks = 0
button.Activated:Connect(function()
    clicks += 1
    label.Text = "Activations : " .. tostring(clicks)
end)` },
    quiz: { question: 'Quel événement de TextButton peut gérer l’activation par différentes méthodes de saisie ?', choices: ['Activated', 'Touched', 'PlayerAdded'], answerIndex: 0, explanation: 'Activated est l’événement des boutons d’interface prévu pour répondre aux activations sur les plateformes prises en charge.' },
    summary: 'ScreenGui et ses éléments s’affichent côté client. Activated permet à un bouton d’interface de répondre à une activation.',
    nextLessonId: 'remote-events', nextLesson: 'Pour demander une action au serveur depuis un bouton, il faut franchir la frontière client-serveur avec un RemoteEvent.',
    sources: [{ label: 'Interface utilisateur', url: 'https://create.roblox.com/docs/building-and-visuals/ui' }, { label: 'Boutons texte et image', url: 'https://create.roblox.com/docs/ui/buttons' }]
  }
] satisfies TutorialLesson[]
