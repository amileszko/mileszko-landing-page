import { publicEnv } from "../config/publicEnv";
import "../styles.css";

const Head = () => (
  <>
    <meta content="noindex, nofollow" name="robots" />
    <meta
      content="width=device-width, initial-scale=1, viewport-fit=cover"
      name="viewport"
    />
    <meta content="light" name="color-scheme" />
    <meta content="#0A1314" name="theme-color" />
    <link href="data:," rel="icon" />
    <link href={publicEnv.apiBase} rel="preconnect" />
  </>
);

export { Head };
