import { AxeBuilder } from "@axe-core/playwright";
import { type Locator, type Page } from "@playwright/test";

import { expect, test } from "./fixtures";

const wcagTags = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
];

const configuratorUrl =
  "/wycena?t=ai&p=rag_kb&s=eu_dpa&z=scale_s";

const acceptCookies = async (page: Page) => {
  const accept = page.getByRole("button", { name: "Zaakceptuj wszystkie" });

  await accept.waitFor({ state: "visible" });
  await accept.click();
  await expect(accept)
    .toBeHidden();
};

const clickLocator = async (locator: Locator) => {
  const id = await locator.getAttribute("id");

  if (id) {
    await locator.page()
      .locator(`label[for="${id}"]`)
      .click();
    return;
  }

  await locator.click();
};

const expectVisibleText = async (page: Page, text: string) => {
  await expect(page.getByText(text)
    .filter({ visible: true })
    .first())
    .toBeVisible();
};

const openReceipt = (page: Page): Locator => page.locator("aside");

const openSubmitForm = async (
  page: Page,
  receipt: Locator,
): Promise<Locator> => {
  await receipt.getByRole("button", { name: /Odbierz specyfikację/ })
    .click();

  const form = page.getByRole("region", { name: /Podaj e-mail/ });

  await expect(form)
    .toBeInViewport();

  return form;
};

test(
  "configurates, copies a share link and submits the server-trusted configuration",
  async ({ context, page }) => {
    await context.grantPermissions(
      ["clipboard-read", "clipboard-write"],
      { origin: "http://127.0.0.1:4173" },
    );

    await page.goto(configuratorUrl);
    await acceptCookies(page);

    await expect(page.getByRole("button", { name: /Automatyzacje i AI/ }))
      .toHaveAttribute("aria-pressed", "true");
    await expectVisibleText(
      page,
      "21 000–26 000 zł netto",
    );

    await page.getByRole("button", { name: /Audyt i koszty/ })
      .click();
    await clickLocator(page.locator('input[value="scale_l"]'));
    await expectVisibleText(
      page,
      "9 500 zł netto",
    );
    await expectVisibleText(
      page,
      "4–5 dni",
    );

    let receipt = openReceipt(page);

    await expect(receipt.getByText(/Typowy potencjał oszczędności FinOps/))
      .toBeVisible();
    await receipt.getByRole("button", { name: /Usuń: Rozbudowana platforma/ })
      .click();
    await expectVisibleText(
      page,
      "5 000 zł netto",
    );
    await expectVisibleText(
      page,
      "2–3 dni",
    );

    await page.getByRole("button", { name: /Budowa aplikacji/ })
      .click();
    await expectVisibleText(
      page,
      "29 000–36 000 zł netto",
    );
    await clickLocator(page.getByRole(
      "radio",
      { name: /Start od pomysłu lub opisu procesu/ },
    ));
    await expectVisibleText(
      page,
      "33 500–40 500 zł netto",
    );
    await clickLocator(page.getByRole("radio", { name: /Opieka utrzymaniowa/ }));
    receipt = openReceipt(page);
    await expect(receipt.getByText("Opcjonalna opieka utrzymaniowa: 1 500 zł/mies. netto (do 4 h/mies.)."))
      .toBeVisible();
    await expect(receipt.getByText(/Zaczynasz od samego Blueprintu/))
      .toBeVisible();

    await receipt.getByRole("button", { name: "Kopiuj link do wyceny" })
      .click();
    await expect(receipt.getByText("Skopiowano link"))
      .toBeVisible();

    const form = await openSubmitForm(page, receipt);

    await form.getByLabel("Twój e-mail")
      .fill("niepoprawny");
    await form.getByRole("button", { name: "Wyślij konfigurację" })
      .click();
    await expect(form.getByText("Podaj poprawny adres e-mail."))
      .toBeVisible();

    await form.getByLabel("Twój e-mail")
      .fill("klient@example.com");
    await form.getByLabel("Komentarz (opcjonalnie)")
      .fill("Proszę o kontakt w sprawie wdrożenia.");
    await clickLocator(
      form.getByLabel("Chcę podpisać NDA przed omówieniem szczegółów"),
    );
    await form.getByRole("button", { name: "Wyślij konfigurację" })
      .click();
    await expect(form.getByText("Konfiguracja została wysłana"))
      .toBeVisible();
  },
);

