import { SmallBlock } from "./Block";
import { LedgerCard } from "./Card";
import { H3, MonoLabel } from "./Header";
import { Link } from "./Link";
import { SecondaryParagraph } from "./Paragraph";

interface GuideAuthorCardProps {
  author: GuideAuthorContent
  githubHref: string
  linkedinHref: string
  title: string
}

interface GuideAuthorContent {
  avatarAlt: string
  certification: string
  education: string
  githubLabel: string
  linkedinLabel: string
  linksLabel: string
  name: string
  role: string
}

const GuideAuthorCard = ({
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
        <MonoLabel className="text-brand">{author.role}</MonoLabel>
        <SecondaryParagraph>{author.education}</SecondaryParagraph>
        <SecondaryParagraph>{author.certification}</SecondaryParagraph>
        <p className="
          mt-1 font-mono text-[10px] tracking-wider text-ink-muted
          uppercase
        "
        >
          {author.linksLabel}
        </p>
        <div className="flex flex-wrap gap-4">
          <Link
            href={githubHref}
            rel="noopener noreferrer"
            target="_blank"
            variant="cta-link"
          >
            {author.githubLabel}
            <span aria-hidden="true"> ↗</span>
          </Link>
          <Link
            href={linkedinHref}
            rel="noopener noreferrer"
            target="_blank"
            variant="cta-link"
          >
            {author.linkedinLabel}
            <span aria-hidden="true"> ↗</span>
          </Link>
        </div>
      </SmallBlock>
    </div>
  </LedgerCard>
);

export { GuideAuthorCard, type GuideAuthorContent };
