import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { businessProfile } from "../../../constants/businessProfile";
import { buildAboutSchema } from "../../../seo/about";

interface AboutCredential {
  credentialId?: string
  issuer: string
  title: string
  type: "award" | "certification"
}

interface AboutCredentials {
  education: {
    degree: string
    title: string
  }
  items: AboutCredential[]
}

const Head = () => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const credentials = t(
    "aboutMe:sections.credentials",
    { returnObjects: true },
  ) as AboutCredentials;
  const fit = t(
    "aboutMe:sections.fit",
    { returnObjects: true },
  ) as { faqs: { answer: string, question: string }[] };

  const graph = buildAboutSchema({
    awards: credentials.items
      .filter(item => item.type === "award")
      .map(item => item.title),
    baseUrl: import.meta.env.VITE_HOST_NAME,
    credentials: credentials.items,
    description: t("aboutMe:description"),
    education: {
      degree: credentials.education.degree,
      school: credentials.education.title,
    },
    faqItems: fit.faqs,
    jobTitle: t("common:structuredData.owner.jobTitle"),
    knowsAbout: businessProfile.knowsAbout,
    name: t("common:structuredData.owner.name"),
    path: t("paths:aboutMe"),
    sameAs: [
      t("paths:github"),
      t("paths:linkedin"),
    ],
    title: t("aboutMe:title"),
  });

  return (
    <script type="application/ld+json">
      {JSON.stringify(graph)}
    </script>
  );
};

export default Head;
