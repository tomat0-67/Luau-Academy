#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
commit=658989e5a686c2983fc47bbf28c20a4733aef232
source_dir="${LUAU_SOURCE_DIR:-$root/.cache/luau}"
build_dir="$root/.cache/build"
output_dir="$root/generated"

command -v emcmake >/dev/null || { echo "Activate Emscripten 4.0.23 first." >&2; exit 1; }
emcc --version | head -n 1 | grep -F '4.0.23' >/dev/null || {
  echo "Emscripten 4.0.23 is required." >&2
  exit 1
}
if [[ ! -d "$source_dir/.git" ]]; then
  if [[ -n "${LUAU_SOURCE_DIR:-}" ]]; then
    echo "LUAU_SOURCE_DIR must be a Git checkout." >&2
    exit 1
  fi
  mkdir -p "$root/.cache"
  git init "$source_dir"
  git -C "$source_dir" fetch --depth 1 https://github.com/luau-lang/luau.git "$commit"
  git -C "$source_dir" checkout --detach FETCH_HEAD
fi
actual="$(git -C "$source_dir" rev-parse HEAD)"
[[ "$actual" == "$commit" ]] || { echo "Unexpected Luau revision: $actual" >&2; exit 1; }
[[ -z "$(git -C "$source_dir" status --porcelain --untracked-files=normal)" ]] || {
  echo "Luau source checkout has local changes." >&2
  exit 1
}
mkdir -p "$output_dir"
emcmake cmake -S "$root" -B "$build_dir" -DCMAKE_BUILD_TYPE=Release \
  -DLUAU_SOURCE_DIR="$source_dir" -DLUAU_OUTPUT_DIR="$output_dir"
cmake --build "$build_dir" --target luau_vm --parallel "${BUILD_JOBS:-2}"
cp "$source_dir/LICENSE.txt" "$output_dir/LUAU_LICENSE.txt"
