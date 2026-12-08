import { ChevronDown } from "lucide-react";

import { Accordion } from "./Accordion";
import { AccordionContent } from "./AccordionContent";
import { AccordionItem } from "./AccordionItem";
import { AccordionTrigger } from "./AccordionTrigger";

interface FaqAccordionItem {
  answer: string
  question: string
}

interface FaqAccordionProps {
  className?: string
  idPrefix: string
  items: FaqAccordionItem[]
}

const FaqAccordion = ({
  className,
  idPrefix,
  items,
}: FaqAccordionProps) => (
  <Accordion className={className}>
    {
      items.map((item, index) => (
        <AccordionItem
          className="
            border-b border-border
            last:border-b-0
          "
          key={item.question}
          value={`${idPrefix}-${index}`}
        >
          <AccordionTrigger className="
            group flex w-full items-center justify-between
            gap-4 py-4 text-left font-heading text-h4
            font-semibold text-ink transition-colors
            hover:text-brand
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
          "
          >
            <span>{item.question}</span>
            <ChevronDown
              aria-hidden="true"
              className="
                size-4 shrink-0 text-ink-muted transition-transform
                group-data-[state=open]:rotate-180
              "
              strokeWidth={2}
            />
          </AccordionTrigger>
          <AccordionContent className="pb-4 text-sm leading-6 text-ink-secondary">
            {item.answer}
          </AccordionContent>
        </AccordionItem>
      ))
    }
  </Accordion>
);

export { FaqAccordion, type FaqAccordionItem, type FaqAccordionProps };
