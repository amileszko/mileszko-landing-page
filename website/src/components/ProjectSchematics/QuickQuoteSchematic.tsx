import projectSchematics from "../../constants/projectSchematics.json";
import {
  ProjectSchematic,
  type SchematicEdge,
  type SchematicNode,
} from "./ProjectSchematic";

const copy = projectSchematics.quickQuote;

const nodes: SchematicNode[] = [
  { accent: true, ...copy.nodes.panel, id: "panel", x: 20, y: 178 },
  { ...copy.nodes.api, id: "api", x: 246, y: 178 },
  { ...copy.nodes.events, id: "events", x: 246, y: 36 },
  { ...copy.nodes.stripe, id: "stripe", x: 246, y: 320 },
  { ...copy.nodes.storage, id: "storage", x: 472, y: 36 },
  { ...copy.nodes.speech, id: "speech", x: 472, y: 178 },
  { ...copy.nodes.openai, id: "openai", x: 472, y: 320 },
  { ...copy.nodes.aggregate, id: "aggregate", x: 698, y: 36 },
  { accent: true, ...copy.nodes.pdf, id: "pdf", x: 698, y: 178 },
];

const edges: SchematicEdge[] = [
  { d: "M220 220 H246" },
  { d: "M220 220 H233 V362 H246" },
  { d: "M346 320 V262" },
  { d: "M346 178 V120" },
  { d: "M446 220 H459 V78 H472" },
  { d: "M446 78 H465 V220 H472" },
  { d: "M572 120 V178" },
  { d: "M572 262 V320" },
  { d: "M672 362 H685 V78 H698" },
  { d: "M798 120 V178" },
];

const QuickQuoteSchematic = () => (
  <ProjectSchematic
    description={copy.description}
    edges={edges}
    nodes={nodes}
    scrollHint={copy.scrollHint}
    title={copy.title}
  />
);

export { QuickQuoteSchematic };
