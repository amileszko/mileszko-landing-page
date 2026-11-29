import { Heading, Hr, Link, Text } from "@react-email/components";

import { EmailLayout, Spacer } from "../components/EmailLayout";

const linkClassName =
  "inline cursor-pointer text-brand-500 no-underline duration-200 ease-in-out hover:text-brand-600 hover:underline";

const ContactMessageDeliveredEmail = () => (
  <EmailLayout
    footer={
      (
        <>
          <Text className="m-0 text-sm text-neutral-50">
            💡 W razie pytań lub wątpliwości odpisz na tę wiadomość albo złap
            mnie na
            {" "}
            <Link
              className={`${linkClassName} text-sm`}
              href="https://www.linkedin.com/in/amadeusz-mileszko/"
              rel="noopener noreferrer"
              target="_blank"
            >
              LinkedIn.
            </Link>
          </Text>
          <Spacer className="h-6" />
          <Text className="m-0 text-neutral-50">
            Pozdrawiam
            <br />
            Amadeusz Mileszko
          </Text>
          <Spacer className="h-6" />
          <Hr
            className="m-0 h-px border-0 bg-neutral-800"
            data-skip-in-text="true"
          />
          <Spacer className="h-6" />
          <Text className="m-0 text-xs text-neutral-400">
            Administratorem danych osobowych jest Amadeusz Mileszko z siedzibą
            przy ul. Augustyna Szamarzewskiego 21/lok. 2, 60-514 Poznań, NIP
            2810095737. Więcej informacji na temat przetwarzania danych
            osobowych znajdziesz w mojej
            {" "}
            <Link
              className={`${linkClassName} text-xs`}
              href="https://mileszko.pl/polityki/polityka-prywatnosci"
              rel="noopener noreferrer"
              target="_blank"
            >
              polityce prywatności.
            </Link>
          </Text>
        </>
      )
    }
    preview="Twoja wiadomość już do mnie dotarła. Sprawdzam, co mogę dla Ciebie zrobić, i wrócę z odpowiedzią tak szybko, jak to możliwe."
    title="🚦 Szybka analiza i jasny plan w 24 h — dziękuję za kontakt"
  >
    <Heading
      as="h1"
      className="m-0 font-heading text-h2 font-semibold text-neutral-800"
    >
      📬 Twoja wiadomość dotarła — czas na konkrety
    </Heading>
    <Spacer className="h-6" />
    <Text className="m-0 text-base text-neutral-800">
      Twój temat jest już u mnie. W ciągu 24 godzin odezwę się z roadmapą,
      propozycją działania lub diagnozą, jeśli coś okaże się poza zakresem.
      Nie tracisz czasu — zawsze dostajesz czarno na białym, co i jak.
    </Text>
    <Spacer className="h-6" />
    <Heading
      as="h3"
      className="m-0 font-heading text-h3 font-medium text-neutral-800"
    >
      🚀 Co możesz zrobić teraz?
    </Heading>
    <Spacer className="h-2" />
    <table
      cellPadding="0"
      cellSpacing="0"
      className="text-base text-neutral-800"
      width="100%"
    >
      <tbody>
        <tr>
          <td className="pl-4 pr-2 align-top">
            <span className="text-brand-600">→</span>
          </td>
          <td className="align-top">
            <Text className="m-0">
              Potrzebujesz NDA? Po prostu prześlij dane lub szablon — podpiszę
              je, zanim wejdziemy w szczegóły.
            </Text>
            <Spacer className="h-2" />
          </td>
        </tr>
        <tr>
          <td className="pl-4 pr-2 align-top">
            <span className="text-brand-600">→</span>
          </td>
          <td className="align-top">
            <Text className="m-0">
              Chcesz przyspieszyć?
              {" "}
              <Link
                className={`${linkClassName} text-base`}
                href="https://cal.com/amadeusz-mileszko"
                rel="noopener noreferrer"
                target="_blank"
              >
                Umów krótką rozmowę
              </Link>
              {" "}
              — szybko sprawdzimy, w którym kierunku najlepiej pójść.
            </Text>
            <Spacer className="h-2" />
          </td>
        </tr>
        <tr>
          <td className="pl-4 pr-2 align-top">
            <span className="text-brand-600">→</span>
          </td>
          <td className="align-top">
            <Text className="m-0">
              Masz dodatkowe materiały? Doślij je — każda informacja pomaga
              przygotować precyzyjny plan.
            </Text>
          </td>
        </tr>
      </tbody>
    </table>
  </EmailLayout>
);

export { ContactMessageDeliveredEmail };
