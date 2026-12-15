import { Separator } from "@mileszko-landing-page/ui";
/* eslint-disable jsx-a11y/no-noninteractive-tabindex -- Scrollable tables need a keyboard focus target (WCAG 2.1.1). */
import { cn } from "@mileszko-landing-page/ui/classNames";
import {
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { usePageContext } from "vike-react/usePageContext";

import { BlockQuote } from "./BlockQuote";
import { H1, H2, H3, H4 } from "./Header";
import { PrimaryParagraph } from "./Paragraph";
import { Strong } from "./Strong";
import { TextLink } from "./TextLink";

interface GuideHeading {
  id: string
  level: 2 | 3
  line: number
  text: string
}

interface MarkdownArticleProps extends React.ComponentProps<"article"> {
  markdown: string
}

const stripInlineMarkdown = (value: string): string => value
  .replaceAll(/\[([^\]]+)\]\([^)]+\)/gu, "$1")
  .replaceAll(/[*_`~]/gu, "")
  .trim();

const slugifyHeading = (value: string): string => stripInlineMarkdown(value)
  .toLowerCase()
  .replaceAll(/[łŁ]/g, "l")
  .normalize("NFD")
  .replaceAll(/[\u{300}-\u{36F}]/gu, "")
  .replaceAll(/[^a-z0-9]+/gu, "-")
  .replaceAll(/^-|-$/gu, "");

const extractGuideHeadings = (markdown: string): GuideHeading[] => {
  const headings: GuideHeading[] = [];
  const counts = new Map<string, number>();
  let isCodeFence = false;
  let lineNumber = 0;

  for (const line of markdown.split("\n")) {
    lineNumber += 1;

    if (line.trimStart()
      .startsWith("```")) {
      isCodeFence = !isCodeFence;
      continue;
    }

    if (isCodeFence) {
      continue;
    }

    const match = /^(#{2,3})\s+(.+)$/u.exec(line);

    if (!match) {
      continue;
    }

    const level = match[1].length as 2 | 3;
    const text = stripInlineMarkdown(match[2]);
    const baseId = slugifyHeading(text);
    const count = counts.get(baseId) ?? 0;

    counts.set(
      baseId,
      count + 1,
    );
    headings.push({
      id: count === 0 ? baseId : `${baseId}-${count + 1}`,
      level,
      line: lineNumber,
      text,
    });
  }

  return headings;
};

interface MarkdownTableProps {
  children: ReactNode
  hint: string
  label: string
}

const MarkdownTable = ({
  children,
  hint,
  label,
}: MarkdownTableProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasOverflow, setHasOverflow] = useState<boolean | undefined>(
    undefined,
  );

  useEffect(
    () => {
      const container = containerRef.current;

      if (!container) {
        return;
      }

      const updateOverflow = () => {
        setHasOverflow(container.scrollWidth > container.clientWidth + 1);
      };

      updateOverflow();

      if (typeof ResizeObserver === "undefined") {
        globalThis.addEventListener(
          "resize",
          updateOverflow,
        );

        return () => {
          globalThis.removeEventListener(
            "resize",
            updateOverflow,
          );
        };
      }

      const observer = new ResizeObserver(updateOverflow);

      observer.observe(container);

      return () => {
        observer.disconnect();
      };
    },
    [],
  );

  return (
    <div className="my-6 w-full">
      <p className={
        cn(
          "mb-2 font-mono text-xs text-ink-muted",
          hasOverflow === undefined && "md:hidden",
          hasOverflow === false && "hidden",
        )
      }
      >
        {hint}
      </p>
      <div
        aria-label={label}
        className="
          w-full overflow-x-auto rounded-sm border border-border
          outline-none
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
        "
        ref={containerRef}
        role="region"
        tabIndex={0}
      >
        <table className="w-full min-w-[44rem] border-collapse">
          {children}
        </table>
      </div>
    </div>
  );
};

const MarkdownArticle = ({
  className,
  markdown,
  ...props
}: MarkdownArticleProps) => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const headings = useMemo(
    () => extractGuideHeadings(markdown),
    [markdown],
  );
  const headingsByLine = useMemo(
    () => new Map(headings.map(heading => [
      heading.line,
      heading.id,
    ])),
    [headings],
  );

  return (
    <article
      className={
        cn(
          "w-full",
          className,
        )
      }
      {...props}
    >
      <ReactMarkdown
        components={
          {
            a: ({
              children,
              href,
            }) => {
              const isExternal = href?.startsWith("http") ?? false;

              return (
                <TextLink
                  href={href ?? ""}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  target={isExternal ? "_blank" : undefined}
                >
                  {children}
                </TextLink>
              );
            },
            blockquote: ({ children }) => (
              <BlockQuote className="my-4">
                {children}
              </BlockQuote>
            ),
            h1: ({ children }) => (
              <H1
                className={
                  `
                    mt-8 mb-6
                    first:mt-0
                  `
                }
              >
                {children}
              </H1>
            ),
            h2: ({
              children,
              node,
            }) => {
              const line = node?.position?.start.line;

              return (
                <H2
                  className={
                    `
                      mt-8 mb-4 scroll-mt-24
                      first:mt-0
                    `
                  }
                  id={line === undefined ? undefined : headingsByLine.get(line)}
                >
                  {children}
                </H2>
              );
            },
            h3: ({
              children,
              node,
            }) => {
              const line = node?.position?.start.line;

              return (
                <H3
                  className={
                    `
                      mt-6 mb-3 scroll-mt-24
                      first:mt-0
                    `
                  }
                  id={line === undefined ? undefined : headingsByLine.get(line)}
                >
                  {children}
                </H3>
              );
            },
            h4: ({ children }) => (
              <H4
                className={
                  `
                    mt-4 mb-2
                    first:mt-0
                  `
                }
              >
                {children}
              </H4>
            ),
            hr: () => <Separator className="my-8" />,
            ol: ({ children }) => (
              <ol className="
                my-4 flex list-decimal flex-col gap-2
                pl-6
              "
              >
                {children}
              </ol>
            ),
            p: ({ children }) => (
              <PrimaryParagraph className="leading-7">
                {children}
              </PrimaryParagraph>
            ),
            strong: ({ children }) => <Strong>{children}</Strong>,
            table: ({ children }) => (
              <MarkdownTable
                hint={t("common:markdown.tableHint")}
                label={t("common:markdown.table")}
              >
                {children}
              </MarkdownTable>
            ),
            td: ({ children }) => (
              <td className="
                border-b border-border px-3 py-2 align-top
                text-sm text-ink-secondary
                md:px-4
              "
              >
                {children}
              </td>
            ),
            th: ({ children }) => (
              <th className="
                border-b border-border bg-surface-muted px-3 py-2
                text-left font-heading text-xs font-semibold tracking-wider
                text-ink uppercase
                md:px-4
              "
              >
                {children}
              </th>
            ),
            tr: ({ children }) => (
              <tr className="last:[&>td]:border-b-0">
                {children}
              </tr>
            ),
            ul: ({ children }) => (
              <ul className="
                my-4 flex list-disc flex-col gap-2
                pl-6
              "
              >
                {children}
              </ul>
            ),
          }
        }
        remarkPlugins={
          [remarkGfm]
        }
      >
        {markdown}
      </ReactMarkdown>
    </article>
  );
};

export {
  extractGuideHeadings,
  type GuideHeading,
  MarkdownArticle,
};
