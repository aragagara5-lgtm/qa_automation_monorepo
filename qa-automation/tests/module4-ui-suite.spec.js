import { test, expect } from "@playwright/test";

test.describe("Вхід у Tasteorama", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:5173/auth/login");
  });

  test("успішний вхід переводить на головну сторінку", async ({ page }) => {
    // Локатори з аудиту ДЗ 3: data-testid немає, тому унікальний id (пункт 2 шкали),
    // а для кнопки тег + type, бо id/name/aria-label відсутні (пункт 4)
    const emailField = page.locator("#email");
    const passwordField = page.locator("#password");
    const submitButton = page.locator('button[type="submit"]');

    await emailField.fill(process.env.TEST_EMAIL);
    await passwordField.fill(process.env.TEST_PASSWORD);
    await submitButton.click();

    // Адреса після входу завжди та сама, тому точний рядок, а не регулярний вираз
    await expect(page).toHaveURL("http://localhost:5173/");
  });

  test("неправильний пароль показує помилку і не переводить на головну", async ({
    page,
  }) => {
    const emailField = page.locator("#email");
    const passwordField = page.locator("#password");
    const submitButton = page.locator('button[type="submit"]');

    const errorToast = page.locator('[role="alert"]');

    await emailField.fill(process.env.TEST_EMAIL);
    await passwordField.fill("definitely-wrong-password");
    await submitButton.click();

    // toHaveText: текст помилки повністю статичний ("UnauthorizedError"),
    // тому точний збіг; для повідомлення зі змінною частиною брали б toContainText
    await expect(errorToast).toHaveText("UnauthorizedError");

    // Адреса не змінилась: лишились на сторінці логіну
    await expect(page).toHaveURL("http://localhost:5173/auth/login");
  });
});

test.describe("Список рецептів", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:5173/");
  });

  test("перша картка списку рецептів видима", async ({ page }) => {
    // Локатор з аудиту ДЗ 3: на головній 12 карток <article>
    const recipeCards = page.locator("article");

    // Один асерт на кількість замість циклу: список не порожній
    await expect(recipeCards).not.toHaveCount(0);

    // Вибір за позицією законний: перевіряємо саме "першу картку списку",
    // тут порядок є частиною вимоги, а не способом уникнути пошуку за змістом.
    // Без .first() видимість впала б зі strict mode violation (знайдено 12 елементів)
    await expect(recipeCards.first()).toBeVisible();
  });

  test('перехід на наступну сторінку активує стрілку "previous page"', async ({
    page,
  }) => {
    // Локатори з аудиту ДЗ 3 (крок 5): aria-label (пункт 3 шкали), а не клас із хешем.
    // "next page" перевірено в DevTools: length = 1
    const previousPageButton = page.locator(
      'button[aria-label="previous page"]',
    );
    const nextPageButton = page.locator('button[aria-label="next page"]');

    // До дії: на першій сторінці стрілка назад заблокована
    await expect(previousPageButton).toBeDisabled();

    await nextPageButton.click();

    // Після дії: стрілка стала активною. Автоочікування саме дочекається зміни стану,
    // тому ні force: true, ні ручних пауз не потрібно
    await expect(previousPageButton).toBeEnabled();
  });

    test('кнопка "Learn more" відкриває сторінку обраного рецепта', async ({ page }) => {
    // Картка вибирається за змістом (назвою), а не за позицією.
    // Рецепт має бути на першій сторінці видачі
    const stamppotCard = page.locator('article').filter({ hasText: 'Stamppot' });

    // Кнопка шукається всередині знайденої картки: у кожної картки є своя "Learn more"
    const learnMoreButton = stamppotCard.getByRole('button', { name: 'Learn more' });

    await learnMoreButton.click();

    // Адреса містить числовий id рецепта (змінна частина), тому регулярний вираз
    await expect(page).toHaveURL(/\/recipes\/\d+$/);
  });
});
