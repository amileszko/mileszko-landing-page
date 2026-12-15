import { H3, LedgerCard } from "@components";
import { cn } from "@mileszko-landing-page/ui/classNames";

interface CtoEconomicsColumn {
  eyebrow: string
  featured: boolean
  points: string[]
  price: string
  priceNote: string
  title: string
}

interface CtoEconomicsLedgerProps {
  columns: CtoEconomicsColumn[]
  footnote: string
}

const CtoEconomicsLedger = ({
  columns,
  footnote,
}: CtoEconomicsLedgerProps) => (
  <div className="flex w-full flex-col gap-4">
    <div className="
      grid gap-4
      lg:grid-cols-3
    "
    >
      {
        columns.map(column => (
          <LedgerCard
            className="h-full"
            footer={column.priceNote}
            highlight={column.featured}
            key={column.eyebrow}
            meta={column.eyebrow}
          >
            <div className="flex h-full flex-col gap-4">
              <H3 className="text-h4">{column.title}</H3>
              <p
                className={
                  cn(
                    "font-mono text-h3 font-semibold tracking-tight",
                    column.featured ? "text-brand" : "text-ink",
                  )
                }
              >
                {column.price}
              </p>
              <ul className="flex flex-col gap-3">
                {
                  column.points.map(point => (
                    <li
                      className="flex gap-3 text-sm leading-6 text-ink-secondary"
                      key={point}
                    >
                      <span
                        aria-hidden="true"
                        className={
                          cn(
                            "mt-2 size-1.5 shrink-0 rounded-full",
                            column.featured ? "bg-brand" : "bg-ink-muted/50",
                          )
                        }
                      />
                      {point}
                    </li>
                  ))
                }
              </ul>
            </div>
          </LedgerCard>
        ))
      }
    </div>
    <p className="max-w-3xl text-xs leading-5 text-ink-muted">
      {footnote}
    </p>
  </div>
);

export {
  type CtoEconomicsColumn,
  CtoEconomicsLedger,
  type CtoEconomicsLedgerProps,
};
