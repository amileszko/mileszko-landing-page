import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../..");

const DOCKERFILES = [
  "admin/Dockerfile",
  "website/Dockerfile",
  "api/Dockerfile",
];

const INSTALL_COMMAND = "RUN pnpm install --frozen-lockfile";

interface WorkspaceManifest {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  name?: string
}

interface WorkspacePackage {
  directory: string
  manifest: WorkspaceManifest
}

const readText = (relativePath: string): string =>
  fs.readFileSync(
    path.join(ROOT, relativePath),
    "utf8",
  );

const readManifest = (relativePath: string): WorkspaceManifest =>
  JSON.parse(readText(relativePath)) as WorkspaceManifest;

const workspacePackages = (): WorkspacePackage[] => {
  const packageDirectories = fs.readdirSync(
    path.join(ROOT, "packages"),
    { withFileTypes: true },
  )
    .filter(entry => entry.isDirectory())
    .map(entry => `packages/${entry.name}`);

  return [
    "admin",
    "api",
    "cdk",
    "website",
    ...packageDirectories,
  ].map(directory => ({
    directory,
    manifest: readManifest(`${directory}/package.json`),
  }));
};

const copiedManifestDirectories = (dockerfile: string): Set<string> => {
  const installIndex = dockerfile.indexOf(INSTALL_COMMAND);

  if (installIndex === -1) {
    throw new Error("Dockerfile does not run a frozen pnpm install.");
  }

  const buildSection = dockerfile.slice(0, installIndex);
  const directories = new Set<string>();

  for (
    const match of buildSection.matchAll(
      /^COPY\s+(\S+)\/package\.json\s+/gmu,
    )
  ) {
    directories.add(match[1]);
  }

  return directories;
};

describe(
  "Dockerfile workspace manifests",
  () => {
    it(
      "copies the manifest of every copied workspace package dependency before install",
      () => {
        const packages = workspacePackages();
        const packagesByDirectory = new Map(
          packages.map(workspacePackage => [
            workspacePackage.directory,
            workspacePackage,
          ]),
        );
        const directoriesByName = new Map(
          packages.map(workspacePackage => [
            workspacePackage.manifest.name ?? "",
            workspacePackage.directory,
          ]),
        );

        for (const dockerfilePath of DOCKERFILES) {
          const dockerfile = readText(dockerfilePath);
          const copiedDirectories = copiedManifestDirectories(dockerfile);

          for (const directory of copiedDirectories) {
            const workspacePackage = packagesByDirectory.get(directory);

            if (!workspacePackage) {
              throw new Error(
                `${dockerfilePath} copies unknown workspace manifest: ${directory}`,
              );
            }

            const dependencies = {
              ...workspacePackage.manifest.dependencies,
              ...workspacePackage.manifest.devDependencies,
            };

            for (const dependencyName of Object.keys(dependencies)) {
              if (!dependencyName.startsWith("@mileszko-landing-page/")) {
                continue;
              }

              const dependencyDirectory = directoriesByName.get(
                dependencyName,
              );

              if (!dependencyDirectory) {
                throw new Error(
                  `Unknown workspace dependency ${dependencyName} in ${directory}.`,
                );
              }

              expect(
                copiedDirectories.has(dependencyDirectory),
                `${dockerfilePath} copies ${directory}/package.json (depends on ${dependencyName}) but not ${dependencyDirectory}/package.json before install.`,
              )
                .toBe(true);
            }
          }
        }
      },
    );

    it(
      "copies every workspace manifest before install in all Dockerfiles",
      () => {
        const workspaceDirectories = new Set(
          workspacePackages()
            .map(workspacePackage => workspacePackage.directory),
        );

        for (const dockerfilePath of DOCKERFILES) {
          const copiedDirectories = copiedManifestDirectories(
            readText(dockerfilePath),
          );

          expect(
            copiedDirectories,
            `${dockerfilePath} must copy every workspace manifest before install.`,
          )
            .toEqual(workspaceDirectories);
        }
      },
    );

    it(
      "keeps website free of api source/builds and admin free of contact source",
      () => {
        const websiteDockerfile = readText("website/Dockerfile");

        expect(websiteDockerfile)
          .not.toMatch(/^COPY\s+api\/?\s/mu);
        expect(websiteDockerfile)
          .not.toContain("@mileszko-landing-page/api build");

        const adminDockerfile = readText("admin/Dockerfile");

        expect(adminDockerfile)
          .not.toMatch(/^COPY\s+packages\/contact\/?\s/mu);
        expect(adminDockerfile)
          .toMatch(/^COPY\s+packages\/contact\/package\.json\s/mu);
      },
    );
  },
);
