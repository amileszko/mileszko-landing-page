import { cn } from "@utils/classNameUtils";

interface TableProps extends React.ComponentProps<"div"> {
  caption?: string
  headers: string[]
  highlightLastColumn?: boolean
  rows: string[][]
  scrollHint?: string
}

const Table = ({
  caption,
  className,
  headers,
  highlightLastColumn = false,
  rows,
  scrollHint,
  ...props
}: TableProps) => {
  const lastColumnIndex = headers.length - 1;

  return (
    <div
      className={cn("w-full", className)}
      {...props}
    >
      {
        scrollHint && (
          <p className="
            mb-2 font-mono text-xs text-ink-muted
            md:hidden
          "
          >
            {scrollHint}
          </p>
        )
      }

      <div
        aria-label={caption}
        className={
          `
            w-full overflow-x-auto rounded-sm border border-border
            bg-surface outline-none
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
          `
        }
        role={caption ? "region" : undefined}
        tabIndex={0}
      >
        <table className="w-full border-collapse text-left">
          {
            caption && <caption className="sr-only">{caption}</caption>
          }
          <thead>
            <tr className={
              `
                border-b border-border bg-surface-muted text-xs font-semibold
                tracking-wider text-ink-muted uppercase
              `
            }
            >
              {
                headers.map((header, index) => {
                  const isFirstColumn = index === 0;
                  const isHighlighted = highlightLastColumn &&
                    index === lastColumnIndex;

                  return (
                    <th
                      className={
                        cn(
                          "px-4 py-3.5 text-left",
                          isFirstColumn && `
                            sticky left-0 z-10 max-w-52 min-w-40
                            border-r border-border bg-surface-muted
                          `,
                          isHighlighted && "min-w-56 border-t-2 border-t-brand bg-brand-soft text-brand",
                        )
                      }
                      key={header}
                      scope="col"
                    >
                      {header}
                    </th>
                  );
                })
              }
            </tr>
          </thead>
          <tbody>
            {
              rows.map(row => (
                <tr
                  className="
                    border-b border-border
                    last:border-b-0
                  "
                  key={row.join("-")}
                >
                  {
                    row.map((cell, cellIndex) => {
                      const isFirstColumn = cellIndex === 0;
                      const isHighlighted = highlightLastColumn &&
                        cellIndex === lastColumnIndex;

                      return (
                        <td
                          className={
                            cn(
                              "px-4 py-3.5 align-top text-sm",
                              isFirstColumn ?
                                `
                                  sticky left-0 z-10 max-w-52 min-w-40
                                  border-r border-border bg-surface font-semibold text-ink
                                ` :
                                (isHighlighted ?
                                  "min-w-56 bg-brand-soft/45 font-medium text-ink" :
                                  "min-w-52 text-ink-secondary"),
                            )
                          }
                          key={headers[cellIndex] ?? cell}
                        >
                          {cell}
                        </td>
                      );
                    })
                  }
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
    </div>
  );
};

export { Table };
