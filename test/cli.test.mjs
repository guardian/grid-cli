import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { promisify } from 'node:util'

import Try from '../lib/util/try.js'

const execFileAsync = promisify(execFile)
const binPath = path.resolve('bin/run.js')

test('grid --help lists top-level topics', async () => {
  const { stdout } = await execFileAsync('node', [binPath, '--help'])
  assert.match(stdout, /bulk/v)
  assert.match(stdout, /collection/v)
  assert.match(stdout, /configuration/v)
  assert.match(stdout, /image/v)
  assert.match(stdout, /util/v)
})

test('grid util:id-file hashes a file with sha1', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'grid-cli-test-'))
  try {
    const filePath = path.join(dir, 'sample.txt')
    await writeFile(filePath, 'hello grid')
    const { stdout } = await execFileAsync('node', [binPath, 'util:id-file', filePath])
    assert.equal(stdout.trim(), '4c297eb15690e31f89c8d578ae9248a6be6b7d83')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('Try wraps success and failure', () => {
  const ok = new Try(() => 42)
  assert.equal(ok.isSuccess, true)
  assert.equal(ok.getOrElse(0), 42)

  const err = new Try(() => {
    throw new Error('boom')
  })
  assert.equal(err.isSuccess, false)
  assert.equal(err.getOrElse(99), 99)
})
