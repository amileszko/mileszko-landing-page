import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import {
  buildComputedConfigurationSummary,
  DEFAULT_CONFIGURATOR_STATES,
} from "@mileszko-landing-page/configuration";
import { Readable } from "node:stream";
import { describe, expect, it } from "vitest";

import { createDynamoDbDocument } from "./dynamoDb";

interface SerializedPutRequest {
  Item: Record<string, unknown>
  TableName: string
}

const decodeRequestBody = (body: unknown): string => {
  if (typeof body === "string") {
    return body;
  }

  if (body instanceof Uint8Array) {
    return new TextDecoder()
      .decode(body);
  }

  return "";
};

const createCapturingClient = () => {
  const bodies: SerializedPutRequest[] = [];
  const client = new DynamoDBClient({
    credentials: {
      accessKeyId: "test",
      secretAccessKey: "test",
    },
    region: "eu-central-1",
    requestHandler: {
      handle: (request: { body?: unknown }) => {
        const serialized = decodeRequestBody(request.body);

        if (serialized) {
          bodies.push(JSON.parse(serialized) as SerializedPutRequest);
        }

        return Promise.resolve({
          response: {
            body: Readable.from(["{}"]),
            headers: {},
            statusCode: 200,
          },
        });
      },
    } as never,
  });

  return {
    bodies,
    client,
  };
};

describe(
  "createDynamoDbDocument",
  () => {
    it(
      "strips top-level and nested undefined values during DynamoDB marshalling",
      async () => {
        const { bodies, client } = createCapturingClient();
        const ddb = createDynamoDbDocument(client);
        const summary = buildComputedConfigurationSummary(
          DEFAULT_CONFIGURATOR_STATES.audit,
          "https://mileszko.pl",
        );

        await expect(ddb.send(new PutCommand({
          Item: {
            Configuration: summary,
            Id: "msg-1",
            Metadata: {
              configuration: summary,
              cooperation: "AUDIT",
              nda: undefined,
            },
            Nda: undefined,
          },
          TableName: "ContactMessages",
        })))
          .resolves
          .toBeDefined();

        expect(bodies)
          .toHaveLength(1);
        expect(bodies[0].TableName)
          .toBe("ContactMessages");
        expect(bodies[0].Item)
          .not.toHaveProperty("Nda");

        const configurationMap = (
          bodies[0].Item.Configuration as { M: Record<string, unknown> }
        ).M;

        expect(configurationMap.moduleCode)
          .toEqual({ S: summary.moduleCode });
        expect(configurationMap)
          .not.toHaveProperty("extraNoteLabel");
        expect(configurationMap)
          .not.toHaveProperty("opexLabel");
        expect(configurationMap)
          .not.toHaveProperty("safeStartLabel");

        const metadataMap = (
          bodies[0].Item.Metadata as { M: Record<string, unknown> }
        ).M;

        expect(metadataMap.cooperation)
          .toEqual({ S: "AUDIT" });
        expect(metadataMap)
          .not.toHaveProperty("nda");
      },
    );
  },
);
