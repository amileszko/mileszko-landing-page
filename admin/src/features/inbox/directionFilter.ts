const DIRECTION_FILTERS = [
  "all",
  "inbound",
  "outbound",
] as const;

type DirectionFilter = (typeof DIRECTION_FILTERS)[number];

const parseDirectionFilter = (
  value: null | string | undefined,
): DirectionFilter =>
  value === "inbound" || value === "outbound" ?
    value :
    "all";

const readDirectionFilter = (href: string): DirectionFilter =>
  parseDirectionFilter(new URL(href).searchParams.get("direction"));

const buildDirectionPath = (
  href: string,
  direction: DirectionFilter,
): string => {
  const url = new URL(href);

  if (direction === "all") {
    url.searchParams.delete("direction");
  }
  else {
    url.searchParams.set("direction", direction);
  }

  return `${url.pathname}${url.search}${url.hash}`;
};

export {
  buildDirectionPath,
  DIRECTION_FILTERS,
  type DirectionFilter,
  parseDirectionFilter,
  readDirectionFilter,
};
