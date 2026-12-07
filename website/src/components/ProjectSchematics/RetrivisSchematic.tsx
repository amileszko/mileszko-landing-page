import projectSchematics from "../../constants/projectSchematics.json";
import {
  ProjectSchematic,
  type SchematicEdge,
  type SchematicNode,
} from "./ProjectSchematic";

const copy = projectSchematics.retrivis;

const nodes: SchematicNode[] = [
  { ...copy.nodes.cdn, id: "cdn", x: 20, y: 36 },
  { accent: true, ...copy.nodes.front, id: "front", x: 20, y: 178 },
  { ...copy.nodes.payments, id: "payments", x: 20, y: 320 },
  { ...copy.nodes.auth, id: "auth", x: 246, y: 36 },
  { ...copy.nodes.api, id: "api", x: 246, y: 178 },
  { ...copy.nodes.db, id: "db", x: 246, y: 320 },
  { ...copy.nodes.orchestration, id: "orchestration", x: 472, y: 36 },
  { accent: true, ...copy.nodes.scraper, id: "scraper", x: 472, y: 178 },
  { ...copy.nodes.content, id: "content", x: 472, y: 320 },
  { ...copy.nodes.queue, id: "queue", x: 698, y: 36 },
  { ...copy.nodes.rag, id: "rag", x: 698, y: 320 },
];

const edges: SchematicEdge[] = [
  { d: "M120 178 V120" },
  { d: "M220 220 H246" },
  { d: "M120 262 V320" },
  { d: "M346 178 V120" },
  { d: "M346 262 V320" },
  { d: "M446 220 H459 V78 H472" },
  { d: "M572 120 V178" },
  { d: "M572 262 V320" },
  { d: "M672 220 H685 V78 H698" },
  { d: "M798 120 V320", dashed: true },
  { d: "M672 362 H698", dashed: true },
];

const RetrivisSchematic = () => (
  <ProjectSchematic
    description={copy.description}
    edges={edges}
    nodes={nodes}
    scrollHint={copy.scrollHint}
    title={copy.title}
  />
);

export { RetrivisSchematic };
