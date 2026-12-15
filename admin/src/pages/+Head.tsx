import { publicEnv } from "../config/publicEnv";
import "../styles.css";

const Head = () => (
  <>
    <meta content="noindex, nofollow" name="robots" />
    <meta content="width=device-width, initial-scale=1" name="viewport" />
    <link href="data:," rel="icon" />
    <link href={publicEnv.apiBase} rel="preconnect" />
  </>
);

export { Head };
