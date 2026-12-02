import { type JSX } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { Button } from "../Button/Button";
import { useCookiesPreferences } from "../Cookies";
import { MonoLabel } from "../Header";
import { Link } from "../Link";
import { Point } from "../Point";
import { Section } from "../Section";
import { Separator } from "../Separator";

const CURRENT_YEAR = new Date()
  .getFullYear();

interface FooterGroup {
  links: FooterLink[]
  title: string
}

interface FooterLink {
  external?: boolean
  name: string
  path: string
}

const Footer = (): JSX.Element => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const { openCookiesDialog } = useCookiesPreferences();

  const footerLinkGroups: FooterGroup[] = [
    {
      links: [
        {
          name: t("navigation:offer"),
          path: t("paths:offer"),
        },
        {
          name: t("navigation:mvpSprint"),
          path: t("paths:mvpSprint"),
        },
        {
          name: t("navigation:audit"),
          path: t("paths:audit"),
        },
        {
          name: t("navigation:mentoring"),
          path: t("paths:mentoring"),
        },
      ],
      title: t("footer:groups.services"),
    },
    {
      links: [
        {
          name: t("navigation:work"),
          path: t("paths:projects"),
        },
        {
          name: t("navigation:guides"),
          path: t("paths:blog"),
        },
        {
          name: t("navigation:aboutMe"),
          path: t("paths:aboutMe"),
        },
      ],
      title: t("footer:groups.company"),
    },
    {
      links: [
        {
          name: t("navigation:contact"),
          path: t("paths:contact"),
        },
        {
          name: t("navigation:quote"),
          path: t("paths:contactForm"),
        },
      ],
      title: t("footer:groups.contact"),
    },
    {
      links: [
        {
          external: true,
          name: t("footer:shortcuts.github"),
          path: t("paths:github"),
        },
        {
          external: true,
          name: t("footer:shortcuts.linkedin"),
          path: t("paths:linkedin"),
        },
      ],
      title: t("footer:groups.shortcuts"),
    },
  ];

  return (
    <footer className="bg-cockpit dot-matrix text-cockpit-ink">
      <Section size="wide">
        <div className="
          flex w-full flex-col gap-10 py-12
          md:py-16
        "
        >
          <div className="
            flex w-full flex-col justify-between gap-10
            lg:flex-row
          "
          >
            <div className="flex max-w-sm flex-col gap-4">
              <Link
                aria-label={`${t("navigation:logo.title")} ${t("common:structuredData.owner.name")} — ${t("navigation:logo.label")}`}
                className="w-fit gap-2 py-1"
                href={t("paths:home")}
                variant="footer-link"
              >
                <span className={
                  `
                    rounded-sm border-l-[3px] border-brand-bright bg-cockpit-card px-2
                    py-1 font-mono text-xs font-semibold tracking-wider
                    text-cockpit-ink
                  `
                }
                >
                  {t("navigation:logo.title")}
                </span>
                <span className="font-heading text-sm font-semibold">
                  {t("common:structuredData.owner.name")}
                </span>
              </Link>
              <p className="font-mono text-xs text-cockpit-muted">
                {t("footer:trust")}
              </p>
            </div>

            <nav
              aria-label={t("footer:navigation.title")}
              className={
                `
                  grid w-full max-w-3xl grid-cols-2 gap-8
                  sm:grid-cols-4
                `
              }
            >
              {
                footerLinkGroups.map(group => (
                  <div className="flex flex-col gap-3" key={group.title}>
                    <MonoLabel className="text-cockpit-muted">
                      {group.title}
                    </MonoLabel>
                    <div className="flex flex-col gap-1">
                      {
                        group.links.map(link => (
                          <Link
                            className="w-fit text-sm"
                            href={link.path}
                            key={link.name}
                            rel={link.external ? "noopener noreferrer" : undefined}
                            target={link.external ? "_blank" : undefined}
                            variant="footer-link"
                          >
                            {link.name}
                          </Link>
                        ))
                      }
                    </div>
                  </div>
                ))
              }
            </nav>
          </div>

          <Separator className="bg-brand/20" />

          <div className={
            `
              flex w-full flex-col gap-4 text-xs
              text-cockpit-muted
              md:flex-row md:items-center md:justify-between
            `
          }
          >
            <p>
              {
                t(
                  "footer:copyright",
                  { year: CURRENT_YEAR },
                )
              }
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Link
                href={t("paths:privacyPolicy")}
                variant="footer-link-secondary"
              >
                {t("footer:privacyPolicy")}
              </Link>
              <Link
                href={t("paths:cookiesPolicy")}
                variant="footer-link-secondary"
              >
                {t("footer:cookiesPolicy")}
              </Link>
              <Button
                aria-label={t("cookies:buttonLabel")}
                className="shrink-0 justify-start px-0 whitespace-nowrap"
                onClick={openCookiesDialog}
                variant="footer-link-secondary"
              >
                {t("cookies:footerLink")}
              </Button>
              <div className="flex items-center gap-2 text-success-400">
                <Point />
                {t("footer:status")}
              </div>
            </div>
          </div>
        </div>
      </Section>
    </footer>
  );
};

export { Footer };