test(
  "shows the inline receipt and hides the sticky bar next to it",
  async ({ page }) => {
    await page.goto("/wycena");
    await acceptCookies(page);

    const inlineReceipt = page.locator("aside");

    await inlineReceipt.scrollIntoViewIfNeeded();

    await expect(inlineReceipt)
      .toBeVisible();
    await expect(
      page.getByRole("region", { name: /Podaj e-mail/ })
        .getByRole("button", { name: "Wyślij konfigurację" }),
    )
      .toBeVisible();
    await expect(page.getByRole("button", { name: /Sprawdź i wyślij/ }))
      .toBeHidden();
  },
);

test(
  "has no WCAG 2.2 AA violations with the receipt accessible",
  async ({ page }) => {
    await page.goto("/wycena");
    await acceptCookies(page);
    await page.evaluate(async () => {
      await Promise.all(
        document.getAnimations()
          .map(animation => animation.finished),
      );
    });

    const desktopResults = await new AxeBuilder({ page })
      .withTags(wcagTags)
      .analyze();

    expect(desktopResults.violations)
      .toEqual([]);
  },
);

test(
  "switches across all five configurator tracks",
  async ({ page }) => {
    await page.goto("/wycena");
    await acceptCookies(page);

    const tracks = [
      { field: "Płatności, moduł AI i integracje", name: /Budowa aplikacji/ },
      { field: "Co wymaga naprawy lub wdrożenia?", name: /Vibecoding i naprawa/ },
      {
        field: "Źródła danych, integracje i interfejs",
        name: /Automatyzacje i AI/,
      },
      { field: "Główny cel audytu", name: /Audyt i koszty/ },
      { field: "Główne wyzwania", name: /Doradztwo i opieka/ },
    ];

    for (const track of tracks) {
      const button = page.getByRole("button", { name: track.name });

      await button.click();
      await expect(button)
        .toHaveAttribute("aria-pressed", "true");
      await expectVisibleText(
        page,
        track.field,
      );
    }
  },
);

test(
  "restores a deep-linked AI configuration after reload",
  async ({ page }) => {
    await page.goto(configuratorUrl);
    await acceptCookies(page);

    const aiButton = page.getByRole("button", { name: /Automatyzacje i AI/ });

    await expect(aiButton)
      .toHaveAttribute("aria-pressed", "true");
    await expectVisibleText(
      page,
      "Źródła danych, integracje i interfejs",
    );

    await page.reload({ waitUntil: "load" });

    await expect(aiButton)
      .toHaveAttribute("aria-pressed", "true");
    await expectVisibleText(
      page,
      "Źródła danych, integracje i interfejs",
    );
  },
);

test(
  "toggles an add-on and updates declarative Safe-Start in the receipt",
  async ({ page }) => {
    await page.goto("/wycena");
    await acceptCookies(page);

    const addon = page.getByRole(
      "checkbox",
      { name: /Połączenie z systemem przez API/ },
    );

    await clickLocator(addon);
    await expect(addon)
      .toBeChecked();

    const receipt = openReceipt(page);

    await expect(receipt.getByText(/Połączenie z systemem przez API/)
      .first())
      .toBeVisible();
    await expect(receipt.getByText(/Zaczynasz od samego Blueprintu/))
      .toBeHidden();

    await clickLocator(page.getByRole(
      "radio",
      { name: /Start od pomysłu lub opisu procesu/ },
    ));
    await expect(receipt.getByText(/Zaczynasz od samego Blueprintu/))
      .toBeVisible();

    await clickLocator(page.getByRole(
      "radio",
      { name: /Mam gotowe makiety/ },
    ));
    await expect(receipt.getByText(/Zaczynasz od samego Blueprintu/))
      .toBeHidden();
  },
);

