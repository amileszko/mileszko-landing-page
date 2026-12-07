import projectSchematics from "../../constants/projectSchematics.json";
import {
  ProjectSchematic,
  type SchematicEdge,
  type SchematicNode,
} from "./ProjectSchematic";

const copy = projectSchematics.apetit;

const nodes: SchematicNode[] = [
  { accent: true, ...copy.nodes.guest, id: "guest", x: 20, y: 178 },
  { ...copy.nodes.tag, id: "tag", x: 246, y: 36 },
  { ...copy.nodes.menu, id: "menu", x: 246, y: 178 },
  { ...copy.nodes.call, id: "call", x: 246, y: 320 },
  { ...copy.nodes.reorder, id: "reorder", x: 472, y: 36 },
  { ...copy.nodes.order, id: "order", x: 472, y: 178 },
  { ...copy.nodes.bill, id: "bill", x: 472, y: 320 },
  { ...copy.nodes.staff, id: "staff", x: 698, y: 178 },
  { ...copy.nodes.venue, id: "venue", x: 698, y: 320 },
];

const edges: SchematicEdge[] = [
  { d: "M220 220 H233 V78 H246" },
  { d: "M220 220 H246" },
  { d: "M120 262 V362 H246" },
  { d: "M346 120 V178" },
  { d: "M446 220 H472" },
  { d: "M572 178 V120" },
  { d: "M572 262 V320" },
  { d: "M672 78 H685 V206 H698" },
  { d: "M672 220 H698" },
  { d: "M672 362 H681 V234 H698" },
  { d: "M346 404 V430 H690 V248 H698" },
  { d: "M798 262 V320" },
];

const ApetitSchematic = () => (
  <ProjectSchematic
    description={copy.description}
    edges={edges}
    nodes={nodes}
    scrollHint={copy.scrollHint}
    title={copy.title}
  />
);

export { ApetitSchematic };
