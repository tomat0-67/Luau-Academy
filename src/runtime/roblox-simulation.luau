-- Modèle pédagogique local. Les événements sont déclenchés explicitement.
local function signal()
    local listeners = {}
    local event = {}
    function event:Connect(callback)
        local connection = { Connected = true }
        function connection:Disconnect()
            self.Connected = false
        end
        table.insert(listeners, { connection = connection, callback = callback })
        return connection
    end
    function event:Fire(...)
        for _, listener in ipairs(listeners) do
            if listener.connection.Connected then
                listener.callback(...)
            end
        end
    end
    return event
end

local function instance(className)
    local properties = { ClassName = className, Name = className }
    local children = {}
    local object = {}
    function object:GetChildren()
        local result = {}
        for _, child in ipairs(children) do table.insert(result, child) end
        return result
    end
    function object:FindFirstChild(name)
        for _, child in ipairs(children) do
            if child.Name == name then return child end
        end
        return nil
    end
    function object:IsA(name)
        return name == "Instance" or name == className or (className == "Part" and name == "BasePart")
    end
    function object:Destroy()
        self.Parent = nil
    end
    properties.__addChild = function(child) table.insert(children, child) end
    properties.__removeChild = function(child)
        for i, current in ipairs(children) do
            if current == child then table.remove(children, i); break end
        end
    end
    if className == "Part" then
        properties.Anchored = false
        properties.Touched = signal()
        function object:SimulateTouch(other)
            properties.Touched:Fire(other)
        end
    end
    return setmetatable(object, {
        __index = function(_, key) return properties[key] end,
        __newindex = function(_, key, value)
            if key == "Parent" then
                local previous = properties.Parent
                if previous then previous.__removeChild(object) end
                properties.Parent = value
                if value then value.__addChild(object) end
            else
                properties[key] = value
            end
        end,
    })
end

Instance = { new = function(className, parent)
    local object = instance(className)
    if parent then object.Parent = parent end
    return object
end }
workspace = instance("Workspace")
workspace.Name = "Workspace"
local players = instance("Players")
players.PlayerAdded = signal()
function players:AddPlayer(name)
    local player = instance("Player")
    player.Name = name
    player.Parent = self
    self.PlayerAdded:Fire(player)
    return player
end
game = {}
function game:GetService(name)
    if name == "Workspace" then return workspace end
    if name == "Players" then return players end
    error("Service simulé inconnu : " .. tostring(name))
end