test(
  "hides irrelevant steps for standalone blueprint_only and vibe_starter",
  async ({ page }) => {
    await page.goto("/wycena?t=mvp&s=blueprint_only");
    await acceptCookies(page);

    await expectVisibleText(
      page,
      "4 500 zł netto",
    );
    await expectVisibleText(
      page,
      "3–4 dni",
    );
    await expect(page.getByRole("heading", { name: "Od czego zaczynamy?" }))
      .toBeHidden();
    await expect(page.getByRole("heading", { name: "Płatności, moduł AI i integracje" }))
      .toBeHidden();
    await expect(openReceipt(page)
      .getByText(/Sam Blueprint/))
      .toBeVisible();

    await clickLocator(page.getByRole(
      "radio",
      { name: /Fundament pod vibecoding/ },
    ));
    await expect(page.getByRole("heading", { name: "Od czego zaczynamy?" }))
      .toBeHidden();
    await expect(page.getByRole("heading", { name: "Płatności, moduł AI i integracje" }))
      .toBeVisible();
    await expectVisibleText(
      page,
      "8 000–9 500 zł netto",
    );

    await clickLocator(page.getByRole(
      "radio",
      { name: /Płatności jednorazowe/ },
    ));
    await expectVisibleText(
      page,
      "11 000–12 500 zł netto",
    );
  },
);

test(
  "handles MOD. 02 diag_only, single_blocker context, and vibe_harden baseline",
  async ({ page }) => {
    await page.goto("/wycena?t=rescue&o=diag_only");
    await acceptCookies(page);

    await expectVisibleText(
      page,
      "2 900 zł netto",
    );
    await expectVisibleText(
      page,
      "2 dni",
    );
    await expect(page.getByRole("heading", { name: "Jaki problem odblokowujemy?" }))
      .toBeHidden();
    await expect(page.getByRole("heading", { name: "Co wymaga naprawy lub wdrożenia?" }))
      .toBeHidden();
    await expect(openReceipt(page)
      .getByText(/Diagnoza kodu w 48\s+h/))
      .toBeVisible();

    await clickLocator(page.getByRole(
      "radio",
      { name: /Szybkie odblokowanie 1\s+konkretnego problemu po AI/ },
    ));
    await expectVisibleText(
      page,
      "3 900 zł netto",
    );
    await expectVisibleText(
      page,
      "2–3 dni",
    );
    await expect(page.getByRole("heading", { name: "Jaki problem odblokowujemy?" }))
      .toBeVisible();
    await expect(page.getByRole("heading", { name: "Opieka po odblokowaniu" }))
      .toBeVisible();
    await expect(page.getByRole("heading", { name: "Co wymaga naprawy lub wdrożenia?" }))
      .toBeHidden();

    await clickLocator(page.getByRole(
      "radio",
      { name: /Naprawa lub podpięcie płatności i webhooków/ },
    ));
    await expect(openReceipt(page)
      .getByText(/Naprawa lub podpięcie płatności i webhooków/))
      .toBeVisible();

    await clickLocator(page.getByRole(
      "radio",
      { name: /Dokończenie i zabezpieczenie aplikacji z vibecodingu/ },
    ));
    await expectVisibleText(
      page,
      "9 000–11 500 zł netto",
    );
    await expectVisibleText(
      page,
      "Wliczone w cenę",
    );
    await expectVisibleText(
      page,
      "Przegląd kodu, zabezpieczenie bazy, uprawnień, " +
      "kluczy API, ochrony danych (m.in. OWASP, RODO) i 30 dni gwarancji",
    );
    await expect(page.getByRole("checkbox", { name: /Naprawa logowania, sesji i ról/ }))
      .toBeVisible();
    await expect(page.getByRole("checkbox", { name: /Naprawa lub podpięcie płatności/ }))
      .toBeVisible();
    const startModeLabel = page.locator("label", {
      hasText: /Najpierw diagnoza kodu w 48\s+h/,
    });

    await expect(startModeLabel)
      .toContainText("Etap startowy");
    await expect(startModeLabel)
      .not.toContainText("W cenie");
  },
);

