import { createWriteStream } from 'node:fs'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

import { type ApiKey } from '../types/config.js'

class Http {
  private readonly apiKey: ApiKey

  constructor(apiKey: ApiKey) {
    this.apiKey = apiKey
  }

  // TODO be stricter on `method` type
  // public request = (method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', url: URL, body: any) => {
  public request = (method: string, url: URL, body: any) => {
    switch (method.toUpperCase()) {
    case 'DELETE': {
      return this.delete(url)
    }

    case 'PATCH': {
      return this.patch(url, body)
    }

    case 'POST': {
      return this.post(url, body)
    }

    case 'PUT': {
      return this.put(url, body)
    }

    default: {
      return this.get(url)
    }
    }
  }

  public async download(url: URL, location: string) {
    const response = await fetch(url.toString())
    if (!response.ok) throw new Error(`unexpected response ${response.statusText}`)
    if (!response.body) throw new Error('unexpected empty response body')
    await pipeline(Readable.fromWeb(response.body as Parameters<typeof Readable.fromWeb>[0]), createWriteStream(location))
    return location
  }

  public get = (url: URL) => fetch(url.toString(), {
    headers: this.headers(),
  })

  public post = (url: URL, body?: any) => fetch(url.toString(), {
    method: 'POST',
    headers: this.headers(),
    body,
  })

  public put = (url: URL, body?: any) => fetch(url.toString(), {
    method: 'PUT',
    headers: this.headers(),
    body,
  })

  public patch = (url: URL, body: any) => fetch(url.toString(), {
    method: 'PATCH',
    headers: this.headers(),
    body,
  })

  public delete = (url: URL) => fetch(url.toString(), {
    method: 'DELETE',
    headers: this.headers(),
  })

  private headers() {
    return {
      'X-Gu-Media-Key': this.apiKey,
      Accept: 'application/vnd.argo+json',
      'Content-Type': 'application/json',
    }
  }
}

export default Http
