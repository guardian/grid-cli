import { confirm } from '@inquirer/prompts'

import ConfigurationAdd from '../commands/configuration/add.js'
import Configuration from '../lib/configuration.js'
import Http from '../lib/http.js'
import { type ProfileConfig } from '../types/config.js'

import ProfileCommand from './profile.js'

export default abstract class HttpCommand extends ProfileCommand {
  // `init` gets called before a command's `run`, so `profile` and `http` will be assigned on time
  protected profile: ProfileConfig | undefined
  protected http: Http | undefined

  // required to parse flags as HttpCommand - a real command will have more args than '--profile'
  static strict = false

  async init() {
    const { flags } = await this.parse(HttpCommand)

    const configuration = new Configuration()
    const profile = configuration.getProfile(flags.profile)

    if (profile) {
      this.profile = profile
      this.http = new Http(profile.apiKey)
    } else {
      const isAddConfigNow = await confirm({ message: `No configuration found for profile ${flags.profile}. Add one now?` })

      if (isAddConfigNow) {
        const newProfile = await ConfigurationAdd.run(['-p', flags.profile, '-x'])
        this.profile = newProfile
        this.http = new Http(newProfile.apiKey)
      } else {
        this.log(`To add a configuration, run ${ConfigurationAdd.id}`)
        this.exit(1)
      }
    }
  }

  async catch(err: Error & { code?: string }) {
    if (err.code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE') {
      this.error('Failed to make http request', { exit: false })
      this.error(err.message, { exit: false })
      this.error('If you are using a self-signed certificate perhaps through using guardian/dev-nginx, set the `NODE_EXTRA_CA_CERTS` environment variable first', { exit: false })
    }

    throw err
  }
}
