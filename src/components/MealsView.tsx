import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChefHat,
  Circle,
  Clock,
  Copy,
  Flame,
  Plus,
  Search,
  ShoppingCart,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  DietPreference,
  GoalType,
  GroceryItem,
  MealCategory,
  Recipe,
} from '../types';
import { DIET_META, GOAL_META } from '../utils/storage';

interface MealsViewProps {
  recipes: Recipe[];
  activeGoal: GoalType;
  activeDiet: DietPreference;
  selectedRecipe: Recipe | null;
  onSelectRecipe: (recipe: Recipe | null) => void;
  onLogRecipe: (recipe: Recipe, servings?: number) => void;
  groceryList: GroceryItem[];
  onAddRecipeToGrocery: (recipe: Recipe) => void;
  onAddCustomGroceryItem: (item: string, amount: string) => void;
  onToggleGroceryItem: (id: string) => void;
  onDeleteGroceryItem: (id: string) => void;
  onClearCheckedGrocery: () => void;
  onClearAllGrocery: () => void;
}

export const MealsView: React.FC<MealsViewProps> = ({
  recipes,
  activeGoal,
  activeDiet,
  selectedRecipe,
  onSelectRecipe,
  onLogRecipe,
  groceryList,
  onAddRecipeToGrocery,
  onAddCustomGroceryItem,
  onToggleGroceryItem,
  onDeleteGroceryItem,
  onClearCheckedGrocery,
  onClearAllGrocery,
}) => {
  const [goalFilter, setGoalFilter] = useState<GoalType | 'all'>(activeGoal);
  const [dietFilter, setDietFilter] = useState<DietPreference>(activeDiet);
  const [categoryFilter, setCategoryFilter] = useState<MealCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [prepOnly, setPrepOnly] = useState(false);

  const [showGroceryModal, setShowGroceryModal] = useState(false);
  const [customItem, setCustomItem] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [modalServings, setModalServings] = useState<number>(1);

  useEffect(() => {
    setGoalFilter(activeGoal);
  }, [activeGoal]);

  useEffect(() => {
    setDietFilter(activeDiet);
  }, [activeDiet]);

  useEffect(() => {
    setModalServings(1);
  }, [selectedRecipe?.id]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes.filter((r) => {
      if (goalFilter !== 'all' && !r.goalFit.includes(goalFilter)) return false;
      if (dietFilter === 'veg' && r.diet !== 'veg') return false;
      if (dietFilter === 'non-veg' && r.diet !== 'non-veg') return false;
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (prepOnly && !r.mealPrepFriendly) return false;
      if (
        q &&
        !r.name.toLowerCase().includes(q) &&
        !r.tags.some((t) => t.toLowerCase().includes(q)) &&
        !r.ingredients.some((i) => i.item.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [recipes, goalFilter, dietFilter, categoryFilter, search, prepOnly]);

  const uncheckedCount = groceryList.filter((g) => !g.checked).length;

  const handleCopyGrocery = async () => {
    const text = groceryList
      .map((g) => `${g.checked ? '[x]' : '[ ]'} ${g.item} — ${g.amount}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customItem.trim()) return;
    onAddCustomGroceryItem(customItem.trim(), customAmount.trim() || '1 pack');
    setCustomItem('');
    setCustomAmount('');
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
            Meal Suggestions &amp; Prep Recipes
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Switch between Weight Loss, Maintenance, and Weight Gain meals—and add ingredients straight to your weekly grocery list.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => {
              setGoalFilter(activeGoal);
              setDietFilter(activeDiet);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> Match My Plan ({GOAL_META[activeGoal].short} • {DIET_META[activeDiet].short})
          </button>
          <button
            onClick={() => setShowGroceryModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-stone-900 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Grocery List</span>
            {uncheckedCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-400 text-stone-950 text-[10px] font-bold">
                {uncheckedCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-3xl border border-stone-200/80 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search recipes, ingredients, or tags (e.g. paneer, chicken, oats)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>
          <button
            onClick={() => setPrepOnly((v) => !v)}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
              prepOnly
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
            }`}
          >
            <ChefHat className="w-4 h-4" /> Meal Prep Friendly
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mr-1">
            Goal:
          </span>
          {(['all', 'loss', 'maintain', 'gain'] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGoalFilter(g)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                goalFilter === g
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {g === 'all' ? 'All Goals' : GOAL_META[g].label}
            </button>
          ))}

          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 ml-2 mr-1">
            Diet:
          </span>
          {(['both', 'veg', 'non-veg'] as DietPreference[]).map((d) => (
            <button
              key={d}
              onClick={() => setDietFilter(d)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                dietFilter === d
                  ? d === 'veg'
                    ? 'bg-emerald-600 text-white'
                    : d === 'non-veg'
                    ? 'bg-rose-600 text-white'
                    : 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {d !== 'both' && (
                <span
                  className={`w-2 h-2 rounded-full ${
                    dietFilter === d
                      ? 'bg-white'
                      : d === 'veg'
                      ? 'bg-emerald-600'
                      : 'bg-rose-600'
                  }`}
                />
              )}
              {d === 'both' ? 'All Diets' : d === 'veg' ? 'Veg' : 'Non-Veg'}
            </button>
          ))}

          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 ml-2 mr-1">
            Meal:
          </span>
          {(['all', 'breakfast', 'lunch', 'dinner', 'snack'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-all cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-emerald-600 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200/80 p-12 text-center">
          <ChefHat className="w-10 h-10 text-stone-300 mx-auto mb-3" />
          <div className="font-display font-bold text-lg text-stone-900">
            No matching recipes
          </div>
          <p className="text-sm text-stone-500 mt-1">
            Try clearing a filter or searching a different ingredient.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5">
          {filtered.map((recipe) => (
            <article
              key={recipe.id}
              className="bg-white rounded-3xl border border-stone-200/80 overflow-hidden flex flex-col hover:shadow-md hover:border-stone-300 transition-all"
            >
              <div className={`h-24 bg-gradient-to-br ${recipe.accent} p-4 flex flex-col justify-between text-white`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-[11px] font-semibold capitalize">
                      {recipe.category}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        recipe.diet === 'veg'
                          ? 'bg-emerald-950/60 text-emerald-200'
                          : 'bg-rose-950/60 text-rose-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          recipe.diet === 'veg' ? 'bg-emerald-400' : 'bg-rose-400'
                        }`}
                      />
                      {recipe.diet === 'veg' ? 'VEG' : 'NON-VEG'}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold">
                    <Flame className="w-3.5 h-3.5" /> {recipe.calories} kcal
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {recipe.goalFit.map((g) => (
                    <span
                      key={g}
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-black/20"
                    >
                      {GOAL_META[g].label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <h2
                  onClick={() => onSelectRecipe(recipe)}
                  className="font-display font-bold text-lg text-stone-900 hover:text-emerald-700 cursor-pointer leading-snug"
                >
                  {recipe.name}
                </h2>
                <p className="text-xs text-stone-500 mt-1.5 flex-1 line-clamp-2">
                  {recipe.description}
                </p>

                <div className="flex items-center gap-4 text-xs text-stone-500 mt-4">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {recipe.prepMinutes + recipe.cookMinutes}m
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {recipe.servings} srv
                  </span>
                  <span className="font-medium text-stone-700">{recipe.difficulty}</span>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-4 p-2.5 rounded-xl bg-stone-50 text-center">
                  <div>
                    <div className="text-xs font-bold text-emerald-700">{recipe.protein}g</div>
                    <div className="text-[10px] text-stone-500">Protein</div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-amber-600">{recipe.carbs}g</div>
                    <div className="text-[10px] text-stone-500">Carbs</div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-sky-600">{recipe.fat}g</div>
                    <div className="text-[10px] text-stone-500">Fat</div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    onClick={() => onSelectRecipe(recipe)}
                    className="flex-1 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-800 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Recipe
                  </button>
                  <button
                    onClick={() => onAddRecipeToGrocery(recipe)}
                    title="Add ingredients to Weekly Grocery List"
                    className="p-2 rounded-xl border border-stone-200 hover:border-emerald-300 hover:bg-emerald-50 text-stone-600 hover:text-emerald-700 transition-colors cursor-pointer"
                    aria-label="Add to grocery list"
                  >
                    <ShoppingCart className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onLogRecipe(recipe, 1)}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-stone-900 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Log
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Recipe Detail Modal */}
      {selectedRecipe && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => onSelectRecipe(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`p-6 bg-gradient-to-br ${selectedRecipe.accent} text-white flex items-start justify-between gap-4`}>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-white/80 mb-1">
                  {selectedRecipe.diet === 'veg' ? 'VEG' : 'NON-VEG'} • {selectedRecipe.category} • {selectedRecipe.difficulty} • {selectedRecipe.servings} serving(s)
                </div>
                <h2 className="font-display font-bold text-2xl">{selectedRecipe.name}</h2>
                <p className="text-sm text-white/90 mt-1">{selectedRecipe.description}</p>
              </div>
              <button
                onClick={() => onSelectRecipe(null)}
                className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white cursor-pointer shrink-0"
                aria-label="Close recipe"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Macro Summary */}
              <div className="grid grid-cols-4 gap-3 text-center">
                <div className="p-3 rounded-2xl bg-stone-50">
                  <div className="font-display font-bold text-lg text-stone-900">
                    {Math.round(selectedRecipe.calories * modalServings)}
                  </div>
                  <div className="text-[11px] text-stone-500">kcal ({modalServings}×)</div>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50">
                  <div className="font-display font-bold text-lg text-emerald-700">
                    {Math.round(selectedRecipe.protein * modalServings)}g
                  </div>
                  <div className="text-[11px] text-emerald-700/80">Protein</div>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50">
                  <div className="font-display font-bold text-lg text-amber-700">
                    {Math.round(selectedRecipe.carbs * modalServings)}g
                  </div>
                  <div className="text-[11px] text-amber-700/80">Carbs</div>
                </div>
                <div className="p-3 rounded-2xl bg-sky-50">
                  <div className="font-display font-bold text-lg text-sky-700">
                    {Math.round(selectedRecipe.fat * modalServings)}g
                  </div>
                  <div className="text-[11px] text-sky-700/80">Fat</div>
                </div>
              </div>

              {/* Ingredients */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display font-bold text-base text-stone-900">
                    Ingredients
                  </h3>
                  <button
                    onClick={() => onAddRecipeToGrocery(selectedRecipe)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 hover:text-white border border-emerald-200 text-emerald-800 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" /> Add to Grocery List
                  </button>
                </div>
                <ul className="divide-y divide-stone-100 rounded-2xl border border-stone-200/80 overflow-hidden">
                  {selectedRecipe.ingredients.map((ing) => (
                    <li
                      key={ing.item}
                      className="px-4 py-2.5 flex items-center justify-between gap-4 text-sm bg-white"
                    >
                      <span className="text-stone-800">{ing.item}</span>
                      <span className="font-semibold text-stone-600 shrink-0">{ing.amount}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Steps */}
              <div>
                <h3 className="font-display font-bold text-base text-stone-900 mb-3">
                  Preparation Steps
                </h3>
                <ol className="space-y-2.5">
                  {selectedRecipe.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-stone-700">
                      <span className="w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Prep Tip */}
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
                <span className="font-semibold">Meal Prep Tip: </span>
                {selectedRecipe.prepTip}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100">
                <div className="inline-flex items-center gap-1 bg-stone-100 p-1 rounded-xl">
                  <span className="text-[11px] font-semibold text-stone-500 px-2">Servings:</span>
                  {[0.5, 1, 1.5, 2].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setModalServings(s)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                        modalServings === s
                          ? 'bg-stone-900 text-white'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {s}×
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onSelectRecipe(null)}
                    className="px-4 py-2.5 rounded-xl border border-stone-200 text-sm font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      onLogRecipe(selectedRecipe, modalServings);
                      onSelectRecipe(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Log {modalServings}× Today
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Weekly Grocery List Modal */}
      {showGroceryModal && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowGroceryModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 bg-stone-900 text-white flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-bold text-xl flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-emerald-400" />
                  Weekly Grocery List
                </h2>
                <p className="text-xs text-stone-400 mt-0.5">
                  {uncheckedCount} remaining • {groceryList.length} total items
                </p>
              </div>
              <button
                onClick={() => setShowGroceryModal(false)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                aria-label="Close grocery list"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Add custom grocery item */}
            <form
              onSubmit={handleAddCustom}
              className="p-4 border-b border-stone-100 flex gap-2 bg-stone-50"
            >
              <input
                type="text"
                value={customItem}
                onChange={(e) => setCustomItem(e.target.value)}
                placeholder="Add item (e.g. Greek yogurt)"
                className="flex-1 px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <input
                type="text"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder="Qty (500g)"
                className="w-24 px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {groceryList.length === 0 ? (
                <div className="py-12 text-center">
                  <ShoppingCart className="w-10 h-10 text-stone-300 mx-auto mb-3" />
                  <div className="font-display font-bold text-base text-stone-900">
                    Your grocery list is empty
                  </div>
                  <p className="text-xs text-stone-500 mt-1 max-w-xs mx-auto">
                    Tap the shopping cart button on any recipe to add all its ingredients automatically.
                  </p>
                </div>
              ) : (
                groceryList.map((g) => (
                  <div
                    key={g.id}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border transition-colors ${
                      g.checked
                        ? 'bg-stone-50 border-stone-100 opacity-60'
                        : 'bg-white border-stone-200/80'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleGroceryItem(g.id)}
                      className="flex items-center gap-3 min-w-0 text-left flex-1 cursor-pointer"
                    >
                      {g.checked ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-stone-300 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-medium truncate ${
                            g.checked ? 'line-through text-stone-400' : 'text-stone-900'
                          }`}
                        >
                          {g.item}
                        </div>
                        <div className="text-[11px] text-stone-400 truncate">
                          {g.amount} • {g.recipeName}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteGroceryItem(g.id)}
                      className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 cursor-pointer shrink-0"
                      aria-label="Remove grocery item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer Actions */}
            {groceryList.length > 0 && (
              <div className="p-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2 bg-stone-50">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClearCheckedGrocery}
                    className="px-3 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-xs font-semibold text-stone-700 cursor-pointer"
                  >
                    Clear Checked
                  </button>
                  <button
                    type="button"
                    onClick={onClearAllGrocery}
                    className="px-3 py-1.5 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-xs font-semibold text-rose-700 cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleCopyGrocery}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {copiedNotice ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy List
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
