import { LOCAL_HOSTNAMES } from "../../utils/localHostnames";

const isSafeAttachmentUrl = (
  value: string,
  pageProtocol: string,
): boolean => {
  try {
    const url = new URL(value);
    const isLocalDevelopment = pageProtocol === "http:" &&
      LOCAL_HOSTNAMES.has(url.hostname);

    return url.protocol === "https:" ||
      (url.protocol === "http:" && isLocalDevelopment);
  }
  catch {
    return false;
  }
};

export { isSafeAttachmentUrl };
