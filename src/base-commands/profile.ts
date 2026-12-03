import { Command, Flags } from '@oclif/core'

export default abstract class ProfileCommand extends Command {
  static baseFlags = {
    profile: Flags.string({ char: 'p', description: 'Profile name', default: 'default' }),
  }
}
