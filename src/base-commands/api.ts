import { confirm } from '@inquirer/prompts'
import { Flags } from '@oclif/core'
import { ux } from '@oclif/core/ux'
import lodash from 'lodash'
import { createWriteStream } from 'node:fs'
import terminalImage from 'terminal-image'
import terminalLink from 'terminal-link'

import type { PageInfo } from '../types/paging.js'
import HttpCommand from './http.js'

export default abstract class ApiCommand extends HttpCommand {
  static flags = {
    ...HttpCommand.flags,
    field: Flags.string({
      char: 'f',
      description: 'key or link name to print from each returned image, if none given then image will be output as json',
      multiple: true,
    }),
    thumbnail: Flags.boolean({
      char: 't',
      description: 'show a thumbnail',
    }),
  }

  protected async printImages(images: any[], field: string[] | undefined, thumbnail: boolean, outputFile?: string) {
    const outputStream = outputFile ? createWriteStream(outputFile) : undefined
    const writeOutput = (o: string): void => {
      if (outputStream) {
        outputStream.write(o + '\n')
      } else {
        process.stdout.write(o + '\n')
      }
    }

    const output = Promise.all(images.map(async (image): Promise<[string, Uint8Array?]> => {
      const out = field === undefined
        ? this.formatImageJson(image, Boolean(outputFile))
        : field.map(f => {
          const v = lodash.get(image, f) ?? lodash.get(image.data, f)
          if (v) return v
          const links = ((image.links ?? []) as unknown as Array<{ href: string; rel: string }>)
          const link = links.find(({ rel }) => rel === f)
          if (link) {
            return terminalLink(link.rel, link.href)
          }

          throw new Error(`No field named ${f} for image ${image}`)
        }).join('\t')

      if (!thumbnail) {
        return [out]
      }

      const url = image?.data?.thumbnail?.secureUrl ?? ''
      try {
        const resp = await this.http!.get(new URL(url))
        const buffer = new Uint8Array(await resp.arrayBuffer())
        return [out, buffer]
      } catch {
        return [out]
      }
    }))

    for (const [fields, buffer] of await output) {
      writeOutput(fields)
      if (buffer) {
        try {
          // Render after printing fields because Kitty graphics writes directly to stdout
          const thumb = await terminalImage.buffer(buffer, {
            height: '20%',
            preferNativeRender: !outputFile,
          })
          writeOutput(thumb)
        } catch {
          // Ignore thumbnail rendering errors
        }
      }
    }
  }

  protected async fetchImage(id: string, suffix?: string) {
    const mainEndpoint = `${this.profile!.mediaApiHost}images`

    const endpoint = id ? `${mainEndpoint}/${id}${suffix ? `/${suffix}` : ''}` : mainEndpoint

    const url = new URL(endpoint)

    return this.http!.get(url).then(_ => _.json())
  }

  protected async search(q: string, pageInfo?: PageInfo) {
    const mainEndpoint = `${this.profile!.mediaApiHost}images`

    const paging = pageInfo === undefined ? '' : `&offset=${pageInfo.page * pageInfo.size}&length=${pageInfo.size}`

    const endpoint = `${mainEndpoint}?q=${q}${paging}`
    const url = new URL(endpoint)
    return this.http!.get(url).then(_ => _.json())
  }

  protected async deleteImage(id: string, hardDelete: boolean) {
    const mainEndpoint = `${this.profile!.mediaApiHost}images/${id}`

    const endpoint = hardDelete ? `${mainEndpoint}/hard-delete` : mainEndpoint

    const url = new URL(endpoint)

    const response = await this.http!.delete(url)

    if (response.status === 202) {
      return
    }

    throw new Error(`Failed to delete image ${id}, response status ${response.status}`)
  }

  protected async unSoftDeleteImage(id: string) {
    const endpoint = `${this.profile!.mediaApiHost}images/${id}/undelete`

    const url = new URL(endpoint)

    const response = await this.http!.put(url)

    if (response.status === 202) {
      return
    }

    throw new Error(`Failed to un-soft-delete image ${id}, response status ${response.status}`)
  }

  protected async confirmHardDelete(hardDelete: boolean) {
    if (!hardDelete) {
      return;
    }

    const isUserIsSure = await confirm({ message: 'Running with --hardDelete will completely erase these images. All information will be irrevocably lost. Are you sure?' })
    if (!isUserIsSure) {
      this.exit(1)
    }
  }

  private formatImageJson(image: unknown, isPlain: boolean): string {
    const embeddings: string[] = []
    const json = JSON.stringify(
      image,
      (key, value) => {
        if (key === 'embedding') {
          const idx = embeddings.length
          embeddings.push(JSON.stringify(value))
          return `__EMBEDDING_${String(idx)}__`
        }

        return value
      },
      2,
    ).replaceAll(/"__EMBEDDING_(\d+)__"/gv, (_, idx: string) => embeddings[Number(idx)])
    return isPlain ? json : ux.colorizeJson(json, { pretty: false })
  }
}
