import { input } from '@inquirer/prompts'
import { Flags } from '@oclif/core'

import ProfileCommand from '../../base-commands/profile.js'
import Configuration from '../../lib/configuration.js'
import Try from '../../util/try.js'

export default class ConfigurationAdd extends ProfileCommand {
  static description = 'Add a configuration profile'

  static flags = {
    ...ProfileCommand.flags,
    help: Flags.help({ char: 'h' }),
    mediaApiHost: Flags.string({ char: 'm', description: 'Hostname for media-api' }),
    apiKey: Flags.string({ char: 'k', description: 'API key' }),
    preventProfileChange: Flags.boolean({ char: 'x', hidden: true }),
  }

  async run() {
    const { flags } = await this.parse(ConfigurationAdd)
    let { profile, mediaApiHost, apiKey } = flags
    const { preventProfileChange } = flags

    if (!mediaApiHost || !apiKey) {
      if (!preventProfileChange) {
        profile = await input({ message: 'What profile shall we setup?', default: profile })
      }

      mediaApiHost = await input({
        message: `[profile: ${profile}] What is the root for the Media API?`,
        default: 'https://api.media.gutools.co.uk/',
        required: true,
      })
      apiKey = await input({ message: `[profile: ${profile}] What is your API key?`, required: true })
    }

    const maybeMediaApi = new Try(() => new URL(mediaApiHost))

    if (!maybeMediaApi.isSuccess) {
      this.error(`${mediaApiHost} is not a valid hostname`, { exit: 1 })
    }

    const newProfile = {
      name: profile,
      mediaApiHost: maybeMediaApi.get(),
      apiKey,
    }

    const configuration = new Configuration()
    return configuration.addProfile(newProfile)
  }
}
