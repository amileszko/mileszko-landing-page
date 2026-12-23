import { expectNoA11yViolations } from "./a11y";
import { dismissConsent, expect, test } from "./fixtures";

test(
  "hero cockpit pills and video modal stay interactive and accessible",
  async ({ page }) => {
    await page.goto("/");
    await dismissConsent(page);

    const trackGroup = page.getByRole(
      "group",
      { name: "Wybierz obszar usługi" },
    );
    const pills = trackGroup.getByRole("button");

    await expect(pills)
      .toHaveCount(5);
    await expect(page.getByRole(
      "button",
      { name: /Budowa aplikacji/ },
    ))
      .toHaveAttribute("aria-pressed", "true");

    const transitions = [
      {
        label: /Vibecoding i naprawa/,
        price: "od 3 500 zł netto",
      },
      {
        label: /Automatyzacje i AI/,
        price: "od 8 000 zł netto",
      },
      {
        label: /Audyt i koszty/,
        price: "od 4 500 zł netto",
      },
      {
        label: /Doradztwo i opieka/,
        price: "od 1 800 zł/mies. netto",
      },
      {
        label: /Budowa aplikacji/,
        price: "od 7 500 zł netto",
      },
    ];

    for (const transition of transitions) {
      const pill = trackGroup.getByRole(
        "button",
        { name: transition.label },
      );

      await pill.click();
      await expect(pill)
        .toHaveAttribute("aria-pressed", "true");
      await expect(trackGroup.locator('button[aria-pressed="true"]'))
        .toHaveCount(1);
      await expect(page.getByText(transition.price)
        .filter({ visible: true })
        .first())
        .toBeVisible();
    }

    const videoTrigger = page.getByRole(
      "button",
      { name: "Wideo (~90s)" },
    );
    const videoDialog = page.getByRole("dialog");

    await videoTrigger.click();
    await expect(videoDialog)
      .toBeVisible();
    await expect(page.getByRole(
      "heading",
      { name: "Poznajmy się przed rozmową" },
    ))
      .toBeVisible();
    await expectNoA11yViolations(page, "video modal");

    await page.keyboard.press("Escape");
    await expect(videoDialog)
      .toBeHidden();

    await videoTrigger.click();
    await expect(videoDialog)
      .toBeVisible();

    const videoOverlay = page.locator('[class*="bg-cockpit/75"]')
      .filter({ visible: true })
      .first();

    await expect(videoOverlay)
      .toBeVisible();
    await videoOverlay.click({ position: { x: 8, y: 8 } });
    await expect(videoDialog)
      .toBeHidden();
  },
);

test(
  "configurator inline option explainer opens without blocking neighbors, closes on Escape and restores focus",
  async ({ page }) => {
    await page.setViewportSize({
      height: 844,
      width: 390,
    });
    await page.goto("/wycena?t=advisory&e=vibe_guard");
    await dismissConsent(page);

    const triggers = page.getByRole(
      "button",
      { name: /^Wyjaśnienie opcji:/ },
    );
    const firstTrigger = triggers.nth(1);
    const secondTrigger = triggers.nth(2);

    await firstTrigger.click();
    await expect(firstTrigger)
      .toHaveAttribute("aria-expanded", "true");
    const firstPanel = page.getByRole("note")
      .filter({ visible: true })
      .first();

    await expect(firstPanel)
      .toBeVisible();
    await expect(firstPanel)
      .not.toBeEmpty();
    await expectNoA11yViolations(page, "explainer disclosure");

    // Opening the adjacent option explainer must not be blocked by the first one.
    await secondTrigger.click();
    await expect(secondTrigger)
      .toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("note")
      .filter({ visible: true }))
      .toHaveCount(2);

    await page.keyboard.press("Escape");
    await expect(firstTrigger)
      .toHaveAttribute("aria-expanded", "false");
    await expect(secondTrigger)
      .toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("note")
      .filter({ visible: true }))
      .toHaveCount(0);
    await expect(secondTrigger)
      .toBeFocused();
  },
);

