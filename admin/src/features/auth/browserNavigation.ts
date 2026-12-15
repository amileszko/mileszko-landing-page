interface BrowserNavigation {
  assign: (url: string) => void
  readHref: () => string
  readOrigin: () => string
  reload: () => void
  replacePath: (path: string) => void
}

const browserNavigation: BrowserNavigation = {
  assign: (url) => {
    location.assign(url);
  },
  readHref: () => location.href,
  readOrigin: () => location.origin,
  reload: () => {
    location.reload();
  },
  replacePath: (path) => {
    history.replaceState(
      {},
      "",
      path,
    );
  },
};

export { type BrowserNavigation, browserNavigation };
