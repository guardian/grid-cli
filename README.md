@guardian/grid-cli
==========================

Helpful commands for interacting with Grid, The Guardian&#39;s image management tool.

[![oclif](https://img.shields.io/badge/cli-oclif-brightgreen.svg)](https://oclif.io)

> [!NOTE]
> `grid-cli` has recently been updated (Node 26, ESM, and oclif v5). If you run into any issues, please [report them on GitHub](https://github.com/guardian/grid-cli/issues).

<!-- toc -->
* [Installing](#installing)
* [Usage](#usage)
* [Developing](#developing)
* [Commands](#commands)
<!-- tocstop -->
# Installing
<!-- installing -->
grid-cli can be installed using homebrew, or run from a release tarball.

## brew
```sh
brew tap guardian/homebrew-devtools # included in Guardian developer setup!
brew install --cask grid-cli
```

## mise
```sh
mise use -g github:guardian/grid-cli
```

## from tarball

Download the latest tarball for your system from the [latest release](https://github.com/guardian/grid-cli/releases).
Extract with `tar xf <tarball>`, and run the contained grid command `grid/bin/grid`.

<!-- installingstop -->
# Usage
```sh-session
$ grid COMMAND
running command...
$ grid --version
@guardian/grid-cli/1.6.1
$ grid --help [COMMAND]
USAGE
  $ grid COMMAND
...
```

## Setting up a profile

Grid CLI supports multiple profiles, to make it easy to work on a running,
production deployment of the Grid, or against preproduction deployments.

To get started, run `grid configuration:add`. The `default` profile is
preselected, and the Media API hostname is prefilled with
`https://api.media.gutools.co.uk/`. For other environments (such as
preproduction), use the Grid domain prefixed with `api.` — for example, if you
access the Grid at `https://thegrid.com/`, the Media API is probably
`https://api.thegrid.com/`. If in doubt, consult a developer working on the
Grid.

You will then be prompted to add an API key - if you do not already have one,
you should follow the instructions at
<https://github.com/guardian/grid/blob/main/docs/03-apis/01-authentication.md#api-keys>.
Remember to keep your API key private!!

You can add further profiles by naming them with `grid configuration:add --profile <name>`.
To use this profile, grid-cli invocations must include the `--profile <name>` argument.

# Developing
<!-- developing -->
* `pnpm run dev` — run the CLI in development mode directly from `src/`
* `pnpm run build` — compile TypeScript into `lib/`
* `pnpm run lint` — run ESLint
* `pnpm test` — run tests
* `pnpm run readme` — rebuild and update the command docs in `README.md` (run before committing command changes)
* `oclif generate command <name>` — scaffold a new command

## Releasing

To release a new version, run `npm version` to get a tagged commit incrementing the version number. Push this commit onto the main branch (either via PR or directly) using `git push --tags`. [Draft a new release](https://github.com/guardian/grid-cli/releases/new), choosing your new tag as the target, and press the "Generate release notes" button, editing the notes if necessary. When you press "Publish release", a github action will run to generate and publish the release bundles - if these do not appear within a couple of minutes, check the [release workflow](https://github.com/guardian/grid-cli/actions/workflows/release.yaml) and investigate any failures.
<!-- developingstop -->

# Commands
<!-- commands -->
* [`grid autocomplete [SHELL]`](#grid-autocomplete-shell)
* [`grid bulk:delete INPUT OUTPUT FAILURES`](#grid-bulkdelete-input-output-failures)
* [`grid bulk:rights INPUT RIGHTS OUTPUT FAILURES`](#grid-bulkrights-input-rights-output-failures)
* [`grid collection:add-root NAME`](#grid-collectionadd-root-name)
* [`grid collection:move-images FROM TO`](#grid-collectionmove-images-from-to)
* [`grid configuration:add`](#grid-configurationadd)
* [`grid configuration:read`](#grid-configurationread)
* [`grid help [COMMAND]`](#grid-help-command)
* [`grid image:delete ID`](#grid-imagedelete-id)
* [`grid image:download ID`](#grid-imagedownload-id)
* [`grid image:get ID`](#grid-imageget-id)
* [`grid image:reingest ID`](#grid-imagereingest-id)
* [`grid image:search Q`](#grid-imagesearch-q)
* [`grid image:upload IMAGE`](#grid-imageupload-image)
* [`grid image:visit ID`](#grid-imagevisit-id)
* [`grid util:curl URL`](#grid-utilcurl-url)
* [`grid util:id-file FILE`](#grid-utilid-file-file)

## `grid autocomplete [SHELL]`

Display autocomplete installation instructions.

```
USAGE
  $ grid autocomplete [SHELL] [-r]

ARGUMENTS
  [SHELL]  (zsh|bash|powershell) Shell type

FLAGS
  -r, --refresh-cache  Refresh cache (ignores displaying instructions)

DESCRIPTION
  Display autocomplete installation instructions.

EXAMPLES
  $ grid autocomplete

  $ grid autocomplete bash

  $ grid autocomplete zsh

  $ grid autocomplete powershell

  $ grid autocomplete --refresh-cache
```

_See code: [@oclif/plugin-autocomplete](https://github.com/oclif/plugin-autocomplete/blob/v4.0.6/src/commands/autocomplete/index.ts)_

## `grid bulk:delete INPUT OUTPUT FAILURES`

Deletes (or un-soft-deletes) images from a text file containing image ids

```
USAGE
  $ grid bulk:delete INPUT... OUTPUT... FAILURES... [-f <value>...] [-t] [-h] [-x] [-u]

ARGUMENTS
  INPUT...     file to read, containing one grid id per line
  OUTPUT...    file to output results to
  FAILURES...  file to write bad ids to

FLAGS
  -f, --field=<value>...  key or link name to print from each returned image, if none given then image will be output as
                          json
  -h, --help              Show CLI help.
  -t, --thumbnail         show a thumbnail
  -u, --un-soft-delete    un-soft-delete images
  -x, --hard-delete       permanently erase images

DESCRIPTION
  Deletes (or un-soft-deletes) images from a text file containing image ids
```

_See code: [src/commands/bulk/delete.ts](https://github.com/guardian/grid-cli/blob/v1.6.1/src/commands/bulk/delete.ts)_

## `grid bulk:rights INPUT RIGHTS OUTPUT FAILURES`

Reads a text file containing image ids, and sets their usage rights.

```
USAGE
  $ grid bulk:rights INPUT... RIGHTS... OUTPUT... FAILURES... [-f <value>...] [-t] [-h]

ARGUMENTS
  INPUT...     file to read, containing one grid id per line
  RIGHTS...    (noRights|chargeable) usageRights to set
  OUTPUT...    file to output results to
  FAILURES...  file to write bad ids to

FLAGS
  -f, --field=<value>...  key or link name to print from each returned image, if none given then image will be output as
                          json
  -h, --help              Show CLI help.
  -t, --thumbnail         show a thumbnail

DESCRIPTION
  Reads a text file containing image ids, and sets their usage rights.
```

_See code: [src/commands/bulk/rights.ts](https://github.com/guardian/grid-cli/blob/v1.6.1/src/commands/bulk/rights.ts)_

## `grid collection:add-root NAME`

Add a root collection

```
USAGE
  $ grid collection:add-root NAME... [-h]

ARGUMENTS
  NAME...  Root collection to add

FLAGS
  -h, --help  Show CLI help.

DESCRIPTION
  Add a root collection
```

_See code: [src/commands/collection/add-root.ts](https://github.com/guardian/grid-cli/blob/v1.6.1/src/commands/collection/add-root.ts)_

## `grid collection:move-images FROM TO`

Move images from one collection to another

```
USAGE
  $ grid collection:move-images FROM... TO... [-h]

ARGUMENTS
  FROM...  Collection to rename
  TO...    Name of new collection

FLAGS
  -h, --help  Show CLI help.

DESCRIPTION
  Move images from one collection to another
```

_See code: [src/commands/collection/move-images.ts](https://github.com/guardian/grid-cli/blob/v1.6.1/src/commands/collection/move-images.ts)_

## `grid configuration:add`

Add a configuration profile

```
USAGE
  $ grid configuration:add [-h] [-m <value>] [-k <value>]

FLAGS
  -h, --help                  Show CLI help.
  -k, --apiKey=<value>        API key
  -m, --mediaApiHost=<value>  Hostname for media-api

DESCRIPTION
  Add a configuration profile
```

_See code: [src/commands/configuration/add.ts](https://github.com/guardian/grid-cli/blob/v1.6.1/src/commands/configuration/add.ts)_

## `grid configuration:read`

Echos current config

```
USAGE
  $ grid configuration:read [-h] [-a]

FLAGS
  -a, --all   show all profiles
  -h, --help  Show CLI help.

DESCRIPTION
  Echos current config
```

_See code: [src/commands/configuration/read.ts](https://github.com/guardian/grid-cli/blob/v1.6.1/src/commands/configuration/read.ts)_

## `grid help [COMMAND]`

Display help for grid.

```
USAGE
  $ grid help [COMMAND...] [-n]

ARGUMENTS
  [COMMAND...]  Command to show help for.

FLAGS
  -n, --nested-commands  Include all nested commands in the output.

DESCRIPTION
  Display help for grid.
```

_See code: [@oclif/plugin-help](https://github.com/oclif/plugin-help/blob/7.0.10/src/commands/help.ts)_

## `grid image:delete ID`

Delete (or un-soft-delete) an image from Grid

```
USAGE
  $ grid image:delete ID... [-f <value>...] [-t] [-h] [-x] [-u]

ARGUMENTS
  ID...  ID of image

FLAGS
  -f, --field=<value>...  key or link name to print from each returned image, if none given then image will be output as
                          json
  -h, --help              Show CLI help.
  -t, --thumbnail         show a thumbnail
  -u, --un-soft-delete    un-soft-delete image
  -x, --hard-delete       permanently delete image

DESCRIPTION
  Delete (or un-soft-delete) an image from Grid
```

_See code: [src/commands/image/delete.ts](https://github.com/guardian/grid-cli/blob/v1.6.1/src/commands/image/delete.ts)_

## `grid image:download ID`

describe the command here

```
USAGE
  $ grid image:download ID... [-h] [-d <value>]

ARGUMENTS
  ID...  ID of image

FLAGS
  -d, --directory=<value>  [default: /tmp] directory to download to
  -h, --help               Show CLI help.

DESCRIPTION
  describe the command here
```

_See code: [src/commands/image/download.ts](https://github.com/guardian/grid-cli/blob/v1.6.1/src/commands/image/download.ts)_

## `grid image:get ID`

Get an Image from the API

```
USAGE
  $ grid image:get ID... [-f <value>...] [-t] [-h] [--hydrate]

ARGUMENTS
  ID...  ID of image

FLAGS
  -f, --field=<value>...  key or link name to print from each returned image, if none given then image will be output as
                          json
  -h, --help              Show CLI help.
  -t, --thumbnail         show a thumbnail
      --hydrate           Gets fields which are returned as uris.

DESCRIPTION
  Get an Image from the API
```

_See code: [src/commands/image/get.ts](https://github.com/guardian/grid-cli/blob/v1.6.1/src/commands/image/get.ts)_

## `grid image:reingest ID`

Reingest an image already present in the images bucket

```
USAGE
  $ grid image:reingest ID... [-f <value>...] [-t] [-h] [-d] [-c] [-f]

ARGUMENTS
  ID...  ID of image

FLAGS
  -c, --compare           Do a dry run, and display the difference between the result and the data returned for this
                          image from media-api
  -d, --dryRun            Display the result of the reingestion only
  -f, --field=<value>...  key or link name to print from each returned image, if none given then image will be output as
                          json
  -f, --force             Force reingestion if the image is already present in the Grid
  -h, --help              Show CLI help.
  -t, --thumbnail         show a thumbnail

DESCRIPTION
  Reingest an image already present in the images bucket
```

_See code: [src/commands/image/reingest.ts](https://github.com/guardian/grid-cli/blob/v1.6.1/src/commands/image/reingest.ts)_

## `grid image:search Q`

Search for an Image from the API

```
USAGE
  $ grid image:search Q... [-f <value>...] [-t] [-h] [-n <value>] [-s <value>] [-o <value>]

ARGUMENTS
  Q...  Search query

FLAGS
  -f, --field=<value>...    key or link name to print from each returned image, if none given then image will be output
                            as json
  -h, --help                Show CLI help.
  -n, --maxResults=<value>  [default: 10]
  -o, --output=<value>
  -s, --pageSize=<value>    [default: 10]
  -t, --thumbnail           show a thumbnail

DESCRIPTION
  Search for an Image from the API
```

_See code: [src/commands/image/search.ts](https://github.com/guardian/grid-cli/blob/v1.6.1/src/commands/image/search.ts)_

## `grid image:upload IMAGE`

Upload an image to Grid. Can be a local file or a publicly accessible URL

```
USAGE
  $ grid image:upload IMAGE... [-h]

ARGUMENTS
  IMAGE...  Image to upload. If a URL, it must be publicly accessible

FLAGS
  -h, --help  Show CLI help.

DESCRIPTION
  Upload an image to Grid. Can be a local file or a publicly accessible URL
```

_See code: [src/commands/image/upload.ts](https://github.com/guardian/grid-cli/blob/v1.6.1/src/commands/image/upload.ts)_

## `grid image:visit ID`

View image in the browser

```
USAGE
  $ grid image:visit ID... [-h]

ARGUMENTS
  ID...  ID of image

FLAGS
  -h, --help  Show CLI help.

DESCRIPTION
  View image in the browser
```

_See code: [src/commands/image/visit.ts](https://github.com/guardian/grid-cli/blob/v1.6.1/src/commands/image/visit.ts)_

## `grid util:curl URL`

Make an authenticated request to a Grid URL. Assumes response is JSON.

```
USAGE
  $ grid util:curl URL... [-h] [-x GET|POST|PUT|PATCH|DELETE] [-d <value>]

ARGUMENTS
  URL...  The URL to request

FLAGS
  -d, --data=<value>     The body of the request
  -h, --help             Show CLI help.
  -x, --method=<option>  [default: GET] The HTTP verb to use
                         <options: GET|POST|PUT|PATCH|DELETE>

DESCRIPTION
  Make an authenticated request to a Grid URL. Assumes response is JSON.
```

_See code: [src/commands/util/curl.ts](https://github.com/guardian/grid-cli/blob/v1.6.1/src/commands/util/curl.ts)_

## `grid util:id-file FILE`

Print the ID a file would get if uploaded to Grid

```
USAGE
  $ grid util:id-file FILE [-h]

ARGUMENTS
  FILE  Path to file to upload

FLAGS
  -h, --help  Show CLI help.

DESCRIPTION
  Print the ID a file would get if uploaded to Grid
```

_See code: [src/commands/util/id-file.ts](https://github.com/guardian/grid-cli/blob/v1.6.1/src/commands/util/id-file.ts)_
<!-- commandsstop -->
