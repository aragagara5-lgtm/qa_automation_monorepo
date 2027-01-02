import { test } from '../fixtures';
import { expect } from '@playwright/test';
import path from 'path';
import { RecipeCategory } from '../types/enums';
import { RecipeFixture } from '../types/fixtures';
import { uniqueRecipeTitle } from './helpers/unique-data';

const RECIPE_DETAILS_PATH_PREFIX = '/recipes/';
const REQUIRED_ERROR_TEXT = 'Required';
const REQUIRED_FIELDS_COUNT = 7;

const testRecipe: Omit<RecipeFixture, 'title'> = {
  description: 'A tasty recipe created by an automated test',
  time: '30',
  calories: '250',
  category: RecipeCategory.Dessert,
  ingredientName: 'Squid',
  ingredientAmount: '200g',
  instructions: 'Mix everything together and cook for 30 minutes',
};

test.describe('Додавання рецепта', () => {
  test('успішне створення рецепта з усіма полями', async ({ addRecipePage }, testInfo) => {
    await addRecipePage.uploadPhoto(path.join(__dirname, '..', 'data', 'test-photo.png'));
    await addRecipePage.fillTitle(uniqueRecipeTitle(testInfo.workerIndex));
    await addRecipePage.fillDescription(testRecipe.description);
    await addRecipePage.fillTime(testRecipe.time);
    await addRecipePage.fillCalories(testRecipe.calories);
    await addRecipePage.selectCategory(testRecipe.category);
    await addRecipePage.addIngredient(testRecipe.ingredientName, testRecipe.ingredientAmount);
    await addRecipePage.fillInstructions(testRecipe.instructions);

    await expect(addRecipePage.ingredientRows).toHaveCount(1);
    await expect(addRecipePage.ingredientRows.first()).toContainText(testRecipe.ingredientName);
    await expect(addRecipePage.ingredientRows.first()).toContainText(testRecipe.ingredientAmount);

    await addRecipePage.submit();

    await expect(addRecipePage.successToast).toBeVisible();
    await expect(addRecipePage.page).toHaveURL((url) =>
      url.pathname.startsWith(RECIPE_DETAILS_PATH_PREFIX),
    );
  });

  test('порожня форма показує повідомлення про обовʼязкові поля', async ({ addRecipePage }) => {
    await addRecipePage.submit();

    await expect(addRecipePage.errorMessages).toHaveCount(REQUIRED_FIELDS_COUNT);

    const errors = await addRecipePage.getErrorMessagesTexts();
    expect(errors.every((text) => text === REQUIRED_ERROR_TEXT)).toBe(true);
  });
});