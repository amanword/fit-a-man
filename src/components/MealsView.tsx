import React, { useEffect, useMemo, useState } from 'react';
import {
  ChefHat,
  Clock,
  Flame,
  Plus,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { DietPreference, GoalType, MealCategory, Recipe } from '../types';
import { DIET_META, GOAL_META } from '../utils/storage';

interface MealsViewProps {
  recipes: Recipe[];
  activeGoal: GoalType;
  activeDiet: DietPreference;
  selectedRecipe: Recipe | null;
  onSelectRecipe: (recipe: Recipe | null) => void;
  onLogRecipe: (recipe: Recipe) => void;
}

export const MealsView: React.FC<MealsViewProps> = ({
  recipes,
  activeGoal,
  activeDiet,
  selectedRecipe,
  onSelectRecipe,
  onLogRecipe,
}) => {
  const [goalFilter, setGoalFilter] = useState<GoalType | 'all'>(activeGoal);
  const [dietFilter, setDietFilter] = useState<DietPreference>(activeDiet);
  const [categoryFilter, setCategoryFilter] = useState<MealCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [prepOnly, setPrepOnly] = useState(false);

  useEffect(() => {
    setGoalFilter(activeGoal);
  }, [activeGoal]);

  useEffect(() => {
    setDietFilter(activeDiet);
  }, [activeDiet]);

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

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
            Meal Suggestions & Prep Recipes
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Switch between Weight Loss, Maintenance, and Weight Gain meals with step-by-step prep guides.
          </p>
        </div>
        <button
          onClick={() => {
            setGoalFilter(activeGoal);
            setDietFilter(activeDiet);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold cursor-pointer self-start sm:self-auto"
        >
          <Sparkles className="w-3.5 h-3.5" /> Match My Plan ({GOAL_META[activeGoal].short} • {DIET_META[activeDiet].short})
        </button>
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
              placeholder="Search recipes, ingredients, or tags (e.g. chicken, oats, high protein)..."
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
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
                    View Recipe
                  </button>
                  <button
                    onClick={() => onLogRecipe(recipe)}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-stone-900 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Log Meal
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
                  {selectedRecipe.category} • {selectedRecipe.difficulty} • {selectedRecipe.servings} serving(s)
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
                  <div className="font-display font-bold text-lg text-stone-900">{selectedRecipe.calories}</div>
                  <div className="text-[11px] text-stone-500">kcal / srv</div>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50">
                  <div className="font-display font-bold text-lg text-emerald-700">{selectedRecipe.protein}g</div>
                  <div className="text-[11px] text-emerald-700/80">Protein</div>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50">
                  <div className="font-display font-bold text-lg text-amber-700">{selectedRecipe.carbs}g</div>
                  <div className="text-[11px] text-amber-700/80">Carbs</div>
                </div>
                <div className="p-3 rounded-2xl bg-sky-50">
                  <div className="font-display font-bold text-lg text-sky-700">{selectedRecipe.fat}g</div>
                  <div className="text-[11px] text-sky-700/80">Fat</div>
                </div>
              </div>

              {/* Ingredients */}
              <div>
                <h3 className="font-display font-bold text-base text-stone-900 mb-3">
                  Ingredients
                </h3>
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

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => onSelectRecipe(null)}
                  className="px-4 py-2.5 rounded-xl border border-stone-200 text-sm font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    onLogRecipe(selectedRecipe);
                    onSelectRecipe(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Log 1 Serving Today
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