test(
  "handles MOD. 03 baseline, b2c_assistant, scale_m pricing + OPEX, and sla_ai care",
  async ({ page }) => {
    await page.goto(configuratorUrl);
    await acceptCookies(page);

    await expectVisibleText(
      page,
      "21 000–26 000 zł netto",
    );
    await expectVisibleText(
      page,
      "Wliczone w cenę",
    );
    await expectVisibleText(
      page,
      "Obsługa plików (np. PDF, Word, Excel), " +
      "poczty e-mail lub treści strony WWW oraz 30 dni gwarancji",
    );

    await clickLocator(page.getByRole(
      "radio",
      { name: /Asystent AI dla klientów lub zespołu/ },
    ));
    await expectVisibleText(
      page,
      "10 500–13 000 zł netto",
    );

    const scaleMLabel = page.locator("label", {
      hasText: /1\s+500–10\s+000 zapytań miesięcznie/,
    });

    await expect(scaleMLabel)
      .toContainText("+2 000 zł");
    await clickLocator(page.getByRole(
      "radio",
      { name: /1\s+500–10\s+000 zapytań miesięcznie/ },
    ));
    await expectVisibleText(
      page,
      "12 500–15 000 zł netto",
    );
    await expectVisibleText(
      page,
      "300–750 zł/mies.",
    );

    await clickLocator(page.getByRole(
      "radio",
      { name: /Opieka nad automatyzacją i AI/ },
    ));
    const receipt = openReceipt(page);

    await expect(
      receipt.getByText(
        /Opcjonalna opieka nad automatyzacją i AI: 1\s+500\s+zł\/mies\./,
      ),
    )
      .toBeVisible();
  },
);

test(
  "handles MOD. 04 fixed audit pricing and gates FinOps note on vendor_verify",
  async ({ page }) => {
    await page.goto("/wycena?t=audit&p=vendor_verify");
    await acceptCookies(page);

    await expectVisibleText(
      page,
      "7 000 zł netto",
    );
    await expectVisibleText(
      page,
      "3–4 dni",
    );

    await clickLocator(page.locator('input[value="scale_l"]'));
    await expectVisibleText(
      page,
      "11 500 zł netto",
    );
    await expectVisibleText(
      page,
      "5–6 dni",
    );
    await expect(page.getByText(/Typowy potencjał oszczędności FinOps/))
      .toBeHidden();

    await clickLocator(page.locator('input[value="security_arch"]'));
    await expectVisibleText(
      page,
      "11 500 zł netto",
    );
    await expect(page.getByText(/Typowy potencjał oszczędności FinOps/))
      .toBeHidden();

    await clickLocator(page.locator('input[value="audit_360"]'));
    await expectVisibleText(
      page,
      "15 500 zł netto",
    );
    await expectVisibleText(
      page,
      "7–8 dni",
    );
    await expect(
      openReceipt(page)
        .getByText(/Typowy potencjał oszczędności FinOps/),
    )
      .toBeVisible();

    await clickLocator(page.locator('input[value="scale_enterprise"]'));
    await expectVisibleText(
      page,
      "2–4 tyg. (wycena etapowa)",
    );
  },
);

test(
  "handles MOD. 05 fixed monthly ladder and omits included badges on challenges",
  async ({ page }) => {
    await page.goto("/wycena?t=advisory");
    await acceptCookies(page);

    await expectVisibleText(
      page,
      "3 500 zł/mies. netto",
    );

    await clickLocator(page.locator('input[value="vibe_guard"]'));
    await expectVisibleText(
      page,
      "1 800 zł/mies. netto",
    );

    await clickLocator(page.locator('input[value="architect_25h"]'));
    await expectVisibleText(
      page,
      "8 500 zł/mies. netto",
    );

    const challengesGroup = page.getByRole(
      "group",
      { name: "Główne wyzwania" },
    );

    await expect(challengesGroup.locator('input[type="checkbox"]'))
      .toHaveCount(7);
    await expect(challengesGroup.getByText("W cenie"))
      .toHaveCount(0);
  },
);

