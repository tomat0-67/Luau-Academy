cmake_minimum_required(VERSION 3.20)
project(LuauAcademyRuntime LANGUAGES CXX)

if(NOT EMSCRIPTEN OR NOT IS_DIRECTORY "${LUAU_SOURCE_DIR}")
  message(FATAL_ERROR "Use Emscripten and provide LUAU_SOURCE_DIR")
endif()

set(LUAU_BUILD_CLI OFF CACHE BOOL "" FORCE)
set(LUAU_BUILD_TESTS OFF CACHE BOOL "" FORCE)
set(LUAU_BUILD_WEB OFF CACHE BOOL "" FORCE)
add_compile_options(-fexceptions)
add_subdirectory("${LUAU_SOURCE_DIR}" upstream EXCLUDE_FROM_ALL)

add_executable(luau_vm bridge.cpp)
target_link_libraries(luau_vm PRIVATE Luau.Compiler Luau.VM)
target_compile_features(luau_vm PRIVATE cxx_std_17)
set_target_properties(luau_vm PROPERTIES
  OUTPUT_NAME "luau_vm"
  SUFFIX ".js"
  RUNTIME_OUTPUT_DIRECTORY "${LUAU_OUTPUT_DIR}")
target_link_options(luau_vm PRIVATE
  "-fexceptions"
  "-sMODULARIZE=1"
  "-sEXPORT_ES6=1"
  "-sENVIRONMENT=web,worker,node"
  "-sALLOW_MEMORY_GROWTH=1"
  "-sEXPORTED_FUNCTIONS=['_luau_run','_luau_error','_malloc','_free']"
  "-sEXPORTED_RUNTIME_METHODS=['ccall']")
