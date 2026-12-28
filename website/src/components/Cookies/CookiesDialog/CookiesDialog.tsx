import { Button, Separator } from "@mileszko-landing-page/ui";
import { useMemo, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { type ConsentCategoryId } from "../../../constants/consent";
import { Dialog } from "../../Dialog/Dialog";
import { DialogContent } from "../../Dialog/DialogContent";
import { DialogDescription } from "../../Dialog/DialogDescription";
import { DialogTitle } from "../../Dialog/DialogTitle";
import { PrimaryParagraph } from "../../Paragraph";
import { Tabs } from "../../Tabs/Tabs";
import { TabsList } from "../../Tabs/TabsList";
import { TabsTrigger } from "../../Tabs/TabsTrigger";
import { TextLink } from "../../TextLink";
import { CookiesCategories, type CookiesCategory } from "../CookiesCategories";
import { CookiesDialogTabsContent } from "./CookiesDialogTabs";

interface CookiesDialogProps {
  acceptedCategoryIds: ConsentCategoryId[]
  cookiesCategories: CookiesCategory[]
  onPolicyLinkClick: () => void
  onSaveConsent: (acceptedCategoryIds: ConsentCategoryId[]) => void
}

const CookiesDialog = ({
  acceptedCategoryIds,
  cookiesCategories,
  onPolicyLinkClick,
  onSaveConsent,
}: CookiesDialogProps) => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );

  const defaultTabValue = "agreement";
  const [
    tabValue,
    setTabValue,
  ] = useState<"about" | "agreement" | "details">(defaultTabValue);

  const allCategoryIds = useMemo(
    () =>
      cookiesCategories
        .filter(category => category.providers.length > 0)
        .map(category => category.id),
    [cookiesCategories],
  );

  const requiredCategoryIds = useMemo(
    () =>
      cookiesCategories
        .filter(category => category.required && category.providers.length > 0)
        .map(category => category.id),
    [cookiesCategories],
  );

  const [
    categoryIdsToAccept,
    setCategoryIdsToAccept,
  ] =
    useState<ConsentCategoryId[]>(
      () => [
        ...new Set([
          ...requiredCategoryIds,
          ...acceptedCategoryIds,
        ]),
      ],
    );

  const handleAcceptAll = () => {
    setCategoryIdsToAccept(allCategoryIds);
    onSaveConsent(allCategoryIds);
  };

  const handleAcceptRequired = () => {
    setCategoryIdsToAccept(requiredCategoryIds);
    onSaveConsent(requiredCategoryIds);
  };

  const handleAcceptSelected = () => {
    setCategoryIdsToAccept(categoryIdsToAccept);
    onSaveConsent(categoryIdsToAccept);
  };

  const handleCategoryAcceptChange = (
    categoryId: ConsentCategoryId,
    accepted: boolean,
  ) => {
    if (accepted) {
      setCategoryIdsToAccept(prev => [
        ...new Set([
          ...prev,
          categoryId,
        ]),
      ]);
    }
    else {
      setCategoryIdsToAccept(prev =>
        prev.filter(id => id !== categoryId));
    }
  };

  return (
    <Dialog open>
      <DialogContent
        className="max-h-[90dvh] overflow-hidden"
        onEscapeKeyDown={
          (e) => {
            e.preventDefault();
          }
        }
        onInteractOutside={
          (e) => {
            e.preventDefault();
          }
        }
        onPointerDownOutside={
          (e) => {
            e.preventDefault();
          }
        }
      >
        <DialogTitle className="shrink-0">{t("cookies:title")}</DialogTitle>

        <DialogDescription className="sr-only">
          {t("cookies:description")}
        </DialogDescription>

        <Tabs
          className="flex min-h-0 flex-1 flex-col gap-6"
          defaultValue={defaultTabValue}
          onValueChange={
            (value) => {
              setTabValue(value as "about" | "agreement" | "details");
            }
          }
          value={tabValue}
        >
          <div className="flex shrink-0 flex-col gap-4">
            <TabsList
              className="
                grid grid-cols-3 gap-0
                sm:flex sm:gap-6
              "
            >
              <TabsTrigger
                className="
                  px-1 text-xs leading-tight
                  sm:px-0 sm:text-sm sm:whitespace-nowrap
                "
                value="agreement"
              >
                {t("cookies:agreement.title")}
              </TabsTrigger>
              <TabsTrigger
                className="
                  px-1 text-xs leading-tight
                  sm:px-0 sm:text-sm sm:whitespace-nowrap
                "
                value="details"
              >
                {t("cookies:details.title")}
              </TabsTrigger>
              <TabsTrigger
                className="
                  px-1 text-xs leading-tight
                  sm:px-0 sm:text-sm sm:whitespace-nowrap
                "
                value="about"
              >
                {t("cookies:about.title")}
              </TabsTrigger>
            </TabsList>
          </div>

          <CookiesDialogTabsContent value="agreement">
            <DialogDescription>
              <Trans
                components={
                  {
                    cookiesPolicyLink: (
                      <TextLink
                        href={t("paths:cookiesPolicy")}
                        onClick={onPolicyLinkClick}
                      />
                    ),
                    privacyPolicyLink: (
                      <TextLink
                        href={t("paths:privacyPolicy")}
                        onClick={onPolicyLinkClick}
                      />
                    ),
                  }
                }
                i18nKey="cookies:agreement.description"
                t={t}
              />
            </DialogDescription>
          </CookiesDialogTabsContent>

          <CookiesDialogTabsContent value="details">
            <CookiesCategories
              acceptedCategoryIds={categoryIdsToAccept}
              cookiesCategories={cookiesCategories}
              onCategoryAcceptChange={handleCategoryAcceptChange}
            />
          </CookiesDialogTabsContent>

          <CookiesDialogTabsContent value="about">
            <PrimaryParagraph>
              <Trans
                components={
                  {
                    cookiesPolicyLink: (
                      <TextLink
                        href={t("paths:cookiesPolicy")}
                        onClick={onPolicyLinkClick}
                      />
                    ),
                  }
                }
                i18nKey="cookies:about.description"
                t={t}
              />
            </PrimaryParagraph>
          </CookiesDialogTabsContent>
        </Tabs>

        <Separator className="shrink-0" />

        <div
          className={
            `
              grid shrink-0 grid-cols-1 gap-2
              md:grid-cols-3
            `
          }
        >
          <Button onClick={handleAcceptAll} variant="cta-primary">
            {t("cookies:acceptAll")}
          </Button>
          <Button onClick={handleAcceptRequired} variant="cta-primary">
            {t("cookies:necessaryOnly")}
          </Button>
          {
            tabValue === "details" ?
              (
                <Button onClick={handleAcceptSelected} variant="cta-secondary">
                  {t("cookies:acceptSelected")}
                </Button>
              ) :
              (
                <Button
                  onClick={
                    () => {
                      setTabValue("details");
                    }
                  }
                  variant="cta-secondary"
                >
                  {t("cookies:customize")}
                </Button>
              )
          }
        </div>
      </DialogContent>
    </Dialog>
  );
};

export { CookiesDialog, type CookiesDialogProps };
