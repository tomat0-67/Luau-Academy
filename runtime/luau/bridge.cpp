#include "lua.h"
#include "lualib.h"
#include "luacode.h"

#include <cstdlib>
#include <memory>
#include <string>

namespace {
std::string lastError;
}

// Each run starts with a fresh Luau state. Status 1 denotes compilation/load
// failure and status 2 denotes a runtime failure.
extern "C" int luau_run(const char* source, size_t length)
{
    lastError.clear();
    std::unique_ptr<lua_State, decltype(&lua_close)> state(luaL_newstate(), lua_close);
    if (!state)
    {
        lastError = "Unable to create Luau state";
        return 2;
    }

    lua_State* L = state.get();
    luaL_openlibs(L);
    size_t bytecodeSize = 0;
    std::unique_ptr<char, decltype(&std::free)> bytecode(
        luau_compile(source, length, nullptr, &bytecodeSize), std::free);
    if (!bytecode)
    {
        lastError = "Unable to compile Luau source";
        return 1;
    }

    int status = luau_load(L, "=playground", bytecode.get(), bytecodeSize, 0);
    if (status != 0)
    {
        const char* message = lua_tostring(L, -1);
        lastError = message ? message : "Luau compilation failed";
        return 1;
    }

    status = lua_pcall(L, 0, 0, 0);
    if (status != 0)
    {
        const char* message = lua_tostring(L, -1);
        lastError = message ? message : "Luau execution failed";
        return 2;
    }
    return 0;
}

extern "C" const char* luau_error()
{
    return lastError.c_str();
}
