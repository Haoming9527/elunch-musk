import type { AiRecipeAnswer, GroceryCategory, Recipe } from "@elunch/shared";
import { useCallback, useEffect, useRef, useState } from "react";
import { IngredientThumb } from "../../components/IngredientThumb";
import { MacroPills, RecipeImage } from "../../components/Macros";
import { requestAiRecipe } from "../../lib/api";

const ORBIT_INGREDIENTS: Array<{
  name: string;
  category: GroceryCategory;
  angleDeg: number;
}> = [
  { name: "garlic", category: "Produce", angleDeg: 0 },
  { name: "cherry tomatoes", category: "Produce", angleDeg: 60 },
  { name: "salmon", category: "Protein", angleDeg: 120 },
  { name: "baby spinach", category: "Produce", angleDeg: 180 },
  { name: "lemon", category: "Produce", angleDeg: 240 },
  { name: "chili flakes", category: "Pantry", angleDeg: 300 },
];

const QUESTION_QUIPS = [
  "Checking your flavor vibe…",
  "Scanning quick pantry combos…",
  "Picking the best next question…",
];

const RECIPE_QUIPS = [
  "Sizzling up a ≤25 min solo lunch…",
  "Balancing carbs, fats & protein…",
  "Plating & photographing your dish…",
];

