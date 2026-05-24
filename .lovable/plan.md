# Multi-language support (Czech, English, Japanese)

## 1. Infrastructure

**`src/i18n/translations.ts`**
- Flat key structure (`'nav.today'`, `'settings.language.title'`, etc.) for simple typed lookup.
- Exported `type TranslationKey = keyof typeof translations.cs`.
- `Translations: Record<'cs' | 'en' | 'ja', Record<TranslationKey, string>>`.
- Helper `interpolate(str, vars)` that replaces `{count}`, `{name}` tokens.

**`src/i18n/LanguageContext.tsx`**
- `LanguageProvider` reads `localStorage['app-language']`; if missing, detects from `navigator.language` (`cs*` → cs, `ja*` → ja, else en).
- Exposes `{ language, setLanguage, t, locale }` via `useLanguage()`.
- `t(key, vars?)` returns translation or the key itself if missing (no crash, dev-only `console.warn`).
- `locale` returns `'cs-CZ' | 'en-US' | 'ja-JP'` for Intl APIs.
- Sets `<html lang>` attribute on change.

**`src/App.tsx`** — wrap `<BrowserRouter>` in `<LanguageProvider>`.

## 2. Locale-aware formatting

**`src/lib/dates.ts`**
- Refactor `formatFullDate`, month names, weekday names to accept a locale and use `Intl.DateTimeFormat`.
- Keep existing date-key helpers (`getTodayDateString` etc.) unchanged — they're not user-facing.
- Replace hardcoded `MONTH_NAMES_CS` in `MonthlyDirection.tsx`, `Settings.tsx`, `Week.tsx` with `Intl`-based helper.

## 3. Settings UI

Add **"Jazyk / Language / 言語"** card at the top of `Settings.tsx`:
- Segmented control with three options shown in native names: `Čeština`, `English`, `日本語`.
- `onClick` calls `setLanguage()`; instant re-render via context.

## 4. Translation coverage

Audit and replace hardcoded strings in (non-exhaustive):
- `Layout.tsx`, `NavLink.tsx` — nav labels (Dnes/Today/今日, Týden/Week/週, etc.)
- `Today.tsx`, `Week.tsx`, `STOA.tsx`, `Body.tsx`, `Subscriptions.tsx`, `Settings.tsx`, `About.tsx`, `Auth.tsx`, `ResetPassword.tsx`, `NotFound.tsx`
- All section/card components: `DailyGoalsSection`, `HabitsSection`, `WeeklyGoalsSection`, `PrimaryFocusSection`, `WeeklyRolloverPanel`, `WeeklyReflection`, `WeeklySummary`, `WeekHistory`, `WeeklyAdjustments`, `HabitHeatmap`, `MilestonesSection`, `SubscriptionCard`, `SubscriptionForm`, `MonthlyDirection`, `AnnualCompass`, `DirectionBar`, `DailySTOAQuote`, `DailyIntention`, `FocusMode`, `ChangeFocusDialog`, `ForgotPasswordModal`, `HabitDetailCalendar`, `EmptyState`, `AddItemForm`, `EditableItem`
- All `toast.success/error` strings in hooks (`useHabits`, `useDailyGoals`, `useWeeklyGoals`, `useMilestones`, `useSTOA`, `useSubscriptions`, `usePrimaryFocus`, `useFocusSession`, `useMonthlyFocus`, `useAnnualCompass`, `useDailyIntention`, `useWeeklyRollover`, `useWeeklyReview`, `useBody`, `useAuth`).
  - Approach: hooks can't use React context cleanly. Use a small **`src/i18n/toast.ts`** helper that holds a module-level reference to the current `t` set by the provider on mount, so hooks can do `tt('habits.created')`.

## 5. STOA / stoic content

The daily stoic quotes on Auth & STOA pages: keep originals (Marcus Aurelius etc. are tradition-neutral), but provide a translated copy for each language so attribution labels and any UI chrome around them respect the locale. Quote text itself: keep one canonical translation per language.

## 6. Translation tone

- **cs**: existing copy is the source of truth; keep diacritics and stoic-minimal voice.
- **en**: clean, calm, deep-work voice ("Today", "This week", "Focus", "Reflect").
- **ja**: polite-neutral (です/ます) where natural, terse where it improves rhythm ("今日", "今週", "集中", "振り返り"). Use 漢字 + ひらがな balanced; avoid katakana-ese.

## 7. Quality gates

- Build passes (no unused imports, all keys typed).
- No console warnings about missing keys when switching all three languages on every route.
- Visual check: nav, Today, Settings, Auth on mobile viewport (861px) in each language — no clipped labels.

## Out of scope
- Date-fns locale swap (we're using native `Intl`).
- Translating database content (habit names, user-entered goals, STOA entries) — those stay as the user wrote them.
- RTL support.

## Risks / size
This touches ~50 files. Translation tables will be ~600–800 keys. I'll batch file edits aggressively in parallel.
