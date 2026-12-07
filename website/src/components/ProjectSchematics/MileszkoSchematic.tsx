import projectSchematics from "../../constants/projectSchematics.json";
import {
  ProjectSchematic,
  type SchematicEdge,
  type SchematicNode,
} from "./ProjectSchematic";

const copy = projectSchematics.mileszko;

const nodes: SchematicNode[] = [
  { accent: true, ...copy.nodes.browser, id: "browser", x: 20, y: 178 },
  { ...copy.nodes.cdn, id: "cdn", x: 246, y: 36 },
  { ...copy.nodes.api, id: "api", x: 246, y: 178 },
  { ...copy.nodes.admin, id: "admin", x: 246, y: 320 },
  { ...copy.nodes.static, id: "static", x: 472, y: 36 },
  { ...copy.nodes.compute, id: "compute", x: 472, y: 178 },
  { ...copy.nodes.database, id: "database", x: 698, y: 36 },
  { ...copy.nodes.email, id: "email", x: 698, y: 178 },
];

const edges: SchematicEdge[] = [
  { d: "M220 220 H233 V78 H246" },
  { d: "M220 220 H246" },
  { d: "M120 262 V362 H246" },
  { d: "M346 320 V262" },
  { d: "M446 78 H472" },
  { d: "M446 220 H472" },
  { d: "M672 220 H685 V78 H698" },
  { d: "M672 220 H698" },
];

const MileszkoSchematic = () => (
  <ProjectSchematic
    description={copy.description}
    edges={edges}
    nodes={nodes}
    scrollHint={copy.scrollHint}
    title={copy.title}
  />
);

export { MileszkoSchematic };
