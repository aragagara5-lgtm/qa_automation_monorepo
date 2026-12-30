import { test, expect } from "@playwright/test";

test.describe("Список рецептів", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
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
    // Перевіряється перехід, а не конкретний рецепт, тому беремо першу картку:
    // тест не залежить від того, які рецепти зараз у базі
    const firstCard = page.locator('article').first();

    await firstCard.getByRole('button', { name: 'Learn more' }).click();

    // Адреса містить числовий id рецепта (змінна частина), тому регулярний вираз
    await expect(page).toHaveURL(/\/recipes\/\d+$/);
  });
  });