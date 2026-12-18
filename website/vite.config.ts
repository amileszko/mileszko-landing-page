import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import { config as dotenvConfig } from "dotenv";
import path from "node:path";
import vike from "vike/plugin";
import { defineConfig } from "vite";
import mkcert from "vite-plugin-mkcert";

const requiredPublicEnvVars = ["API_URL"];
const optionalPublicEnvVars = ["GOOGLE_TAG_MANAGER_ID"];

export default defineConfig(({ command }) => {
  dotenvConfig();

  const port = 3000;

  for (const key of requiredPublicEnvVars) {
    if (!process.env[key]) {
      throw new Error(`Missing environment variable: ${key}`);
    }

    process.env[`VITE_${key}`] = process.env[key];
  }

  for (const key of optionalPublicEnvVars) {
    if (process.env[key]) {
      process.env[`VITE_${key}`] = process.env[key];
    }
  }

  const hostName = process.env.HOST_NAME;

  if (command === "build" && !hostName) {
    throw new Error("Missing environment variable: HOST_NAME");
  }

  process.env.VITE_HOST_NAME = hostName ?? `https://localhost:${port}`;

  return {
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: "lucide-icons",
                test: /node_modules\/lucide-react/,
              },
              {
                name: "vendor-radix",
                test: /node_modules\/@radix-ui/,
              },
              {
                name: "vendor-zod",
                test: /node_modules\/zod/,
              },
            ],
          },
        },
      },
      sourcemap: process.env.E2E_COVERAGE === "1",
    },

    plugins: [
      tailwindcss(),
      react(),
      mkcert(),
      vike(),
    ],

    preview: {
      host: "0.0.0.0",
      port,
    },

    resolve: {
      alias: {
        "@components": path.resolve(
          import.meta.dirname,
          "src/components",
        ),
        "@utils": path.resolve(
          import.meta.dirname,
          "src/utils",
        ),
      },
    },

    server: {
      host: "0.0.0.0",
      port,
    },
  };
});
