import {
  Body,
  Container,
  Head,
  Html,
  pixelBasedPreset,
  Preview,
  Section,
  Tailwind,
} from "@react-email/components";
import { type ReactNode } from "react";

interface EmailLayoutProps {
  children: ReactNode
  footer: ReactNode
  preview: string
  title: string
}

const tailwindConfig = {
  presets: [pixelBasedPreset],
  theme: {
    extend: {
      colors: {
        brand: {
          300: "#2DD4BF",
          500: "#0F766E",
          600: "#0B5F59",
        },
        canvas: "#F5F5F1",
        footer: {
          line: "#243130",
          text: "#9CA8A6",
        },
        ink: "#0A1314",
        line: "#E4E4DD",
        muted: "#5F6B69",
        panel: "#FFFFFF",
      },
      fontFamily: {
        body: [
          "Inter",
          "Arial",
          "sans-serif",
        ],
        heading: [
          "Inter",
          "Arial",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "Courier New",
          "monospace",
        ],
      },
      fontSize: {
        base: [
          "16px",
          { lineHeight: "1.6" },
        ],
        h1: [
          "26px",
          { lineHeight: "1.25" },
        ],
        h2: [
          "28px",
          { lineHeight: "1.25" },
        ],
        h3: [
          "20px",
          { lineHeight: "1.4" },
        ],
        h4: [
          "16px",
          { lineHeight: "1.5" },
        ],
        sm: [
          "14px",
          { lineHeight: "1.5" },
        ],
        xs: [
          "12px",
          { lineHeight: "1.4" },
        ],
      },
    },
  },
};

const EmailLayout = ({
  children,
  footer,
  preview,
  title,
}: EmailLayoutProps) => (
  <Tailwind config={tailwindConfig}>
    <Html lang="pl">
      <Head>
        <meta content="light dark" name="color-scheme" />
        <meta content="light dark" name="supported-color-schemes" />
        <meta
          content="telephone=no, date=no, address=no, email=no, url=no"
          name="format-detection"
        />
        <title>{title}</title>
        <style>
          {
            `
            :root {
              color-scheme: light dark;
              supported-color-schemes: light dark;
            }
            @media (min-width: 640px) {
              .email-container {
                padding: 48px !important;
              }
            }
            @media (max-width: 480px) {
              .email-container {
                padding: 16px !important;
              }
              .email-card {
                padding: 20px !important;
              }
              .email-ledger-cell {
                padding: 16px !important;
              }
            }
            a[x-apple-data-detectors],
            #MessageViewBody .no-autolink a,
            u + #body .no-autolink a {
              color: inherit !important;
              text-decoration: none !important;
              font-size: inherit !important;
              font-family: inherit !important;
              font-weight: inherit !important;
              line-height: inherit !important;
              pointer-events: none !important;
            }
            @media (prefers-color-scheme: dark) {
              html,
              body,
              .email-body,
              .email-body > table,
              .email-body > table > tbody > tr > td,
              .email-canvas,
              .email-canvas > tbody > tr > td {
                background-color: #0A1314 !important;
                color: #F1F5F4 !important;
              }
              .email-card {
                background-color: #112022 !important;
                border-color: #1E3234 !important;
                color: #F1F5F4 !important;
              }
              .email-ledger {
                background-color: #0D191B !important;
                border-color: #1E3234 !important;
              }
              .email-ledger-note {
                background-color: #112022 !important;
                border-color: #1E3234 !important;
                color: #F1F5F4 !important;
              }
              .email-ledger-divider {
                border-top-color: #1E3234 !important;
              }
              .email-badge {
                background-color: #162729 !important;
                border-left-color: #2DD4BF !important;
              }
              .email-badge-text {
                color: #F1F5F4 !important;
              }
              .email-heading,
              .email-text {
                color: #F1F5F4 !important;
              }
              .email-muted {
                color: #A7BCBE !important;
              }
              .email-accent,
              .email-link {
                color: #2DD4BF !important;
              }
              .email-footer {
                background-color: #060C0D !important;
              }
              .email-footer-text {
                color: #A7BCBE !important;
              }
              .email-footer-hr {
                background-color: #1E3234 !important;
              }
            }
          `
          }
        </style>
      </Head>
      <Preview>{preview}</Preview>
      <Body
        className="email-body email-canvas m-0 bg-canvas p-0 font-body text-ink"
        id="body"
      >
        <Section className="email-canvas bg-canvas">
          <Container
            className="email-container mx-auto"
            style={
              {
                marginLeft: "auto",
                marginRight: "auto",
                maxWidth: "640px",
                padding: "24px",
              }
            }
          >
            <table
              cellPadding="0"
              cellSpacing="0"
              role="presentation"
            >
              <tbody>
                <tr>
                  <td
                    className="email-badge"
                    style={
                      {
                        backgroundColor: "#0A1314",
                        borderLeft: "3px solid #0F766E",
                        borderRadius: "3px",
                        padding: "4px 8px",
                      }
                    }
                  >
                    <span className="email-badge-text font-mono text-xs font-semibold tracking-wider text-canvas">
                      am_
                    </span>
                  </td>
                  <td style={{ paddingLeft: "8px" }}>
                    <span className="email-heading font-heading text-sm font-semibold tracking-[-0.02em] text-ink">
                      Amadeusz Mileszko
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="h-8" />
            <div
              className="email-card rounded border border-line bg-panel"
              style={
                {
                  borderRadius: "4px",
                  borderStyle: "solid",
                  borderWidth: "1px",
                  padding: "32px",
                }
              }
            >
              {children}
            </div>
          </Container>
        </Section>
        <Section className="email-footer bg-ink">
          <Container
            className="email-container mx-auto"
            style={
              {
                marginLeft: "auto",
                marginRight: "auto",
                maxWidth: "640px",
                padding: "24px",
              }
            }
          >
            {footer}
          </Container>
        </Section>
      </Body>
    </Html>
  </Tailwind>
);

const Spacer = ({ className }: { className: string }) => (
  <div className={className} />
);

export { EmailLayout, Spacer };
