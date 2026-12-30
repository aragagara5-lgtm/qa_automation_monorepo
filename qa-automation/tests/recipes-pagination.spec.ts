import { test, expect } from '@playwright/test';
import { RecipeData, RecipesListResponseBody } from '../types/api';

const PER_PAGE = 12;

function buildMockRecipe(index: number): RecipeData {
  return {
    id: index,
    title: `Мокований рецепт ${index}`,
    description: 'Згенеровано для перевірки пагінації',
    category: 'Dessert',
    owner_id: 1,
    area: 'Ukraine',
    time: '30',
    calories: 200,
    instructions: 'Тестові інструкції',
    thumb: null,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ingredients: [
      {
        id: '640c2dd963a319ea671e3665',
        name: 'Baking Powder',
        desc: null,
        img: null,
        measure: '100 g',
      },
    ],
  };
}

const mockRecipes = Array.from({ length: 13 }, (_, i) => buildMockRecipe(i + 1));

function buildMockResponse(pageNumber: number): RecipesListResponseBody {
  return {
    status: 200,
    message: 'Successfully found recipes!',
    data: {
      data: mockRecipes.slice((pageNumber - 1) * PER_PAGE, pageNumber * PER_PAGE),
      page: pageNumber,
      perPage: PER_PAGE,
      totalItems: mockRecipes.length,
      totalPages: 2,
      hasNextPage: pageNumber < 2,
      hasPreviousPage: pageNumber > 1,
    },
  };
}

test('пагінація показує дві сторінки при тринадцяти рецептах', async ({ page }) => {
  await page.route('**/api/recipes?**', async (route) => {
    const url = new URL(route.request().url());
    const pageNumber = Number(url.searchParams.get('page') ?? 1);
    await route.fulfill({ json: buildMockResponse(pageNumber) });
  });

  await page.goto('/');
  await expect(page.locator('article')).toHaveCount(PER_PAGE);

  const pagination = page.getByRole('button', { name: 'next page' }).locator('..');
  await expect(pagination.getByRole('button', { name: '1', exact: true })).toBeVisible();
  await expect(pagination.getByRole('button', { name: '2', exact: true })).toBeVisible();
  await expect(pagination.getByRole('button', { name: '3', exact: true })).toHaveCount(0);

  await pagination.getByRole('button', { name: '2', exact: true }).click();
  await expect(page.locator('article')).toHaveCount(1);
  await expect(page.getByText('Мокований рецепт 13')).toBeVisible();
});