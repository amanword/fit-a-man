<img src="assets/icon.svg" width="64" height="64" alt="">

# Fit-A-Man

Your daily fitness companion built with React, TypeScript, Vite, and Tailwind CSS.

## Features

- **Daily Overview** — Calorie ring, protein/carb/fat macro progress, water intake widget, daily meal picks, and today's gym focus.
- **Calories & Water Tracker** — Log meals by category (breakfast, lunch, dinner, snack), use quick-add common gym foods, and track hydration in ml/liters.
- **Meal Suggestions & Prep Recipes** — Filter recipes by goal (**Weight Loss**, **Maintenance**, **Weight Gain**), meal type, search query, or meal-prep friendliness. Each recipe includes full ingredients, prep steps, macros, and a one-click **Log Meal** button.
- **Gym Workouts** — Guided workout splits (Push/Pull/Legs, Lean Cut Full Body, Gym Starter Machines) with daily checklists, form cues, common mistakes, and a built-in rest timer.
- **Gym Machine Image Identifier** — Take a photo or upload an image of a gym machine to identify its name, target muscles, setup steps, how-to form instructions, breathing cue, and safety tips. Works instantly in **Demo Mode**, or connect your own **Gemini** or **OpenAI** Vision API key in **Profile Settings** for live AI photo recognition.
- **Personalized Targets** — Automatic BMR/TDEE calorie, macro, and water calculator (Mifflin-St Jeor) with optional overrides. All data is persisted locally in `localStorage`.

## Run Locally

```bash
npm install
npm run dev
```

## Typecheck & Build

```bash
npm run typecheck
npm run build
```