function ChefThinkingStage({ isGeneratingRecipe }: { isGeneratingRecipe: boolean }) {
  const quips = isGeneratingRecipe ? RECIPE_QUIPS : QUESTION_QUIPS;
  const [quipIndex, setQuipIndex] = useState(0);

  useEffect(() => {
    setQuipIndex(0);
    const id = window.setInterval(() => {
      setQuipIndex((prev) => (prev + 1) % quips.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [quips.length, isGeneratingRecipe]);

  const radiusPx = 76;

  return (
    <div className="flex flex-col items-center justify-center py-6 text-center">
      {/* 3D Orbiting Ingredients + Sizzling Pan Stage */}
      <div
        className="relative flex h-44 w-56 items-center justify-center"
        style={{ perspective: "640px" }}
        aria-hidden="true"
      >
        {/* Soft emerald/amber radial glow */}
        <div className="pointer-events-none absolute h-24 w-24 rounded-full bg-emerald-500/20 blur-2xl" />

        {/* 3D Tilted Orbital Ring of Ingredient Medallions */}
        <div className="chef-orbit-ring relative h-40 w-40 rounded-full border border-dashed border-emerald-400/35">
          {ORBIT_INGREDIENTS.map((item) => {
            const rad = (item.angleDeg * Math.PI) / 180;
            const x = Math.cos(rad) * radiusPx;
            const y = Math.sin(rad) * radiusPx;
            return (
              <div
                key={item.name}
                style={{
                  left: `calc(50% + ${x.toFixed(1)}px)`,
                  top: `calc(50% + ${y.toFixed(1)}px)`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <div className="chef-orbit-item drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]">
                  <IngredientThumb
                    name={item.name}
                    category={item.category}
                    size="sm"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Center Sizzling Skillet + Rising Steam */}
        <div className="pointer-events-none absolute flex flex-col items-center">
          {/* Rising steam wisps */}
          <svg
            viewBox="0 0 48 24"
            className="-mb-1.5 h-6 w-12 text-emerald-300/80"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            <path
              className="chef-steam-1"
              d="M14 20 C11 14, 17 10, 14 4"
            />
            <path
              className="chef-steam-2"
              d="M24 21 C21 15, 27 9, 24 3"
            />
            <path
              className="chef-steam-3"
              d="M34 20 C31 14, 37 10, 34 4"
            />
          </svg>

          {/* Tossing 3D-shaded skillet */}
          <svg
            viewBox="0 0 72 44"
            className="chef-pan-toss h-11 w-[72px] drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]"
            fill="none"
          >
            {/* Pan handle */}
            <path
              d="M48 21 L67 13"
              stroke="#64748b"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M49 20.5 L66 13.5"
              stroke="#94a3b8"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* Pan outer bowl */}
            <path
              d="M8 18 C8 30, 18 36, 30 36 C42 36, 52 30, 52 18 Z"
              fill="#1e293b"
              stroke="#475569"
              strokeWidth="2"
            />
            {/* Pan rim */}
            <ellipse
              cx="30"
              cy="18"
              rx="22"
              ry="7"
              fill="#0f172a"
              stroke="#94a3b8"
              strokeWidth="2"
            />
            {/* Sizzling food glow inside pan */}
            <ellipse cx="30" cy="18.5" rx="15" ry="4" fill="#10b981" opacity="0.28" />
            <circle cx="23" cy="18" r="2.4" fill="#f59e0b" />
            <circle cx="31" cy="19.5" r="2.6" fill="#ef4444" />
            <circle cx="37" cy="17.5" r="2.2" fill="#22c55e" />
          </svg>
        </div>
      </div>

      <div className="mt-2 space-y-1">
        <p className="text-sm font-bold text-slate-100">
          {isGeneratingRecipe
            ? "Cooking up your recipe & photo…"
            : "Chef is thinking…"}
        </p>
        <p className="text-xs font-medium text-emerald-300/90 transition-opacity">
          {quips[quipIndex]}
        </p>
      </div>
    </div>
  );
}

async function compressImageDataUrl(dataUrl: string, maxSize = 512): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

interface AiRecipeModalProps {
  isOpen: boolean;
  onClose: () => void;
  dietaryExclusions: string[];
  existingTitles: string[];
  plannedRecipes: Recipe[];
  onAddRecipe: (recipe: Recipe) => void;
  onReplaceRecipe: (targetRecipeId: string, recipe: Recipe) => void;
}

function formatQuantity(quantity: number): string {
  if (Number.isInteger(quantity)) return String(quantity);
  return Number(quantity.toFixed(2)).toString();
}

export function AiRecipeModal({
  isOpen,
  onClose,
  dietaryExclusions,
  existingTitles,
  plannedRecipes,
  onAddRecipe,
  onReplaceRecipe,
}: AiRecipeModalProps) {
  const [answers, setAnswers] = useState<AiRecipeAnswer[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null);
  const [quickChips, setQuickChips] = useState<string[]>([]);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showReplacePicker, setShowReplacePicker] = useState(false);

  const requestSeqRef = useRef(0);
  const exclusionsRef = useRef(dietaryExclusions);
  const existingTitlesRef = useRef(existingTitles);
  exclusionsRef.current = dietaryExclusions;
  existingTitlesRef.current = existingTitles;

  const fetchNextStep = useCallback(async (nextAnswers: AiRecipeAnswer[]) => {
    const seq = ++requestSeqRef.current;
    setIsLoading(true);
    setLoadingStep(nextAnswers.length);
    setError(null);

    try {
      const result = await requestAiRecipe({
        answers: nextAnswers,
        dietaryExclusions: exclusionsRef.current,
        existingTitles: existingTitlesRef.current,
      });

      if (seq !== requestSeqRef.current) return;

      if (result.status === "question") {
        setCurrentQuestion(result.question);
        setQuickChips(result.quickChips);
        setRecipe(null);
      } else {
        const nextRecipe = result.recipe.imageUrl
          ? {
              ...result.recipe,
              imageUrl: await compressImageDataUrl(result.recipe.imageUrl, 512),
            }
          : result.recipe;
        if (seq !== requestSeqRef.current) return;
        setRecipe(nextRecipe);
        setCurrentQuestion(null);
        setQuickChips([]);
        setShowReplacePicker(false);
      }
    } catch (err: unknown) {
      if (seq !== requestSeqRef.current) return;
      const message =
        err instanceof Error && err.message.trim().length > 0
          ? err.message
          : "Could not reach the AI chef. Please try again.";
      setError(message);
    } finally {
      if (seq === requestSeqRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const resetAndStart = useCallback(() => {
    setAnswers([]);
    setCurrentQuestion(null);
    setQuickChips([]);
    setRecipe(null);
    setInputValue("");
    setError(null);
    setShowReplacePicker(false);
    void fetchNextStep([]);
  }, [fetchNextStep]);

  useEffect(() => {
    if (!isOpen) {
      requestSeqRef.current += 1;
      return;
    }
    resetAndStart();
  }, [isOpen, resetAndStart]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const questionNumber = Math.min(answers.length + 1, 3);
  const isGeneratingRecipe = isLoading && loadingStep >= 3;

  const handleSubmitAnswer = (rawAnswer: string) => {
    const trimmed = rawAnswer.trim();
    if (!trimmed || !currentQuestion || isLoading) return;
    const nextAnswers: AiRecipeAnswer[] = [
      ...answers,
      { question: currentQuestion, answer: trimmed },
    ];
    setAnswers(nextAnswers);
    setInputValue("");
    void fetchNextStep(nextAnswers);
  };

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleSubmitAnswer(inputValue);
  };

  const handleRetry = () => {
    void fetchNextStep(answers);
  };

  const handleAdd = () => {
    if (!recipe) return;
    onAddRecipe(recipe);
    onClose();
  };

  const handleReplace = (targetRecipeId: string) => {
    if (!recipe) return;
    onReplaceRecipe(targetRecipeId, recipe);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-recipe-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="card-surface flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 text-slate-100">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/70 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/15 text-sm text-emerald-300">
              ✨
            </span>
            <div>
              <h2
                id="ai-recipe-modal-title"
                className="text-base font-bold tracking-tight text-slate-100"
              >
                AI Suggested Recipe
              </h2>
              {!recipe ? (
                <p className="text-[11px] font-medium text-emerald-300 tabular-nums">
                  {isGeneratingRecipe
                    ? "Finishing up · 3 of 3"
                    : `Question ${questionNumber} of 3`}
                </p>
              ) : (
                <p className="text-[11px] font-medium text-emerald-300">
                  Custom 1-serving lunch ready
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI recipe modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 transition hover:border-slate-700 hover:text-slate-100"
          >
            ✕
          </button>
        </div>

        {/* 3-Step Progress Bar (Questioning Mode) */}
        {!recipe ? (
          <div
            className="grid grid-cols-3 gap-1.5 border-b border-slate-800/80 bg-slate-950/40 px-4 py-2.5"
            aria-label={`Step ${questionNumber} of 3`}
          >
            {[1, 2, 3].map((step) => {
              const isCompleted =
                step < questionNumber || (isGeneratingRecipe && step <= 3);
              const isCurrent = !isGeneratingRecipe && step === questionNumber;
              return (
                <div
                  key={step}
                  className={
                    isCompleted
                      ? "h-1.5 rounded-full bg-emerald-400 transition-all"
                      : isCurrent
                        ? "h-1.5 rounded-full bg-emerald-500/70 transition-all"
                        : "h-1.5 rounded-full bg-slate-800 transition-all"
                  }
                />
              );
            })}
          </div>
        ) : null}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {error ? (
            <div className="space-y-4 rounded-xl border border-rose-500/40 bg-rose-950/60 p-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-rose-200">
                  Couldn&apos;t generate a suggestion
                </p>
                <p className="text-xs leading-relaxed text-rose-200/90">
                  {error}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-400"
                >
                  Try Again
                </button>
                {answers.length > 0 ? (
                  <button
                    type="button"
                    onClick={resetAndStart}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-600"
                  >
                    Start Over
                  </button>
                ) : null}
              </div>
            </div>
          ) : isLoading ? (
            <ChefThinkingStage isGeneratingRecipe={isGeneratingRecipe} />
          ) : recipe ? (
            <div className="space-y-4">
              {/* Recipe Preview Card */}
              <div className="overflow-hidden rounded-2xl border border-emerald-500/35 bg-slate-950/75">
                {/* Generated Dish Photograph */}
                <div className="relative">
                  <RecipeImage
                    recipe={recipe}
                    className="h-44 w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent" />
                  <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-slate-950/80 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 backdrop-blur-sm">
                      ✨ AI Recipe
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full border border-slate-700/80 bg-slate-950/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-100 tabular-nums backdrop-blur-sm">
                        {recipe.activeMinutes}m
                      </span>
                      <span className="rounded-full border border-slate-700/80 bg-slate-950/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-200 tabular-nums backdrop-blur-sm">
                        {recipe.steps.length}{" "}
                        {recipe.steps.length === 1 ? "step" : "steps"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4">
                  <h3 className="font-display text-xl font-bold leading-snug text-slate-100">
                    {recipe.title}
                  </h3>

                  <div className="mt-2.5">
                    <MacroPills macros={recipe.macros} />
                  </div>

                  {/* Visual Ingredients List */}
                  <div className="mt-4 border-t border-slate-800 pt-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                        Ingredients
                      </h4>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {recipe.ingredients.length} items · 1 serving
                      </span>
                    </div>
                    <ul className="mt-2.5 grid grid-cols-1 gap-1.5">
                      {recipe.ingredients.slice(0, 8).map((ing, idx) => (
                        <li
                          key={`${ing.name}-${idx}`}
                          className="flex items-center gap-2.5 rounded-xl border border-slate-800/80 bg-slate-900/70 px-2.5 py-1.5 text-xs"
                        >
                          <IngredientThumb
                            name={ing.name}
                            category={ing.category}
                            size="sm"
                          />
                          <span className="min-w-0 flex-1 truncate font-medium capitalize text-slate-200">
                            {ing.name}
                          </span>
                          <span className="shrink-0 font-semibold text-emerald-300 tabular-nums">
                            {formatQuantity(ing.quantity)} {ing.unit}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Primary Actions */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex items-center justify-center rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-400"
                >
                  Add to This Week
                </button>
                <button
                  type="button"
                  disabled={plannedRecipes.length === 0}
                  onClick={() => setShowReplacePicker((prev) => !prev)}
                  className="flex items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {showReplacePicker ? "Hide Meal Picker" : "Replace a Meal"}
                </button>
              </div>

              {/* Inline Replace Meal Picker */}
              {showReplacePicker && plannedRecipes.length > 0 ? (
                <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                  <p className="text-xs font-semibold text-slate-300">
                    Tap a dish to replace it:
                  </p>
                  <div className="space-y-1.5">
                    {plannedRecipes.map((target) => (
                      <button
                        key={target.id}
                        type="button"
                        onClick={() => handleReplace(target.id)}
                        className="flex w-full items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900 p-2 text-left transition hover:border-emerald-500/50 hover:bg-slate-900/90"
                      >
                        <RecipeImage
                          recipe={target}
                          className="h-11 w-11 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-slate-100">
                            {target.title}
                          </p>
                          <p className="text-[11px] text-slate-400 tabular-nums">
                            {target.activeMinutes}m · P{" "}
                            {Math.round(target.macros.proteinGrams)}g
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-emerald-300">
                          Replace →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Subtle Start Over Link */}
              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={resetAndStart}
                  className="text-xs font-medium text-slate-400 underline-offset-4 transition hover:text-emerald-300 hover:underline"
                >
                  Start Over
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Compact history of prior answers */}
              {answers.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {answers.map((item, idx) => (
                    <span
                      key={`${idx}-${item.answer}`}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-950/80 px-2.5 py-0.5 text-[11px] text-slate-300"
                    >
                      <span className="font-semibold text-emerald-300">
                        Q{idx + 1}:
                      </span>
                      <span className="max-w-[180px] truncate">
                        {item.answer}
                      </span>
                    </span>
                  ))}
                </div>
              ) : null}

              {/* Current Question */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-base font-semibold leading-snug text-slate-100">
                  {currentQuestion}
                </p>

                {/* Quick Chips */}
                {quickChips.length > 0 ? (
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {quickChips.slice(0, 4).map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleSubmitAnswer(chip)}
                        className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-500/20 active:scale-[0.98]"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* Compact Free-Text Input */}
              <form onSubmit={handleFormSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(event) => setInputValue(event.target.value)}
                  placeholder="Or type your own answer..."
                  aria-label="Custom answer"
                  className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={inputValue.trim().length === 0}
                  className="shrink-0 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Send
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
