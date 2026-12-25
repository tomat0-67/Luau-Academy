import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'

const host = { linux: 'linux', win32: 'windows', darwin: 'ios' }[process.platform]
const target = process.argv[2] ?? host
if (!['linux', 'windows', 'android', 'ios'].includes(target)) {
  console.error('Usage: npm run platform:check -- linux|windows|android|ios')
  process.exit(2)
}
let missing = 0
function check(label, ok, detail = '') {
  console.log(`${ok ? 'OK' : 'MANQUANT'}  ${label}${detail ? ` · ${detail}` : ''}`)
  if (!ok) missing++
}
function command(program, args = []) {
  const result = spawnSync(program, args, { encoding: 'utf8', windowsHide: true })
  return result.status === 0 ? (result.stdout || result.stderr || '').trim() : null
}
function tool(program, args = ['--version']) {
  const version = command(program, args)
  check(program, version !== null, version?.split('\n')[0] ?? '')
}
const [major, minor] = process.versions.node.split('.').map(Number)
check('Node.js >= 22.12', major > 22 || (major === 22 && minor >= 12), process.version)
tool('rustc')
tool('cargo')
const installed = command('rustup', ['target', 'list', '--installed'])?.split(/\r?\n/) ?? []
if (target === 'linux') {
  check('Hôte Linux', process.platform === 'linux')
  tool('cc')
  tool('pkg-config')
  for (const lib of ['webkit2gtk-4.1', 'gtk+-3.0', 'openssl']) {
    const version = command('pkg-config', ['--modversion', lib])
    check(lib, version !== null, version ?? '')
  }
} else if (target === 'windows') {
  check('Hôte Windows', process.platform === 'win32')
  if (process.platform === 'win32') {
    check('Compilateur MSVC (terminal développeur)', command('where.exe', ['cl.exe']) !== null)
    check('Cible Rust MSVC', installed.some((v) => v.includes('windows-msvc')))
  }
  console.log('Vérifier aussi WebView2 Runtime sur la machine de test.')
} else if (target === 'android') {
  tool('java', ['-version'])
  const sdk = process.env.ANDROID_HOME ?? process.env.ANDROID_SDK_ROOT
  const ndk = process.env.NDK_HOME
  check('ANDROID_HOME / ANDROID_SDK_ROOT', !!sdk && existsSync(join(sdk, 'platforms')))
  check('NDK_HOME', !!ndk && existsSync(join(ndk, 'toolchains')))
  for (const triple of ['aarch64-linux-android', 'armv7-linux-androideabi', 'i686-linux-android', 'x86_64-linux-android']) {
    check(triple, installed.includes(triple))
  }
} else {
  check('Hôte macOS', process.platform === 'darwin')
  if (process.platform === 'darwin') {
    tool('xcodebuild', ['-version'])
    check('Xcode sélectionné', command('xcode-select', ['-p']) !== null)
    check('Cible iOS', installed.includes('aarch64-apple-ios'))
  }
}
process.exitCode = missing ? 1 : 0
