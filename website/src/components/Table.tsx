import { cn } from "@mileszko-landing-page/ui/classNames";

import { ActionArrow } from "./ActionArrow";

interface TableProps extends React.ComponentProps<"div"> {
  alwaysShowScrollHint?: boolean
  caption?: string
  compactColumns?: number[]
  headers: string[]
  highlightLastColumn?: boolean
  rows: string[][]
  scrollHint?: string
}

const Table = ({
  alwaysShowScrollHint = false,
  caption,
  className,
  compactColumns,
  headers,
  highlightLastColumn = false,
  rows,
  scrollHint,
  ...props
}: TableProps) => {
  const lastColumnIndex = headers.length - 1;
  const isCompactColumn = (index: number) =>
    compactColumns?.includes(index) ?? false;

  return (
    <div
      className={cn("w-full", className)}
      {...props}
    >
      {
        scrollHint && (
          <p className={
            cn(
              "mb-2 font-mono text-xs text-ink-muted",
              !alwaysShowScrollHint && "md:hidden",
            )
          }
          >
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              {scrollHint}
              <ActionArrow />
            </span>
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
                          `
                            px-3 py-3 text-left
                            md:px-4 md:py-3.5
                          `,
                          isFirstColumn && `
                            sticky left-0 z-10 w-32 max-w-32
                            min-w-32 border-r border-border bg-surface-muted
                            md:w-auto md:max-w-56 md:min-w-44
                          `,
                          isHighlighted && `
                            max-w-52 min-w-52 border-t-2 border-t-brand bg-brand-soft
                            text-brand
                            md:max-w-none md:min-w-56
                          `,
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
                              `
                                px-3 py-3 align-top text-xs
                                md:px-4 md:py-3.5 md:text-sm
                              `,
                              isFirstColumn ?
                                `
                                  sticky left-0 z-10 w-32 max-w-32
                                  min-w-32 border-r border-border bg-surface font-semibold
                                  text-ink
                                  md:w-auto md:max-w-56 md:min-w-44
                                ` :
                                (isHighlighted ?
                                  `
                                    max-w-52 min-w-52 bg-brand-soft/45 font-medium text-ink
                                    md:max-w-none md:min-w-56
                                  ` :
                                  `
                                    max-w-52 min-w-52 text-ink-secondary
                                    md:max-w-none md:min-w-56
                                  `),
                              isCompactColumn(cellIndex) &&
                              !isHighlighted &&
                              "md:max-w-40 md:min-w-36",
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
