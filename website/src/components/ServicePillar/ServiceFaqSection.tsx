import { ChevronDown } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../Accordion";
import { H2 } from "../Header";
import { Section } from "../Section";

interface ServiceFaqItem {
  answer: string
  question: string
}

interface ServiceFaqSectionProps {
  id?: string
  items: ServiceFaqItem[]
  surface?: "alt" | "default"
  title: string
}

const ServiceFaqSection = ({
  id = "faq",
  items,
  surface = "alt",
  title,
}: ServiceFaqSectionProps) => (
  <Section
    density="compact"
    id={id}
    surface={surface}
  >
    <div className="flex w-full flex-col gap-6">
      <H2>{title}</H2>
      <Accordion>
        {
          items.map((item, index) => (
            <AccordionItem
              className="border-b border-border"
              key={item.question}
              value={`service-faq-${index}`}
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
    </div>
  </Section>
);

export { type ServiceFaqItem, ServiceFaqSection, type ServiceFaqSectionProps };
