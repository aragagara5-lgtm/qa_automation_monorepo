export function uniqueRecipeTitle(workerIndex: number): string {
  return `Тестовий рецепт ${workerIndex}-${Date.now()}`;
}