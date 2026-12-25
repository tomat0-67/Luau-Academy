import assert from 'node:assert/strict'
import { test } from 'node:test'
import createLuauModule from '../generated/luau_vm.js'

const output = []
const vm = await createLuauModule({ print: (line) => output.push(line), printErr: (line) => output.push(line) })

function run(source) {
  output.length = 0
  const status = vm.ccall('luau_run', 'number', ['string', 'number'], [source, Buffer.byteLength(source)])
  return { status, error: vm.ccall('luau_error', 'string', [], []), output: [...output] }
}

for (const [name, source, expected] of [
  ['print', 'print("bonjour")', 'bonjour'],
  ['variables et valeurs locales', 'local x: number = 4; local y = 2; print(x + y)', '6'],
  ['constantes', 'const x = 7; print(x)', '7'],
  ['mathématiques', 'print(3 * 4 + 2 ^ 3)', '20'],
  ['conditions', 'if 3 > 2 then print("oui") else print("non") end', 'oui'],
  ['boucles', 'local n = 0; for i = 1, 4 do n += i end; print(n)', '10'],
  ['fonctions', 'local function double(x) return x * 2 end; print(double(7))', '14'],
  ['tables', 'local t = { 2, 4, 6 }; print(t[2], #t)', '4\t3'],
  ['UTF-8', 'print("été")', 'été'],
]) {
  test(name, () => {
    const result = run(source)
    assert.equal(result.status, 0, result.error)
    assert.deepEqual(result.output, [expected])
  })
}

test('erreur de syntaxe', () => {
  const result = run('local =')
  assert.equal(result.status, 1)
  assert.match(result.error, /playground:1/)
})

test('erreur d’exécution', () => {
  const result = run('error("échec")')
  assert.equal(result.status, 2)
  assert.match(result.error, /échec/)
})

