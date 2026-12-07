import { usePageContext } from "vike-react/usePageContext";

const extractGuideId = (urlPathname: string) => {
  return urlPathname.split("/")[2];
};

const useGuideId = () => {
  const { urlPathname } = usePageContext();

  return extractGuideId(urlPathname);
};

export { extractGuideId, useGuideId };
