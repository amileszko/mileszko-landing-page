import projectSchematics from "../../constants/projectSchematics.json";
import { ProjectSchematic } from "./ProjectSchematic";

const copy = projectSchematics.mileszko;

const MileszkoSchematic = () => (
  <ProjectSchematic
    description={copy.description}
    kicker={copy.kicker}
    stages={copy.stages}
    summaryBadge={copy.summaryBadge}
    title={copy.title}
  />
);

export { MileszkoSchematic };
