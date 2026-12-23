type ApiKey = string

type ProfileConfig = {
  apiKey: ApiKey;
  mediaApiHost: URL;
  name: string;
}

type Config = {
  profiles: ProfileConfig[];
}

export type {
  ApiKey,
  Config,
  ProfileConfig,
}
