import { Badge } from "@mileszko-landing-page/ui";

import { type ConsentCategoryId } from "../../constants/consent";
import { Accordion } from "../Accordion/Accordion";
import { AccordionContent } from "../Accordion/AccordionContent";
import { AccordionItem } from "../Accordion/AccordionItem";
import { SmallBlock } from "../Block";
import { H4 } from "../Header";
import { PrimaryParagraph } from "../Paragraph";
import { Switch } from "../Switch";
import { CookiesAccordionTrigger } from "./CookiesAccordionTrigger";
import { CookiesProviders } from "./CookiesProviders";

interface CookieDetails {
  description: string
  duration: string
  name: string
  type: string
}

interface CookiesCategoriesProps {
  acceptedCategoryIds: ConsentCategoryId[]
  cookiesCategories: CookiesCategory[]
  onCategoryAcceptChange: (
    categoryId: ConsentCategoryId,
    accepted: boolean,
  ) => void
}

interface CookiesCategory {
  description: string
  id: ConsentCategoryId
  name: string
  providers: CookiesCategoryProvider[]
  required: boolean
}

interface CookiesCategoryProvider {
  cookies: CookieDetails[]
  provider: CookiesProvider
}

interface CookiesProvider {
  name: string
  url: string
}

const CookiesCategories = ({
  acceptedCategoryIds,
  cookiesCategories,
  onCategoryAcceptChange,
}: CookiesCategoriesProps) => {
  return (
    <Accordion>
      {
        cookiesCategories.map(category => (
          <AccordionItem
            className="
              border-b border-border pb-4
              last:border-b-0 last:pb-0
            "
            key={category.id}
            value={category.id}
          >
            <SmallBlock>
              <div
                className={
                  `
                    relative flex w-full items-center justify-between
                    overflow-hidden
                  `
                }
              >
                <SmallBlock className="flex-row items-center">
                  <H4>{category.name}</H4>
                  <Badge className="flex size-6 items-center justify-center p-0">
                    {
                      category.providers.reduce(
                        (total, provider) => total + provider.cookies.length,
                        0,
                      )
                    }
                  </Badge>
                  <CookiesAccordionTrigger
                    disabled={category.providers.length === 0}
                  />
                </SmallBlock>
                <Switch
                  aria-label={category.name}
                  checked={acceptedCategoryIds.includes(category.id)}
                  disabled={
                    category.required ||
                    category.providers.length === 0
                  }
                  onCheckedChange={
                    (checked) => {
                      onCategoryAcceptChange(
                        category.id,
                        checked,
                      );
                    }
                  }
                  required={category.required}
                />
              </div>
              <PrimaryParagraph>{category.description}</PrimaryParagraph>
            </SmallBlock>
            <AccordionContent className="mt-6">
              <CookiesProviders cookiesCategoryProviders={category.providers} />
            </AccordionContent>
          </AccordionItem>
        ))
      }
    </Accordion>
  );
};

export { CookiesCategories };
export type {
  CookieDetails,
  CookiesCategory,
  CookiesCategoryProvider,
  CookiesProvider,
};
