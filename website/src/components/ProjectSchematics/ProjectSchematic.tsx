import { useId } from "react";

interface ProjectSchematicProps {
  description: string
  edges: SchematicEdge[]
  nodes: SchematicNode[]
  scrollHint: string
  title: string
}

interface SchematicEdge {
  d: string
  dashed?: boolean
}

interface SchematicNode {
  accent?: boolean
  id: string
  subtitle: string
  title: string
  x: number
  y: number
}

const NODE_HEIGHT = 84;
const NODE_WIDTH = 200;

const ProjectSchematic = ({
  description,
  edges,
  nodes,
  scrollHint,
  title,
}: ProjectSchematicProps) => {
  const titleId = useId();
  const descriptionId = useId();
  const markerId = useId();

  return (
    <div className="flex w-full flex-col gap-2">
      <p className="
        font-mono text-xs text-ink-muted
        lg:hidden
      "
      >
        {scrollHint}
      </p>
      <div
        aria-label={title}
        className="
          w-full overflow-x-auto rounded-sm border border-cockpit-border
          bg-cockpit outline-none
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
        "
        role={title ? "region" : undefined}
        tabIndex={0}
      >
        <svg
          aria-describedby={descriptionId}
          aria-labelledby={titleId}
          className="
            block h-auto w-[920px]
            lg:w-full
          "
          role="img"
          viewBox="0 0 920 440"
        >
          <title id={titleId}>{title}</title>
          <desc id={descriptionId}>{description}</desc>
          <defs>
            <marker
              id={markerId}
              markerHeight="7"
              markerWidth="7"
              orient="auto"
              refX="6"
              refY="3.5"
            >
              <path
                d="M0 0 L7 3.5 L0 7 Z"
                fill="#2DD4BF"
              />
            </marker>
          </defs>
          <rect
            fill="#0A1314"
            height="440"
            width="920"
          />
          {
            edges.map(edge => (
              <path
                d={edge.d}
                fill="none"
                key={`${edge.d}-${edge.dashed ? "async" : "sync"}`}
                markerEnd={`url(#${markerId})`}
                stroke="#0F766E"
                strokeDasharray={edge.dashed ? "5 5" : undefined}
                strokeWidth="1.5"
              />
            ))
          }
          {
            nodes.map(node => (
              <g key={node.id}>
                <rect
                  fill={node.accent ? "#0B2422" : "#101D1E"}
                  height={NODE_HEIGHT}
                  rx="4"
                  stroke={node.accent ? "#0F766E" : "#243538"}
                  strokeWidth="1.5"
                  width={NODE_WIDTH}
                  x={node.x}
                  y={node.y}
                />
                <foreignObject
                  height={NODE_HEIGHT}
                  width={NODE_WIDTH}
                  x={node.x}
                  y={node.y}
                >
                  <div
                    style={
                      {
                        display: "flex",
                        flexDirection: "column",
                        gap: "4px",
                        padding: "10px 14px",
                      }
                    }
                  >
                    <span
                      style={
                        {
                          color: "#F5F5F1",
                          fontFamily: "'Inter', Arial, sans-serif",
                          fontSize: "12.5px",
                          fontWeight: 600,
                          lineHeight: 1.15,
                        }
                      }
                    >
                      {node.title}
                    </span>
                    <span
                      style={
                        {
                          color: "#8FA3A1",
                          fontFamily: "'JetBrains Mono', 'Courier New', monospace",
                          fontSize: "11px",
                          lineHeight: 1.25,
                        }
                      }
                    >
                      {node.subtitle}
                    </span>
                  </div>
                </foreignObject>
              </g>
            ))
          }
        </svg>
      </div>
    </div>
  );
};

export {
  ProjectSchematic,
  type ProjectSchematicProps,
  type SchematicEdge,
  type SchematicNode,
};
