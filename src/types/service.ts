type Data = {
  description: string;
}

type Service = {
  href: URL;
  rel: string;
}

type Services = {
  data: Data;
  links: Service[];
}

export type {
  Data,
  Service,
  Services,
}
