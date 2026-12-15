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
        <title>{title}</title>
        <style>
          {
            `
            @media (min-width: 640px) {
              .email-container {
                padding: 48px !important;
              }
            }
          `
          }
        </style>
      </Head>
      <Preview>{preview}</Preview>
      <Body className="m-0 bg-canvas p-0 font-body text-ink">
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
                  style={
                    {
                      backgroundColor: "#0A1314",
                      borderLeft: "3px solid #0F766E",
                      borderRadius: "3px",
                      padding: "4px 8px",
                    }
                  }
                >
                  <span className="font-mono text-xs font-semibold tracking-wider text-canvas">
                    am_
                  </span>
                </td>
                <td style={{ paddingLeft: "8px" }}>
                  <span className="font-heading text-sm font-semibold tracking-[-0.02em] text-ink">
                    Amadeusz Mileszko
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
          <div className="h-8" />
          <div
            className="rounded border border-line bg-panel"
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
        <Section className="bg-ink">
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
