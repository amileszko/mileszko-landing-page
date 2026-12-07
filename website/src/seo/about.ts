import {
  type EducationalOccupationalCredential,
  type Graph,
  type Organization,
  type Person,
  type ProfilePage,
} from "schema-dts";

import { buildFaqSchema, type FaqItem } from "./schema";
import { buildSiteUrl } from "./url";

interface AboutCredential {
  credentialId?: string
  issuer: string
  title: string
  type: "award" | "certification"
}

interface AboutSchemaInput {
  awards: string[]
  baseUrl: string
  credentials: AboutCredential[]
  description: string
  education: {
    degree: string
    school: string
  }
  faqItems: FaqItem[]
  jobTitle: string
  knowsAbout: string[]
  name: string
  path: string
  sameAs: string[]
  title: string
}

const buildAboutSchema = ({
  awards,
  baseUrl,
  credentials,
  description,
  education,
  faqItems,
  jobTitle,
  knowsAbout,
  name,
  path,
  sameAs,
  title,
}: AboutSchemaInput): Graph => {
  const pageUrl = buildSiteUrl(baseUrl, path);
  const ownerId = `${new URL(baseUrl).origin}/#owner`;
  const school: Organization = {
    "@type": "Organization",
    "name": education.school,
  };
  const credentialNodes: EducationalOccupationalCredential[] = [
    {
      "@type": "EducationalOccupationalCredential",
      "credentialCategory": "degree",
      "name": education.degree,
      "recognizedBy": school,
    },
    ...credentials
      .filter(credential => credential.type === "certification")
      .map(credential => ({
        "@type": "EducationalOccupationalCredential" as const,
        "credentialCategory": "certificate",
        "name": credential.title,
        "recognizedBy": {
          "@type": "Organization" as const,
          "name": credential.issuer,
        },
        ...(credential.credentialId && { identifier: credential.credentialId }),
      })),
  ];
  const person: Person = {
    "@id": ownerId,
    "@type": "Person",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "PL",
      "addressLocality": "Poznań",
    },
    "alumniOf": school,
    "award": awards,
    "hasCredential": credentialNodes,
    jobTitle,
    knowsAbout,
    name,
    sameAs,
    "url": pageUrl,
  };
  const profilePage: ProfilePage = {
    "@id": `${pageUrl}#profile`,
    "@type": "ProfilePage",
    description,
    "mainEntity": { "@id": ownerId },
    "name": title,
    "url": pageUrl,
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      profilePage,
      person,
      buildFaqSchema(faqItems),
    ],
  };
};

export { type AboutSchemaInput, buildAboutSchema };
