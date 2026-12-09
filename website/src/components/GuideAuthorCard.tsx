import { ActionLabel } from "./ActionLabel";
import { SmallBlock } from "./Block";
import { LedgerCard } from "./Card";
import { H3, Kicker } from "./Header";
import { Link } from "./Link";
import { SecondaryParagraph } from "./Paragraph";

interface GuideAuthorCardProps {
  aboutHref: string
  author: GuideAuthorContent
  githubHref: string
  linkedinHref: string
  title: string
}

interface GuideAuthorContent {
  aboutLabel: string
  avatarAlt: string
  bio: string
  education: string
  githubLabel: string
  linkedinLabel: string
  linksLabel: string
  name: string
  role: string
}

const GuideAuthorCard = ({
  aboutHref,
  author,
  githubHref,
  linkedinHref,
  title,
}: GuideAuthorCardProps) => (
  <LedgerCard meta={title}>
    <div className="
      flex flex-col gap-4
      sm:flex-row
    "
    >
      <img
        alt={author.avatarAlt}
        className="
          size-24 shrink-0 self-start rounded-sm border
          border-border object-cover
        "
        decoding="async"
        height={192}
        loading="lazy"
        src="/avatar.webp"
        width={192}
      />
      <SmallBlock>
        <H3 className="text-base">{author.name}</H3>
        <Kicker>{author.role}</Kicker>
        <SecondaryParagraph>{author.education}</SecondaryParagraph>
        <SecondaryParagraph>{author.bio}</SecondaryParagraph>
        <p className="
          mt-1 font-mono text-[10px] tracking-wider text-ink-muted
          uppercase
        "
        >
          {author.linksLabel}
        </p>
        <div className="flex flex-wrap gap-4">
          <Link
            href={aboutHref}
            variant="cta-link"
          >
            <ActionLabel>{author.aboutLabel}</ActionLabel>
          </Link>
          <Link
            href={githubHref}
            rel="noopener noreferrer"
            target="_blank"
            variant="cta-link"
          >
            <ActionLabel direction="external">{author.githubLabel}</ActionLabel>
          </Link>
          <Link
            href={linkedinHref}
            rel="noopener noreferrer"
            target="_blank"
            variant="cta-link"
          >
            <ActionLabel direction="external">{author.linkedinLabel}</ActionLabel>
          </Link>
        </div>
      </SmallBlock>
    </div>
  </LedgerCard>
);

export { GuideAuthorCard, type GuideAuthorContent };
