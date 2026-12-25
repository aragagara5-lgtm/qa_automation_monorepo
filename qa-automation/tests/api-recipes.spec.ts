import { test, expect } from '@playwright/test';
import { DEFAULT_USER } from '../data/test-user';
import {
  LoginResponseBody,
  ErrorResponseBody,
  RecipesListResponseBody,
  NewRecipePayload,
  CreateRecipeResponseBody,
  RecipeByIdResponseBody,
} from '../types/api';

test.use({ baseURL: 'http://localhost:4040/api/' });

// тести файлу йдуть по черзі, щоб новий логін не скасовував сесію
test.describe.configure({ mode: 'default' });

// API не залежить від браузера, тому запускаємо лише в chromium
test.skip(({ browserName }) => browserName !== 'chromium', 'API-тести запускаються один раз');

let accessToken: string;

const newRecipe: NewRecipePayload = {
  title: `Борщ${Date.now()}`,
  description: 'Класичний український суп на основі буряка з овочами та мʼясом.',
  category: 'Dinner',
  area: 'Ukraine',
  time: '60 minutes',
  calories: 320,
  instructions: '1. Наріжте овочі. 2. Обсмажте буряк і моркву. 3. Варіть у бульйоні 40 хвилин.',
  ingredients: [{ id: '640c2dd963a319ea671e3743', measure: '300 g' }],
};

// POST /recipes приймає multipart/form-data, тому масив передаємо як JSON-рядок
const recipeForm = {
  ...newRecipe,
  ingredients: JSON.stringify(newRecipe.ingredients),
};

test.beforeAll(async ({ request }) => {
  const response = await request.post('auth/login', {
    data: DEFAULT_USER,
  });
  expect(response.ok(), `${response.status()} ${await response.text()}`).toBeTruthy();

  const loginBody: LoginResponseBody = await response.json();
  accessToken = loginBody.data.accessToken;
});

test('GET /recipes returns list of recipes', async ({ request }) => {
  const response = await request.get('recipes');
  expect(response.status()).toBe(200);

  const body: RecipesListResponseBody = await response.json();
  expect(Array.isArray(body.data.data)).toBeTruthy();
  expect(body.data.data.length).toBeGreaterThan(0);
});

test('POST /auth/login with wrong password fails', async ({ request }) => {
  const response = await request.post('auth/login', {
    data: { ...DEFAULT_USER, password: 'wrong-password' },
  });

  expect(response.status()).toBe(401);
  const body: ErrorResponseBody = await response.json();
  expect(body.message).toBeDefined();
});

test('POST /recipes creates a recipe and it is retrievable', async ({ request }) => {
  const createResponse = await request.post('recipes', {
    multipart: recipeForm,
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  expect(createResponse.status(), await createResponse.text()).toBe(201);

  const createBody: CreateRecipeResponseBody = await createResponse.json();
  expect(typeof createBody.data.id).toBe('number');
  expect(createBody.data).toMatchObject({
    title: newRecipe.title,
    description: newRecipe.description,
    category: newRecipe.category,
  });

  const getResponse = await request.get(`recipes/${createBody.data.id}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  expect(getResponse.status()).toBe(200);

  const getBody: RecipeByIdResponseBody = await getResponse.json();
  expect(getBody.data).toMatchObject({
    id: createBody.data.id,
    title: newRecipe.title,
  });
});

test('POST /recipes without token fails', async ({ request }) => {
  const response = await request.post('recipes', { multipart: recipeForm });
  expect(response.status()).toBe(401);
});

test('GET /recipes/{id} for non-existent id returns 404', async ({ request }) => {
  const response = await request.get('recipes/000000000000000000000000', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  expect(response.status()).toBe(404);
});