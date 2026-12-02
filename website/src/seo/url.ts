const buildSiteUrl = (hostName: string, path: string): string => {
  const normalizedHost = hostName.endsWith("/") ?
    hostName.slice(0, -1) :
    hostName;

  return `${normalizedHost}${path}`;
};

export { buildSiteUrl };
