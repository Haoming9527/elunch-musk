import type { AiRecipeAnswer, Recipe } from "@elunch/shared";
import { useCallback, useEffect, useRef, useState } from "react";
import { MacroPills, RecipeImage } from "../../components/Macros";
import { requestAiRecipe } from "../../lib/api";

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
        setRecipe(result.recipe);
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
            <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
              <div
                className="h-9 w-9 animate-spin rounded-full border-2 border-slate-700 border-t-emerald-400"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-100">
                  {isGeneratingRecipe
                    ? "Creating your recipe..."
                    : "Chef is thinking..."}
                </p>
                <p className="text-xs text-slate-400">
                  {isGeneratingRecipe
                    ? "Balancing macros, pantry items, and prep under 25m."
                    : "Tailoring the next quick question for your lunch."}
                </p>
              </div>
            </div>
          ) : recipe ? (
            <div className="space-y-4">
              {/* Recipe Preview Card */}
              <div className="rounded-2xl border border-emerald-500/35 bg-slate-950/75 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    ✨ AI Recipe
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold text-slate-200 tabular-nums">
                      {recipe.activeMinutes}m
                    </span>
                    <span className="rounded-full border border-slate-800 bg-slate-900 px-2.5 py-0.5 text-[11px] font-medium text-slate-400 tabular-nums">
                      {recipe.steps.length}{" "}
                      {recipe.steps.length === 1 ? "step" : "steps"}
                    </span>
                  </div>
                </div>

                <h3 className="font-display mt-2.5 text-xl font-bold leading-snug text-slate-100">
                  {recipe.title}
                </h3>

                <div className="mt-2.5">
                  <MacroPills macros={recipe.macros} />
                </div>

                {/* Ingredients */}
                <div className="mt-4 border-t border-slate-800 pt-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                      Ingredients
                    </h4>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {recipe.ingredients.length} items · 1 serving
                    </span>
                  </div>
                  <ul className="mt-2 grid grid-cols-1 gap-1.5">
                    {recipe.ingredients.slice(0, 8).map((ing, idx) => (
                      <li
                        key={`${ing.name}-${idx}`}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-900/70 px-2.5 py-1.5 text-xs"
                      >
                        <span className="truncate font-medium capitalize text-slate-200">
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
