import { type Server } from "node:http";

interface StaticResponse {
  body?: string
  contentType?: string
  file?: string
  redirect?: string
  status?: number
}

interface StaticServerOptions {
  contentTypes: Map<string, string>
  headers: Record<string, string>
  label: string
  port: number
  resolveRequest: (url: URL) => StaticResponse
}

const createStaticServer: (options: StaticServerOptions) => Server;
const resolveSafeFile: (
  root: string,
  pathname: string,
) => string | undefined;

export { createStaticServer, resolveSafeFile };
