import { Args, Flags } from '@oclif/core'

import HttpCommand from '../../base-commands/http.js'
import ServiceDiscovery from '../../lib/service-discovery.js'

export default class CollectionAddRoot extends HttpCommand {
  static description = 'Add a root collection'

  static flags = {
    ...HttpCommand.flags,
    help: Flags.help({ char: 'h' }),
  }

  static args = {
    name: Args.string({ description: 'Root collection to add', required: true }),
  }

  async run() {
    const { args } = await this.parse(CollectionAddRoot)

    const profile = this.profile!
    const http = this.http!

    const serviceDiscovery = await new ServiceDiscovery(http, profile.mediaApiHost).discover()
    const collectionsRoot = serviceDiscovery.getLink('collections')

    if (!collectionsRoot) {
      this.error('collections link not found', { exit: 1 })
    }

    const url = new URL(`${collectionsRoot.href.toString()}/collections`)
    const newCollection = await http.post(url, JSON.stringify({ data: args.name })).then(_ => _.json())
    this.log(JSON.stringify(newCollection))
  }
}
