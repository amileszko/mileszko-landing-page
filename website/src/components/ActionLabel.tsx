import { useButton } from "@mileszko-landing-page/ui";

import { ActionArrow } from "./ActionArrow";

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
  const isActionLink = variant === "cta-link" || variant === "cta-cockpit-link";
  const shouldRenderArrow = addArrow ||
    isActionLink ||
    variant === "cta-primary" ||
    variant === "chip-link";

  if (!shouldRenderArrow) {
    return children;
  }

  const lastWordIndex = children.search(/\S+$/u);

  if (lastWordIndex === -1) {
    return children;
  }

  const prefix = children.slice(0, lastWordIndex);
  const lastWord = children.slice(lastWordIndex);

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
          <ActionArrow direction={direction} />
        </span>
      </span>
    );
  }

  return (
    <span>
      {prefix}
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        {lastWord}
        <ActionArrow direction={direction} />
      </span>
    </span>
  );
};

export { ActionLabel, type ActionLabelProps };