test(
  "submits a one-field configurator request",
  async ({ page }) => {
    await page.goto(configuratorUrl);
    await acceptCookies(page);

    const receipt = openReceipt(page);
    const form = await openSubmitForm(page, receipt);

    await form.getByLabel("Twój e-mail")
      .fill("klient@example.com");
    await form.getByRole("button", { name: "Wyślij konfigurację" })
      .click();

    await expect(form.getByText("Konfiguracja została wysłana"))
      .toBeVisible();
  },
);

test(
  "keeps the desktop summary sticky and fully visible above the submission step",
  async ({ page }) => {
    await page.goto(configuratorUrl);
    await acceptCookies(page);

    const aside = page.locator("aside");

    await expect(aside)
      .toBeVisible();

    const base = await aside.evaluate(element => ({
      maxHeight: globalThis.getComputedStyle(element).maxHeight,
      overflowY: globalThis.getComputedStyle(element).overflowY,
      position: globalThis.getComputedStyle(element).position,
      top: globalThis.getComputedStyle(element).top,
    }));

    expect(base.position)
      .toBe("sticky");
    expect(base.top)
      .toBe("96px");
    expect(base.overflowY)
      .toBe("visible");
    expect(base.maxHeight)
      .toBe("none");

    await clickLocator(page.getByRole(
      "checkbox",
      { name: /Własny panel WWW/ },
    ));

    await page.evaluate(() => {
      globalThis.scrollTo(0, 500);
    });

    const box = await aside.boundingBox();
    const viewportHeight = page.viewportSize()?.height ?? 900;

    expect(box?.y ?? 0)
      .toBeGreaterThanOrEqual(95);
    expect((box?.y ?? 0) + (box?.height ?? 0))
      .toBeLessThanOrEqual(viewportHeight);

    const form = await openSubmitForm(page, aside);
    const email = form.getByLabel("Twój e-mail");

    await expect(email)
      .toBeFocused();

    const metrics = await aside.evaluate(element => ({
      clientHeight: element.clientHeight,
      scrollHeight: element.scrollHeight,
    }));

    expect(metrics.scrollHeight)
      .toBeLessThanOrEqual(metrics.clientHeight + 1);
  },
);

test(
  "collapses a full MVP selection to two preview rows and keeps the summary in view",
  async ({ page }) => {
    await page.goto("/wycena?t=mvp");
    await acceptCookies(page);

    await clickLocator(page.getByRole(
      "radio",
      { name: /Subskrypcje i automatyczne faktury/ },
    ));
    await clickLocator(page.getByRole(
      "radio",
      { name: /Zaawansowany moduł AI/ },
    ));
    await clickLocator(page.getByRole(
      "radio",
      { name: /Izolowany serwer/ },
    ));
    for (const name of [
      /Połączenie z systemem przez API/,
      /Integracja z ERP/,
      /Wersja wielojęzyczna/,
      /Powiadomienia SMS/,
    ]) {
      await clickLocator(page.getByRole("checkbox", { name }));
    }

    const aside = page.locator("aside");
    const lineItems = aside.locator("ul")
      .first()
      .locator("li");
    const toggle = aside.getByRole("button", {
      name: /Pokaż \d+ pozostałych pozycji|Zwiń listę pozycji/,
    });

    await expect(toggle)
      .toHaveAttribute("aria-expanded", "false");
    await expect(toggle)
      .toContainText("Pokaż 6 pozostałych pozycji");
    await expect(lineItems)
      .toHaveCount(2);
    await expect(aside.getByText(/Powiadomienia SMS/))
      .toBeVisible();
    await expect(aside.getByText(/Orientacyjna inwestycja/i))
      .toBeVisible();
    const previewLabels = await lineItems.allTextContents();

    await expect(aside.getByRole("button", { name: /Odbierz specyfikację/ }))
      .toBeVisible();

    await page.evaluate(() => {
      globalThis.scrollTo(0, 500);
    });

    const collapsedBox = await aside.boundingBox();
    const viewportHeight = page.viewportSize()?.height ?? 900;

    expect(collapsedBox?.y ?? 0)
      .toBeGreaterThanOrEqual(95);
    expect((collapsedBox?.y ?? 0) + (collapsedBox?.height ?? 0))
      .toBeLessThanOrEqual(viewportHeight);

    await toggle.click();

    await expect(toggle)
      .toHaveAttribute("aria-expanded", "true");
    await expect(aside.getByRole("button", { name: "Zwiń listę pozycji" }))
      .toBeVisible();
    await expect(lineItems)
      .toHaveCount(8);
    await expect(lineItems.nth(0))
      .toContainText(previewLabels[0] ?? "");
    await expect(lineItems.nth(1))
      .toContainText(previewLabels[1] ?? "");

    await aside.getByRole("button", { name: "Zwiń listę pozycji" })
      .click();

    await expect(lineItems)
      .toHaveCount(2);
    await expect(toggle)
      .toHaveAttribute("aria-expanded", "false");
  },
);

