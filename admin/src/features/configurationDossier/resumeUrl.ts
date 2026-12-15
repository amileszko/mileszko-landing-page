import { LOCAL_HOSTNAMES } from "../../utils/localHostnames";

const CONFIGURATOR_PATH = "/wycena";

const isSafeConfiguratorResumeUrl = (
  value: string | undefined,
  websiteOrigin: string,
): boolean => {
  try {
    const url = new URL(String(value));
    const configuredOrigin = new URL(websiteOrigin);
    const isLocalOrigin = LOCAL_HOSTNAMES.has(configuredOrigin.hostname);

    const isAllowedProtocol = url.protocol === "https:" ||
      (url.protocol === "http:" && isLocalOrigin);

    return isAllowedProtocol &&
      url.origin === configuredOrigin.origin &&
      url.pathname === CONFIGURATOR_PATH;
  }
  catch {
    return false;
  }
};

export { isSafeConfiguratorResumeUrl };
