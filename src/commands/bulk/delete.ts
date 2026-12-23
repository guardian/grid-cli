import { Args, Flags } from '@oclif/core'
import lines from 'lines-async-iterator'
import { Buffer } from 'node:buffer'
import { createReadStream, createWriteStream, type WriteStream } from 'node:fs'

import ApiCommand from '../../base-commands/api.js'

export default class BulkDelete extends ApiCommand {
  static description = 'Deletes (or un-soft-deletes) images from a text file containing image ids'

  static flags = {
    ...ApiCommand.flags,
    help: Flags.help({ char: 'h' }),
    'hard-delete': Flags.boolean({
      char: 'x',
      description: 'permanently erase images',
    }),
    'un-soft-delete': Flags.boolean({
      char: 'u',
      description: 'un-soft-delete images',
    }),
  }

  static args = {
    input: Args.string({ description: 'file to read, containing one grid id per line', required: true }),
    output: Args.string({ description: 'file to output results to', required: true }),
    failures: Args.string({ description: 'file to write bad ids to', required: true }),
  }

  async delete(id: string, hardDelete: boolean, output: WriteStream, failures: WriteStream) {
    try {
      await this.deleteImage(id, hardDelete)
    } catch (error) {
      this.log(`Failed to delete ${id} ${(error as Error).message}`)
      failures.write(`${id}\n`)
      output.write(`${id}\t${(error as Error).message}\n`)
      return false
    }

    output.write(`${id}\tSUCCESS\n`)

    return true
  }

  async unSoftDelete(id: string, output: WriteStream, failures: WriteStream) {
    try {
      await this.unSoftDeleteImage(id)
    } catch (error) {
      this.log(`Failed to un-soft-delete ${id} ${(error as Error).message}`)
      failures.write(`${id}\n`)
      output.write(`${id}\t${(error as Error).message}\n`)
      return false
    }

    output.write(`${id}\tSUCCESS\n`)

    return true
  }

  async countLines(fname: string): Promise<number> {
    const lf = '\n'.codePointAt(0)
    const stream = createReadStream(fname)
    let count = 0
    stream.on('data', chunk => {
      const data = typeof chunk === 'string' ? Buffer.from(chunk) : chunk
      for (const c of data) {
        if (c === lf) count++
      }
    })
    return new Promise((resolve, reject) => {
      stream.on('end', () => {
        resolve(count);
      })
      stream.on('error', e => {
        reject(e);
      })
    })
  }

  async run() {
    const { http } = this
    if (!http) {
      this.log('No http, no anything.')
      return false
    }

    const { flags, args } = await this.parse(BulkDelete)

    const isHardDelete = flags['hard-delete']
    const shouldUnSoftDelete = flags['un-soft-delete']

    const lineCount = await this.countLines(args.input)

    await this.confirmHardDelete(isHardDelete)

    const failures = createWriteStream(args.failures)

    const output = createWriteStream(args.output)

    let done = 0
    for await (const id of lines(args.input)) {
      await (shouldUnSoftDelete ? this.unSoftDelete(id, output, failures) : this.delete(id, isHardDelete, output, failures))
      const logKeyword = shouldUnSoftDelete ? 'un-soft-deleted' : (isHardDelete ? 'hard-deleted' : 'deleted')
      this.log(`Successfully ${logKeyword} ${id} - ${++done} / ${lineCount}`)
    }
  }
}
