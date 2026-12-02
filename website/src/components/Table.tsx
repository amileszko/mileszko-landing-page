import { cn } from "@utils/classNameUtils";

import { SmallBlock } from "./Block";
import { Card } from "./Card";
import { H4, MonoLabel } from "./Header";
import { PrimaryParagraph } from "./Paragraph";

interface TableProps extends React.ComponentProps<"div"> {
  headers: string[]
  highlightLastColumn?: boolean
  rows: string[][]
}

const Table = ({
  className,
  headers,
  highlightLastColumn = false,
  rows,
  ...props
}: TableProps) => {
  const lastColumnIndex = headers.length - 1;

  return (
    <div
      className={
        cn(
          "w-full overflow-hidden",
          className,
        )
      }
      {...props}
    >
      <div
        className={
          `
            hidden
            lg:block
          `
        }
      >
        <Card className="overflow-hidden p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-surface-muted">
                {
                  headers.map((header, index) => (
                    <th
                      className={
                        cn(
                          "p-4 text-left font-heading font-medium",
                          highlightLastColumn && index === lastColumnIndex ?
                            "font-mono text-brand" :
                            "text-ink",
                          index === 0 ? "w-1/4" : "w-1/4",
                        )
                      }
                      key={header}
                    >
                      {header}
                    </th>
                  ))
                }
              </tr>
            </thead>
            <tbody>
              {
                rows.map(row => (
                  <tr
                    className={
                      `
                        border-b border-border transition-colors duration-200
                        last:border-b-0
                      `
                    }
                    key={row.join("-")}
                  >
                    {
                      row.map((cell, cellIndex) => (
                        <td
                          className={
                            cn(
                              "p-4 align-top text-sm",
                              cellIndex === 0 ?
                                "font-medium text-ink" :
                                (highlightLastColumn && cellIndex ===
                                lastColumnIndex ?
                                  "font-mono font-medium text-brand" :
                                  "text-ink-secondary"),
                            )
                          }
                          key={cell}
                        >
                          {cell}
                        </td>
                      ))
                    }
                  </tr>
                ))
              }
            </tbody>
          </table>
        </Card>
      </div>

      <div
        className={
          `
            flex flex-col gap-4
            lg:hidden
          `
        }
      >
        {
          rows.map(row => (
            <Card key={row.join("-")}>
              <SmallBlock>
                <H4>{row[0]}</H4>
                <SmallBlock>
                  {
                    headers.slice(1)
                      .map((header, headerIndex) => {
                        const actualColumnIndex = headerIndex + 1;
                        const isHighlighted =
                          highlightLastColumn &&
                          actualColumnIndex === lastColumnIndex;

                        return (
                          <div key={header}>
                            <MonoLabel>
                              {header}
                            </MonoLabel>
                            <PrimaryParagraph
                              className={
                                cn(
                                  "text-sm",
                                  isHighlighted ?
                                    "font-mono font-medium text-brand" :
                                    "text-ink-secondary",
                                )
                              }
                            >
                              {row[actualColumnIndex]}
                            </PrimaryParagraph>
                          </div>
                        );
                      })
                  }
                </SmallBlock>
              </SmallBlock>
            </Card>
          ))
        }
      </div>
    </div>
  );
};

export { Table };