test(
  "project filters and architecture schematics render correctly",
  async ({ page }) => {
    await page.goto("/projekty");
    await dismissConsent(page);

    const allTab = page.getByRole(
      "tab",
      { name: "Wszystkie" },
    );
    const b2bTab = page.getByRole(
      "tab",
      { name: "Aplikacje webowe, SaaS i MVP" },
    );
    const aiTab = page.getByRole(
      "tab",
      { name: "Automatyzacja i wdrożenia AI" },
    );

    await expect(page.locator("article"))
      .toHaveCount(4);

    await b2bTab.click();
    await expect(page.locator("article#quick-quote"))
      .toBeVisible();
    await expect(page.locator("article#apetit-io"))
      .toBeVisible();
    await expect(page.locator("article#retrivis"))
      .toHaveCount(0);

    await aiTab.click();
    await expect(page.locator("article#quick-quote"))
      .toBeVisible();
    await expect(page.locator("article#retrivis"))
      .toBeVisible();
    await expect(page.locator("article#apetit-io"))
      .toHaveCount(0);

    await allTab.click();

    const projects = [
      {
        id: "quick-quote",
        stack: "ElevenLabs STT",
      },
      {
        id: "retrivis",
        stack: "ECS Fargate",
      },
      {
        id: "apetit-io",
        stack: ".NET / C# REST API",
      },
      {
        id: "mileszko-pl",
        stack: "Amazon SES",
      },
    ];

    for (const project of projects) {
      const article = page.locator(`article#${project.id}`);

      await article.getByRole(
        "tab",
        { name: "Schemat architektury" },
      )
        .click();

      await expect(article.locator("section[aria-label]"))
        .toBeVisible();
      await expect(article.locator("li[data-stage]"))
        .toHaveCount(4);
      await expect(article)
        .toContainText(project.stack);
    }
  },
);

