import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { createStaticServer, resolveSafeFile } from "./staticServer.mjs";

const createFixture = async () => {
  const parent = await fs.mkdtemp(
    path.join(
      os.tmpdir(),
      "static-server-",
    ),
  );
  const root = path.join(
    parent,
    "app",
  );

  await fs.mkdir(
    path.join(
      root,
      "nested",
    ),
    { recursive: true },
  );
  await fs.writeFile(
    path.join(
      parent,
      "secret.txt",
    ),
    "secret",
  );
  await fs.writeFile(
    path.join(
      root,
      "index.html",
    ),
    "home",
  );
  await fs.writeFile(
    path.join(
      root,
      "nested",
      "index.html",
    ),
    "nested",
  );
  await fs.writeFile(
    path.join(
      root,
      "app.js",
    ),
    "script",
  );
  await fs.mkdir(
    path.join(
      parent,
      "app-other",
    ),
    { recursive: true },
  );
  await fs.writeFile(
    path.join(
      parent,
      "app-other",
      "secret.txt",
    ),
    "sibling-secret",
  );

  return { parent, root };
};

describe(
  "resolveSafeFile",
  () => {
    it(
      "rejects traversal outside the root",
      async () => {
        const fixture = await createFixture();

        try {
          expect(resolveSafeFile(
            fixture.root,
            "/../../secret.txt",
          ))
            .toBeUndefined();
        }
        finally {
          await fs.rm(
            fixture.parent,
            {
              force: true,
              recursive: true,
            },
          );
        }
      },
    );

    it(
      "rejects a null byte in the path",
      async () => {
        const fixture = await createFixture();

        try {
          expect(resolveSafeFile(
            fixture.root,
            "/%00",
          ))
            .toBeUndefined();
        }
        finally {
          await fs.rm(
            fixture.parent,
            {
              force: true,
              recursive: true,
            },
          );
        }
      },
    );

    it(
      "rejects malformed percent encoding",
      async () => {
        const fixture = await createFixture();

        try {
          expect(resolveSafeFile(
            fixture.root,
            "/%E0%A4%A",
          ))
            .toBeUndefined();
        }
        finally {
          await fs.rm(
            fixture.parent,
            {
              force: true,
              recursive: true,
            },
          );
        }
      },
    );

    it(
      "rejects paths into sibling directories sharing the root prefix",
      async () => {
        const fixture = await createFixture();

        try {
          expect(resolveSafeFile(
            fixture.root,
            "/../app-other/secret.txt",
          ))
            .toBeUndefined();
        }
        finally {
          await fs.rm(
            fixture.parent,
            {
              force: true,
              recursive: true,
            },
          );
        }
      },
    );

    it(
      "serves a directory through its index file",
      async () => {
        const fixture = await createFixture();

        try {
          expect(resolveSafeFile(
            fixture.root,
            "/nested",
          ))
            .toBe(path.join(
              fixture.root,
              "nested",
              "index.html",
            ));
          expect(resolveSafeFile(
            fixture.root,
            "/app.js",
          ))
            .toBe(path.join(
              fixture.root,
              "app.js",
            ));
        }
        finally {
          await fs.rm(
            fixture.parent,
            {
              force: true,
              recursive: true,
            },
          );
        }
      },
    );
  },
);

describe(
  "createStaticServer",
  () => {
    it(
      "serves missing files as text/plain 404s",
      async () => {
        const server = createStaticServer({
          contentTypes: new Map([[".js", "text/javascript; charset=utf-8"]]),
          headers: {},
          label: "test",
          port: 0,
          resolveRequest: () => {
            return {};
          },
        });

        await new Promise<void>((resolve) => {
          server.once(
            "listening",
            () => {
              resolve();
            },
          );
        });

        try {
          const address = server.address();

          if (address === null || typeof address === "string") {
            throw new Error("expected a TCP address");
          }

          const response = await fetch(
            `http://127.0.0.1:${address.port}/missing.js`,
          );

          expect(response.status)
            .toBe(404);
          expect(response.headers.get("content-type"))
            .toBe("text/plain; charset=utf-8");
          expect(await response.text())
            .toBe("Not found");
        }
        finally {
          await new Promise<void>((resolve) => {
            server.close(() => {
              resolve();
            });
          });
        }
      },
    );
  },
);
