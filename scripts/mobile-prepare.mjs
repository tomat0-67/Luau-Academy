import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const target = process.argv[2]
if (!['android', 'ios'].includes(target)) {
  console.error('Usage: npm run mobile:prepare -- android|ios')
  process.exit(2)
}
if (target === 'ios' && process.platform !== 'darwin') {
  console.error('La préparation iOS nécessite macOS et Xcode.')
  process.exit(1)
}
const root = fileURLToPath(new URL('../', import.meta.url))
const cli = fileURLToPath(new URL('../node_modules/@tauri-apps/cli/tauri.js', import.meta.url))
function run(args) {
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' })
  if (result.status !== 0) process.exit(result.status ?? 1)
}
run([fileURLToPath(new URL('./prepare-icons.mjs', import.meta.url))])
const directory = target === 'ios' ? 'apple' : 'android'
const project = new URL(`../src-tauri/gen/${directory}/`, import.meta.url)
if (!existsSync(project)) {
  run([cli, target, 'init'])
  // Tauri also writes the generated icons into the initialized mobile project.
  run([cli, 'icon', 'src-tauri/icons/icon.svg', '--output', 'src-tauri/generated-icons', '--ios-color', '#09090f'])
}
if (target === 'android') {
  const manifest = new URL('../src-tauri/gen/android/app/src/main/AndroidManifest.xml', import.meta.url)
  if (!existsSync(manifest)) throw new Error('Manifest Android introuvable après initialisation.')
  const xml = readFileSync(manifest, 'utf8')
  // Resize the shared web interface when the on-screen keyboard opens.
  const updated = xml.includes('android:windowSoftInputMode=')
    ? xml.replace(/android:windowSoftInputMode="[^"]*"/, 'android:windowSoftInputMode="adjustResize"')
    : xml.replace(/(<activity\b[^>]*android:name="\.MainActivity")/, '$1 android:windowSoftInputMode="adjustResize"')
  if (!updated.includes('android:windowSoftInputMode="adjustResize"')) {
    throw new Error('Impossible de configurer le redimensionnement de la fenêtre Android.')
  }
  writeFileSync(manifest, updated)
}
console.log(`Projet ${target} prêt dans src-tauri/gen/${directory}.`)