test(
  "guide filters, table of contents and related guides navigate correctly",
  async ({ page }) => {
    await page.goto("/przewodniki");
    await dismissConsent(page);

    const guideCards = page.getByRole("article");

    await expect(guideCards)
      .toHaveCount(7);

    await page.getByRole(
      "button",
      { name: "Wdrożenia AI i RODO" },
    )
      .click();
    await expect(guideCards)
      .toHaveCount(1);
    await expect(page.getByText("Bezpieczne wdrożenia AI i baza wiedzy RAG")
      .filter({ visible: true })
      .first())
      .toBeVisible();

    await page.getByRole(
      "button",
      { name: "Wszystkie" },
    )
      .click();
    await expect(guideCards)
      .toHaveCount(7);

    await guideCards.filter({ hasText: "Ile naprawdę kosztuje aplikacja webowa" })
      .getByRole(
        "link",
        { name: "Czytaj przewodnik" },
      )
      .click();

    await expect(page)
      .toHaveURL(/\/przewodniki\/ile-kosztuje-aplikacja-webowa-i-mvp/);

    const toc = page.getByRole(
      "navigation",
      { name: "Spis treści" },
    )
      .filter({ visible: true })
      .first();
    const tocLink = toc.getByRole("link")
      .first();
    const target = await tocLink.getAttribute("href");

    expect(target)
      .toMatch(/^#/);

    if (!target) {
      throw new Error("Expected a table-of-contents anchor.");
    }

    await tocLink.click();
    await expect(page)
      .toHaveURL(new RegExp(`${target}$`));
    await expect(page.locator(target))
      .toBeVisible();

    await expect(page.getByText("Przeczytaj też powiązane przewodniki decyzyjne"))
      .toBeVisible();
    await expect(page.getByRole(
      "link",
      { name: "Przejdź do przewodnika" },
    ))
      .toHaveCount(3);

    const firstRelated = page.getByRole(
      "link",
      { name: "Przejdź do przewodnika" },
    )
      .first();

    await firstRelated.click();
    await expect(page)
      .toHaveURL(/\/przewodniki\/.+/);
  },
);

test(
  "cookie lifecycle keeps a single dialog and a non-secure local cookie",
  async ({ context, page }) => {
    await page.goto("/");

    const dialog = page.getByRole("dialog");

    await expect(dialog)
      .toBeVisible();
    await expect(dialog)
      .toHaveCount(1);
    await expectNoA11yViolations(page, "cookie preferences dialog");

    await page.getByRole(
      "button",
      { name: "Dostosuj" },
    )
      .click();

    const statisticsSwitch = page.getByRole(
      "switch",
      { name: "Statystyczne" },
    );

    await expect(statisticsSwitch)
      .toBeVisible();
    await statisticsSwitch.click();
    await expect(statisticsSwitch)
      .toHaveAttribute("aria-checked", "true");
    await expect(page.getByText("_ga")
      .filter({ visible: true })
      .first())
      .toBeVisible();
    await expectNoA11yViolations(page, "cookie preferences details");

    await page.getByRole(
      "button",
      { name: "Zaakceptuj wszystkie" },
    )
      .click();
    await expect(dialog)
      .toBeHidden();

    const granted = await page.evaluate(() =>
      ((globalThis as { dataLayer?: unknown[][] }).dataLayer ?? [])
        .some(entry =>
          entry[0] === "consent" &&
          entry[1] === "update" &&
          (entry[2] as undefined | { analytics_storage?: string })
            ?.analytics_storage === "granted"));

    expect(granted)
      .toBe(true);

    await page.getByRole(
      "button",
      { name: "Ustawienia plików cookies" },
    )
      .click();
    await expect(dialog)
      .toBeVisible();
    await expect(dialog)
      .toHaveCount(1);

    await page.getByRole(
      "button",
      { name: "Tylko niezbędne" },
    )
      .click();
    await page.waitForLoadState("load");

    await expect(dialog)
      .toHaveCount(0);
    await expect(page.locator('script[src*="googletagmanager.com"]'))
      .toHaveCount(0);

    const consentCookie = (await context.cookies())
      .find(cookie => cookie.name === "cookieConsent");

    expect(consentCookie)
      .toBeDefined();
    expect(consentCookie?.secure)
      .toBe(false);

    const record = JSON.parse(decodeURIComponent(consentCookie?.value ?? "")) as {
      categories: { necessary: boolean, statistics: boolean }
    };

    expect(record.categories)
      .toEqual({
        necessary: true,
        statistics: false,
      });

    await page.reload();

    await expect(dialog)
      .toHaveCount(0);
    expect((await context.cookies())
      .find(cookie => cookie.name === "cookieConsent")?.value)
      .toBe(consentCookie?.value);
  },
);

test(
  "unknown and enterprise paths render the 404 page without errors",
  async ({ expectedConsoleErrors, page }) => {
    expectedConsoleErrors.push(
      /Failed to load resource: the server responded with a status of 404/,
    );

    await page.goto("/");
    await dismissConsent(page);

    for (const path of [
      "/en/offer",
      "/enterprise",
      "/nie-istnieje",
    ]) {
      const response = await page.goto(path);

      expect(response?.status())
        .toBe(404);
      await expect(page.getByRole(
        "heading",
        { name: "Nie znalazłem strony pod tym adresem" },
      ))
        .toBeVisible();
      await expect(page.getByText("404 // BRAK SZUKANEJ STRONY"))
        .toBeVisible();
    }
  },
);

test(
  "edge URL normalization redirects with query parameters intact",
  async ({ page }) => {
    await page.goto("/Oferta/?utm_source=test&utm_campaign=launch");

    expect(new URL(page.url()).pathname)
      .toBe("/oferta");
    expect(new URL(page.url()).searchParams.get("utm_source"))
      .toBe("test");
    expect(new URL(page.url()).searchParams.get("utm_campaign"))
      .toBe("launch");

    await page.goto("/USLUGI/BUDOWA-APLIKACJI-MVP//?ref=nav");

    expect(new URL(page.url()).pathname)
      .toBe("/uslugi/budowa-aplikacji-mvp");
    expect(new URL(page.url()).searchParams.get("ref"))
      .toBe("nav");
  },
);
