import { FaqAccordion } from "../Accordion";
import { Section } from "../Section";
import { SectionIntro } from "../SectionIntro";

interface ServiceFaqItem {
  answer: string
  question: string
}

interface ServiceFaqSectionProps {
  divider?: boolean
  eyebrow?: string
  id?: string
  items: ServiceFaqItem[]
  surface?: "alt" | "default"
  title: string
}

const ServiceFaqSection = ({
  divider = false,
  eyebrow,
  id = "faq",
  items,
  surface = "alt",
  title,
}: ServiceFaqSectionProps) => (
  <Section
    density="compact"
    divider={divider}
    id={id}
    surface={surface}
  >
    <div className="flex w-full flex-col gap-6">
      <SectionIntro eyebrow={eyebrow} title={title} />
      <FaqAccordion
        idPrefix={`${id}-faq`}
        items={items}
      />
    </div>
  </Section>
);

export { type ServiceFaqItem, ServiceFaqSection, type ServiceFaqSectionProps };
