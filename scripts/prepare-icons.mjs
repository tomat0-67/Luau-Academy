import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = 'src-tauri/icons/icon.svg'
const output = 'src-tauri/generated-icons'
const stamp = `${output}/.source-hash`
const hash = createHash('sha256').update(readFileSync(new URL('../src-tauri/icons/icon.svg', import.meta.url))).digest('hex')
const atRoot = (path) => new URL(`../${path}`, import.meta.url)
if (existsSync(atRoot(stamp)) && readFileSync(atRoot(stamp), 'utf8') === hash &&
    ['32x32.png', '128x128.png', '128x128@2x.png', 'icon.ico', 'icon.icns'].every((name) => existsSync(atRoot(`${output}/${name}`)))) {
  process.exit(0)
}
mkdirSync(atRoot(output), { recursive: true })
const cli = fileURLToPath(new URL('../node_modules/@tauri-apps/cli/tauri.js', import.meta.url))
const result = spawnSync(process.execPath, [cli, 'icon', source, '--output', output, '--ios-color', '#09090f'], { cwd: root, stdio: 'inherit' })
if (result.status !== 0) process.exit(result.status ?? 1)
writeFileSync(atRoot(stamp), hash)
