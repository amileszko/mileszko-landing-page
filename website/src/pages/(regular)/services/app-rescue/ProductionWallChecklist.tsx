import { Table } from "@components";

interface ProductionWallChecklistProps {
  caption: string
  headers: string[]
  items: ProductionWallItem[]
  note: string
  scrollHint: string
}

interface ProductionWallItem {
  fix: string
  gap: string
  risk: string
}

const ProductionWallChecklist = ({
  caption,
  headers,
  items,
  note,
  scrollHint,
}: ProductionWallChecklistProps) => (
  <div className="flex w-full flex-col gap-4">
    <Table
      caption={caption}
      headers={headers}
      highlightLastColumn
      rows={
        items.map(item => [
          item.gap,
          item.risk,
          item.fix,
        ])
      }
      scrollHint={scrollHint}
    />
    <p className="max-w-3xl text-xs leading-5 text-ink-muted">
      {note}
    </p>
  </div>
);

export {
  ProductionWallChecklist,
  type ProductionWallChecklistProps,
  type ProductionWallItem,
};
