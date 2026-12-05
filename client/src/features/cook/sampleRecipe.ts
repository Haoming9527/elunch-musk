import type { Recipe } from "@elunch/shared";

export const sampleRecipe: Recipe = {
  id: "sample", title: "Garlic scallion egg rice", source: "curated", servings: 1,
  activeMinutes: 12, tags: ["vegetarian"], macros: { carbsGrams: 48, fatsGrams: 15, proteinGrams: 17 },
  ingredients: [
    { name: "cooked chilled rice", quantity: 1, unit: "cup", category: "Pantry", substitutes: ["cooked quinoa"] },
    { name: "eggs", quantity: 2, unit: "large", category: "Protein", substitutes: ["firm tofu"] },
    { name: "garlic", quantity: 2, unit: "cloves", category: "Produce", substitutes: ["garlic powder"] },
    { name: "scallions", quantity: 2, unit: "stalks", category: "Produce", substitutes: ["chives"] },
    { name: "vegetable oil", quantity: 1, unit: "tsp", category: "Pantry", substitutes: ["olive oil"] },
    { name: "soy sauce", quantity: 1, unit: "tsp", category: "Pantry", substitutes: ["tamari"] },
  ],
  steps: [
    { index: 1, instruction: "Mince the garlic, slice the scallions, and beat both eggs in a bowl.", timerSeconds: null },
    { index: 2, instruction: "Warm the oil in a skillet over medium heat. Stir in the garlic and scallion whites until fragrant.", timerSeconds: 30 },
    { index: 3, instruction: "Add the eggs and stir until set.", timerSeconds: null },
    { index: 4, instruction: "Fold in the rice and soy sauce. Stir until the rice is steaming hot throughout.", timerSeconds: null },
    { index: 5, instruction: "Scatter the scallion greens over the rice and serve.", timerSeconds: null },
  ],
};
