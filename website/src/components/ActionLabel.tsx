import { ActionArrow } from "./ActionArrow";
import { useButton } from "./Button/Button";

const TRAILING_ARROW_PATTERN = /^(.*?)([\s\u{A0}]*)([→↗←])$/u;

interface ActionLabelProps {
  addArrow?: boolean
  children: string
  direction?: "back" | "down" | "external" | "forward" | "up"
}

const ActionLabel = ({
  addArrow = false,
  children,
  direction = "forward",
}: ActionLabelProps) => {
  const { variant } = useButton();
  const match = TRAILING_ARROW_PATTERN.exec(children);
  const trailingArrow = match?.[3];
  const isActionLink = variant === "cta-link" || variant === "cta-cockpit-link";
  const shouldRenderArrow = Boolean(trailingArrow) ||
    addArrow ||
    isActionLink ||
    variant === "cta-primary" ||
    variant === "chip-link";

  if (!shouldRenderArrow) {
    return children;
  }

  const text = match?.[1] ?? children;
  const labelledDirection = trailingArrow === "↗" ?
    "external" :
    (trailingArrow === "←" ? "back" : direction);
  const lastWordIndex = text.search(/\S+$/u);

  if (lastWordIndex === -1) {
    return children;
  }

  const prefix = text.slice(0, lastWordIndex);
  const lastWord = text.slice(lastWordIndex);

  if (isActionLink) {
    const underlineClass = variant === "cta-cockpit-link" ?
      `
        decoration-brand-bright decoration-1 underline-offset-4
        group-hover/btn:underline
      ` :
      `
        decoration-brand-hover decoration-1 underline-offset-4
        group-hover/btn:underline
      `;

    return (
      <span>
        <span className={underlineClass}>{prefix}</span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className={underlineClass}>{lastWord}</span>
          <ActionArrow direction={labelledDirection} />
        </span>
      </span>
    );
  }

  return (
    <span>
      {prefix}
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        {lastWord}
        <ActionArrow direction={labelledDirection} />
      </span>
    </span>
  );
};

export { ActionLabel, type ActionLabelProps };
