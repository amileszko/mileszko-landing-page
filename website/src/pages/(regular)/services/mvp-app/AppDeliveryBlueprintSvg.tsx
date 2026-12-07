import { useId } from "react";

interface AppDeliveryBlueprintSvgProps {
  lead: string
  stages: BlueprintStage[]
  title: string
}

interface BlueprintStage {
  description: string
  shortTitle: string
  timeline: string
  title: string
}

const NODE_WIDTH = 200;
const NODE_GAP = 24;
const NODE_X = 16;
const NODE_Y = 36;

const AppDeliveryBlueprintSvg = ({
  lead,
  stages,
  title,
}: AppDeliveryBlueprintSvgProps) => {
  const titleId = useId();
  const descriptionId = useId();
  const totalWidth = NODE_X * 2 +
    stages.length * NODE_WIDTH +
    (stages.length - 1) * NODE_GAP;

  return (
    <figure className="flex w-full flex-col gap-5">
      <svg
        aria-labelledby={`${titleId} ${descriptionId}`}
        className="
          hidden w-full
          md:block
        "
        role="img"
        viewBox={`0 0 ${totalWidth} 180`}
      >
        <title id={titleId}>{title}</title>
        <desc id={descriptionId}>{lead}</desc>
        {
          stages.map((stage, index) => {
            const x = NODE_X + index * (NODE_WIDTH + NODE_GAP);
            const isLast = index === stages.length - 1;
            const number = String(index + 1)
              .padStart(2, "0");

            return (
              <g key={stage.title}>
                {
                  !isLast && (
                    <line
                      stroke="#0F766E"
                      strokeDasharray="4 5"
                      strokeWidth="1.5"
                      x1={x + NODE_WIDTH}
                      x2={x + NODE_WIDTH + NODE_GAP}
                      y1={NODE_Y + 54}
                      y2={NODE_Y + 54}
                    />
                  )
                }
                <rect
                  fill={index === 0 ? "#F0FDFA" : "#FFFFFF"}
                  height="108"
                  rx="4"
                  stroke={index === 0 ? "#0F766E" : "#D8D7CE"}
                  strokeWidth="1.5"
                  width={NODE_WIDTH}
                  x={x}
                  y={NODE_Y}
                />
                <text
                  fill="#0F766E"
                  fontFamily="'JetBrains Mono', 'Courier New', monospace"
                  fontSize="10"
                  fontWeight="600"
                  letterSpacing="1"
                  x={x + 16}
                  y={NODE_Y + 24}
                >
                  {number}
                </text>
                <text
                  fill="#0A1314"
                  fontFamily="Inter, Arial, sans-serif"
                  fontSize="15"
                  fontWeight="600"
                  x={x + 16}
                  y={NODE_Y + 48}
                >
                  {stage.shortTitle}
                </text>
                <text
                  fill="#5F6B69"
                  fontFamily="'JetBrains Mono', 'Courier New', monospace"
                  fontSize="10"
                  x={x + 16}
                  y={NODE_Y + 70}
                >
                  {stage.timeline}
                </text>
                <line
                  stroke="#E4E4DD"
                  strokeWidth="1"
                  x1={x + 16}
                  x2={x + NODE_WIDTH - 16}
                  y1={NODE_Y + 82}
                  y2={NODE_Y + 82}
                />
                <circle
                  cx={x + NODE_WIDTH - 20}
                  cy={NODE_Y + 24}
                  fill="#0F766E"
                  r="3"
                />
              </g>
            );
          })
        }
      </svg>

      <div className="
        grid gap-3
        md:grid-cols-2
        xl:grid-cols-4
      "
      >
        {
          stages.map((stage, index) => (
            <div
              className="
                flex flex-col gap-1.5 rounded-sm border
                border-border bg-surface p-4
              "
              key={stage.title}
            >
              <span className="font-mono text-[10px] tracking-wider text-brand uppercase">
                {
                  String(index + 1)
                    .padStart(2, "0")
                }
                {" // "}
                {stage.timeline}
              </span>
              <p className="font-heading text-sm font-semibold text-ink">
                {stage.title}
              </p>
              <p className="text-xs leading-5 text-ink-muted">
                {stage.description}
              </p>
            </div>
          ))
        }
      </div>
    </figure>
  );
};

export { AppDeliveryBlueprintSvg, type BlueprintStage };
