import { H3 } from "./Header";
import { MicroIcon } from "./MicroIcon";

interface IndexedCardHeaderProps {
  icon: React.ComponentProps<typeof MicroIcon>["icon"]
  index: number
  title: string
}

const IndexedCardHeader = ({
  icon,
  index,
  title,
}: IndexedCardHeaderProps) => (
  <div className="flex items-center justify-between gap-3">
    <div className="flex items-center gap-3">
      <MicroIcon icon={icon} />
      <H3 className="text-h4">{title}</H3>
    </div>
    <span className="font-mono text-xs font-semibold text-brand">
      {
        String(index + 1)
          .padStart(
            2,
            "0",
          )
      }
    </span>
  </div>
);

export { IndexedCardHeader, type IndexedCardHeaderProps };