test(
  "adjusts integration quantities with the stepper and restores them on reload",
  async ({ page }) => {
    await page.goto("/wycena?t=mvp&s=mvp&r=ready_spec");
    await acceptCookies(page);

    const apiCheckbox = page.getByRole(
      "checkbox",
      { name: /Połączenie z systemem przez API/ },
    );

    await expect(page.getByText("+3 500–4 500 zł/szt."))
      .toBeVisible();

    await clickLocator(apiCheckbox);

    const decreaseButton = page.getByRole(
      "button",
      { name: /Zmniejsz liczbę: Połączenie z systemem przez API/ },
    );
    const increaseButton = page.getByRole(
      "button",
      { name: /Zwiększ liczbę: Połączenie z systemem przez API/ },
    );

    await expect(decreaseButton)
      .toBeDisabled();
    await expect(increaseButton)
      .toBeEnabled();

    await increaseButton.click();

    await expect(decreaseButton)
      .toBeEnabled();
    await expectVisibleText(
      page,
      "36 000–45 000 zł netto",
    );
    await expect(openReceipt(page)
      .getByText(/Połączenie z systemem przez API.*×\s+2/))
      .toBeVisible();
    await expect.poll(() => new URL(page.url()).searchParams.get("a"))
      .toBe("api_simple:2");

    await page.reload();
    await expect(apiCheckbox)
      .toBeChecked();
    await expectVisibleText(
      page,
      "36 000–45 000 zł netto",
    );
    await expect(openReceipt(page)
      .getByText(/Połączenie z systemem przez API.*×\s+2/))
      .toBeVisible();

    await openReceipt(page)
      .getByRole(
        "button",
        { name: /Usuń: Połączenie z systemem przez API/ },
      )
      .click();

    await expect(apiCheckbox)
      .not.toBeChecked();
    await expectVisibleText(
      page,
      "29 000–36 000 zł netto",
    );
  },
);

test(
  "opens privacy link in a new tab and preserves configurator submit draft on back",
  async ({ page }) => {
    await page.goto(configuratorUrl);
    await acceptCookies(page);

    const receipt = openReceipt(page);
    const form = await openSubmitForm(page, receipt);
    const privacyLink = form.locator(
      "a[href='/polityki/polityka-prywatnosci']",
    );

    await expect(privacyLink)
      .toHaveAttribute("target", "_blank");
    await expect(privacyLink)
      .toHaveAttribute("rel", /noopener/);

    await form.getByLabel("Twój e-mail")
      .fill("klient@example.com");
    await form.getByLabel("Komentarz (opcjonalnie)")
      .fill("Integracja z istniejącym ERP i KSeF.");
    await clickLocator(
      form.getByLabel("Chcę podpisać NDA przed omówieniem szczegółów"),
    );

    await page.goto("/polityki/polityka-prywatnosci");
    await page.goBack();

    const restoredForm = page.getByRole("region", { name: /Podaj e-mail/ });

    await expect(restoredForm.getByLabel("Twój e-mail"))
      .toHaveValue("klient@example.com");
    await expect(restoredForm.getByLabel("Komentarz (opcjonalnie)"))
      .toHaveValue("Integracja z istniejącym ERP i KSeF.");
    await expect(restoredForm.getByLabel(
      "Chcę podpisać NDA przed omówieniem szczegółów",
    ))
      .toBeChecked();

    await restoredForm.getByRole("button", { name: "Wyślij konfigurację" })
      .click();
    await expect(restoredForm.getByText("Konfiguracja została wysłana"))
      .toBeVisible();

    await page.reload();

    const reloadedForm = page.getByRole("region", { name: /Podaj e-mail/ });

    await expect(reloadedForm.getByLabel("Twój e-mail"))
      .toHaveValue("");
    await expect(reloadedForm.getByLabel("Komentarz (opcjonalnie)"))
      .toHaveValue("");
    await expect(reloadedForm.getByLabel(
      "Chcę podpisać NDA przed omówieniem szczegółów",
    ))
      .not.toBeChecked();
  },
);

