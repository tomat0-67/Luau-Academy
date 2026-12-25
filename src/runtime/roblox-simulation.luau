-- Modèle pédagogique de quelques API Roblox, indépendant de la VM Luau.
local function signal()
    local listeners = {}
    local event = {}
    function event:Connect(callback)
        local connection = { Connected = true }
        function connection:Disconnect() self.Connected = false end
        table.insert(listeners, { connection = connection, callback = callback })
        return connection
    end
    function event:Fire(...)
        for _, listener in ipairs(listeners) do
            if listener.connection.Connected then listener.callback(...) end
        end
    end
    return event
end

local vectors = setmetatable({}, { __mode = "k" })
Vector3 = {}
function Vector3.new(x, y, z)
    if type(x) ~= "number" or type(y) ~= "number" or type(z) ~= "number" then
        error("Vector3.new attend trois nombres", 2)
    end
    if x ~= x or y ~= y or z ~= z or math.abs(x) == math.huge or math.abs(y) == math.huge or math.abs(z) == math.huge then
        error("Vector3.new attend des nombres finis", 2)
    end
    local v = table.freeze({ X = x, Y = y, Z = z })
    vectors[v] = true
    return v
end

local objects = {}
local records = {}
local function instance(className)
    local p = { ClassName = className, Name = className }
    local children = {}
    local object = {}
    records[object] = p
    table.insert(objects, object)
    p.GetChildren = function()
        local result = {}
        for _, child in ipairs(children) do table.insert(result, child) end
        return result
    end
    p.FindFirstChild = function(_, name)
        for _, child in ipairs(children) do if child.Name == name then return child end end
        return nil
    end
    p.IsA = function(_, name)
        return name == "Instance" or name == className or (className == "Part" and name == "BasePart")
    end
    p.Destroy = function(self) self.Parent = nil end
    p.__children = children
    if className == "Part" then
        p.Size = Vector3.new(4, 1, 2)
        p.Position = Vector3.new(0, 0, 0)
        p.Anchored = false
        p.Touched = signal()
        p.SimulateTouch = function(_, other) p.Touched:Fire(other) end
    end
    return setmetatable(object, {
        __index = function(_, key)
            if key == "__children" then return nil end
            if p[key] == nil and key ~= "Parent" then error("Propriété non simulée : " .. tostring(key), 2) end
            return p[key]
        end,
        __newindex = function(_, key, value)
            if key == "ClassName" or key == "__children" then error(key .. " est en lecture seule", 2) end
            if key == "Name" then
                if type(value) ~= "string" then error("Name attend une chaîne", 2) end
            elseif key == "Parent" then
                if value ~= nil and not records[value] then error("Parent attend une Instance", 2) end
                local ancestor = value
                while ancestor do
                    if ancestor == object then error("Hiérarchie cyclique", 2) end
                    ancestor = records[ancestor].Parent
                end
                if p.Parent then
                    local siblings = records[p.Parent].__children
                    for i, child in ipairs(siblings) do
                        if child == object then table.remove(siblings, i); break end
                    end
                end
                p.Parent = value
                if value then table.insert(records[value].__children, object) end
                return
            elseif className == "Part" and (key == "Size" or key == "Position") then
                if not vectors[value] then error(key .. " attend un Vector3", 2) end
            elseif className == "Part" and key == "Anchored" then
                if type(value) ~= "boolean" then error("Anchored attend un booléen", 2) end
            else
                error("Propriété non simulée : " .. tostring(key), 2)
            end
            p[key] = value
        end,
    })
end

Instance = {}
function Instance.new(className, parent)
    if className ~= "Part" then error("Classe non simulée : " .. tostring(className), 2) end
    local object = instance(className)
    if parent then object.Parent = parent end
    return object
end
workspace = instance("Workspace")
workspace.Name = "Workspace"
local players = instance("Players")
records[players].PlayerAdded = signal()
records[players].AddPlayer = function(self, name)
    local player = instance("Player")
    player.Name = name
    player.Parent = self
    records[players].PlayerAdded:Fire(player)
    return player
end
game = {}
function game:GetService(name)
    if name == "Workspace" then return workspace end
    if name == "Players" then return players end
    error("Service simulé inconnu : " .. tostring(name))
end

local function quote(s)
    local result = {}
    for i = 1, #s do
        local byte = string.byte(s, i)
        if byte < 32 or byte == 34 or byte == 92 then
            table.insert(result, string.char(92) .. string.format("u%04x", byte))
        else
            table.insert(result, string.sub(s, i, i))
        end
    end
    return string.char(34) .. table.concat(result) .. string.char(34)
end
local function vector(v)
    return string.format("[%s,%s,%s]", tostring(v.X), tostring(v.Y), tostring(v.Z))
end
function __academy_emit_scene()
    local ids = {}
    for i, object in ipairs(objects) do ids[object] = i end
    local rows = {}
    for i, object in ipairs(objects) do
        local p = records[object]
        if object ~= players then
            local fields = {
                '"id":' .. i, '"name":' .. quote(p.Name), '"className":' .. quote(p.ClassName),
                '"parentId":' .. tostring(p.Parent and ids[p.Parent] or "null"),
            }
            if p.ClassName == "Part" then
                table.insert(fields, '"size":' .. vector(p.Size))
                table.insert(fields, '"position":' .. vector(p.Position))
                table.insert(fields, '"anchored":' .. tostring(p.Anchored))
            end
            table.insert(rows, "{" .. table.concat(fields, ",") .. "}")
        end
    end
    print("__ACADEMY_SCENE__" .. "[" .. table.concat(rows, ",") .. "]")
end
