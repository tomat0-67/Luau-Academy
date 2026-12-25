# Roblox Simulator

## Diagnostic

Avant cette modification, le Playground chargeait systématiquement `roblox-simulation.luau` dans le même état que le programme, dans le navigateur et dans Tauri. Ce préambule définissait `Instance`, `workspace` et `game`, ainsi que des objets et événements pédagogiques. Il ne définissait pas `Vector3`. La lecture de `Vector3.new` tentait donc d’indexer nil. Le numéro 13 dépend du programme et du moteur de chargement.

La VM Luau officielle du navigateur et la VM Luau native de mlua exécutent le langage. Elles ne fournissent pas les API du moteur Roblox. Le programme complet évoqué n’a pas été fourni, seule la ligne en erreur et les comportements attendus sont disponibles.

## Modes

- **Luau standard** charge uniquement le programme dans une nouvelle VM. Aucun préambule Roblox n’est ajouté.
- **Roblox Simulator** charge le préambule pédagogique dans une nouvelle VM. Le sélecteur conserve ce mode par défaut pour les scripts existants.

L’Explorer présente le dernier état obtenu après une exécution réussie. Les objets sans parent figurent à la racine. Il ne s’agit pas d’une scène 3D ni d’une vue mise à jour en temps réel.

## API simulées

- `Vector3.new(x, y, z)` accepte trois nombres finis. Les valeurs sont accessibles via `X`, `Y`, `Z`.
- `Instance.new("Part", parent?)` crée une Part avec `Name`, `ClassName`, `Size`, `Position`, `Anchored` et `Parent`.
- `workspace` contient les enfants ajoutés via `Parent`. `GetChildren`, `FindFirstChild`, `IsA` et `Destroy` sont des approximations pédagogiques.
- Les événements `Touched`, `SimulateTouch`, `PlayerAdded` et `AddPlayer` restent disponibles dans le modèle pédagogique existant.
- `print` et les erreurs apparaissent dans la console. L’Explorer affiche nom, classe, parent et propriétés des Parts.

Les autres classes et propriétés ne sont pas implémentées. Les opérations prises en charge rejettent les types incorrects et les cycles de parenté. Les valeurs par défaut et les comportements ne reproduisent pas nécessairement Studio. Aucune physique, réplication, géométrie ou API de services complète n’est fournie.

## Exemple de vérification

```luau
local part = Instance.new("Part")
part.Name = "Bloc_" .. tostring(math.random(1000, 9999))
part.Size = Vector3.new(4, 1, 4)
part.Position = Vector3.new(0, 5, 0)
part.Anchored = true
part.Parent = workspace
print(part.Name)
local second = Instance.new("Part", workspace)
second.Name = "Deux"
```

Le test automatisé utilise un programme représentatif de la description. Il ne peut pas garantir une reproduction exacte du programme original sans son texte complet.

## Vérification et limites

`npm test` couvre les propriétés, les parents, plusieurs objets, les erreurs et les globals du mode standard. `npm run test:e2e -- tests/e2e/playground.spec.ts` couvre le sélecteur et l’Explorer dans Chromium. Le build TypeScript/Vite est également vérifié. Les tests Rust couvrent les deux modes avec mlua.

Les prochaines API à envisager après validation de ce scénario sont les opérations vectorielles, `CFrame` et les méthodes de recherche hiérarchique supplémentaires. Elles ne sont pas implémentées ici.
