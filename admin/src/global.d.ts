declare global {
  namespace Vike {
    interface PageContext {
      Page: () => React.JSX.Element
    }
  }
}

export {};
