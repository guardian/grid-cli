import { Args, Flags } from '@oclif/core'
import ApiCommand from '../../base-commands/api.js'

export default class ImageDelete extends ApiCommand {
  static description = 'Delete (or un-soft-delete) an image from Grid'

  static flags = {
    ...ApiCommand.flags,
    help: Flags.help({ char: 'h' }),
    'hard-delete': Flags.boolean({
      char: 'x',
      description: 'permanently delete image',
    }),
    'un-soft-delete': Flags.boolean({
      char: 'u',
      description: 'un-soft-delete image',
    }),
  }

  static args = {
    id: Args.string({ description: 'ID of image', required: true }),
  }

  async run() {
    const { args, flags } = await this.parse(ImageDelete)

    if (flags['un-soft-delete']) {
      try {
        await this.unSoftDeleteImage(args.id)
        this.log('Image un-soft-deleted')
      } catch (error) {
        this.error(error as Error)
      }
    }

    const isHardDelete = flags['hard-delete']
    await this.confirmHardDelete(isHardDelete)

    try {
      await this.deleteImage(args.id, isHardDelete)
      this.log('Image deleted')
    } catch (error) {
      this.error(error as Error)
    }
  }
}