test(
  "preserves selected configurator options when navigating away and returning via navbar",
  async ({ page }) => {
    await page.goto("/wycena");
    await acceptCookies(page);

    await page.getByRole("button", { name: /Automatyzacje i AI/ })
      .click();
    await clickLocator(page.getByRole(
      "radio",
      { name: /Asystent AI dla klientów lub zespołu/ },
    ));
    await clickLocator(page.getByRole(
      "checkbox",
      { name: /Połączenie z systemem przez API/ },
    ));
    await page.getByRole(
      "button",
      { name: /Zwiększ liczbę: Połączenie z systemem przez API/ },
    )
      .click();

    await page.getByRole("link", { name: "Kontakt" })
      .first()
      .click();
    await expect(page)
      .toHaveURL(/\/kontakt$/);

    await page.getByRole("link", { name: /Wycena online/ })
      .first()
      .click();
    await expect(page)
      .toHaveURL(/\/wycena\?t=ai/);

    await expect(page.getByRole("button", { name: /Automatyzacje i AI/ }))
      .toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole(
      "radio",
      { name: /Asystent AI dla klientów lub zespołu/ },
    ))
      .toBeChecked();
    await expect(page.getByRole(
      "checkbox",
      { name: /Połączenie z systemem przez API/ },
    ))
      .toBeChecked();
    await expect(openReceipt(page)
      .getByText(/Połączenie z systemem przez API.*×\s+2/))
      .toBeVisible();
  },
);

test(
  "marks required email, shows summary alert, and focuses email on invalid submit",
  async ({ page }) => {
    await page.setViewportSize({
      height: 560,
      width: 1280,
    });
    await page.goto(configuratorUrl);
    await acceptCookies(page);

    const form = page.getByRole("region", { name: /Podaj e-mail/ });

    await expect(form.getByText("Pole oznaczone * jest wymagane."))
      .toBeVisible();

    await form.getByRole("button", { name: /Dodaj pliki lub szkic/ })
      .click();

    const submitButton = form.getByRole(
      "button",
      { name: "Wyślij konfigurację" },
    );

    await submitButton.scrollIntoViewIfNeeded();
    await submitButton.click();

    const emailInput = form.getByLabel("Twój e-mail");

    await expect(emailInput)
      .toBeInViewport();
    await expect(emailInput)
      .toBeFocused();
    await expect(emailInput)
      .toHaveAttribute("aria-required", "true");
    await expect(emailInput)
      .toHaveAttribute("aria-invalid", "true");
    await expect(form.getByText("Podaj adres e-mail."))
      .toBeVisible();
    await expect(form.getByRole("alert"))
      .toContainText("Uzupełnij wymagane pole przed wysłaniem.");

    await emailInput.fill("niepoprawny");
    await expect(form.getByRole("alert"))
      .toBeHidden();

    await submitButton.click();

    await expect(emailInput)
      .toBeFocused();
    await expect(form.getByText("Podaj poprawny adres e-mail."))
      .toBeVisible();
    await expect(form.getByRole("alert"))
      .toContainText("Popraw adres e-mail przed wysłaniem.");
  },
);
