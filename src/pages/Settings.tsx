import { useState, useEffect, useRef } from 'react';
import { Trash2, Edit2, Check, X, LogOut, Plus, Calendar, CreditCard, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import { useHabits } from '@/hooks/useHabits';
import { useDailyGoals } from '@/hooks/useDailyGoals';
import { useMonthlyFocus } from '@/hooks/useMonthlyFocus';
import { useAnnualCompass } from '@/hooks/useAnnualCompass';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { HabitDetailCalendar } from '@/components/HabitDetailCalendar';
import { PhaseTimesSettings } from '@/components/PhaseTimesSettings';
import { useLanguage } from '@/i18n/LanguageContext';
import { LANGUAGES, type Language } from '@/i18n/translations';
import { getMonthName } from '@/lib/dates';

export default function Settings() {
  const { t, language, setLanguage } = useLanguage();
  const { user, signOut } = useAuth();
  const { activeHabits, isLoading: habitsLoading, updateHabit, deleteHabit, createHabit, canAddHabit, maxHabits } = useHabits();
  const { activeGoals, isLoading: goalsLoading, updateGoal, deleteGoal } = useDailyGoals();
  const { focusText, isLoading: monthlyLoading, saveFocus, currentMonth } = useMonthlyFocus();
  const { compassText, isLoading: compassLoading, saveCompass } = useAnnualCompass();
  const [localMonthly, setLocalMonthly] = useState('');
  const [localCompass, setLocalCompass] = useState('');
  const monthlyDebounceRef = useRef<NodeJS.Timeout>();
  const compassDebounceRef = useRef<NodeJS.Timeout>();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [isAddingHabit, setIsAddingHabit] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [detailHabitId, setDetailHabitId] = useState<string | null>(null);
  useEffect(() => {
    if (!monthlyLoading) setLocalMonthly(focusText);
  }, [focusText, monthlyLoading]);

  useEffect(() => {
    if (!compassLoading) setLocalCompass(compassText);
  }, [compassText, compassLoading]);

  const startEditing = (id: string, currentName: string) => {
    setEditingId(id);
    setEditValue(currentName);
  };
  const cancelEditing = () => {
    setEditingId(null);
    setEditValue('');
  };
  const handleAddHabit = () => {
    const trimmed = newHabitName.trim();
    if (trimmed) {
      createHabit.mutate({ name: trimmed });
      setNewHabitName('');
      setIsAddingHabit(false);
    }
  };
  const cancelAddingHabit = () => {
    setNewHabitName('');
    setIsAddingHabit(false);
  };
  const saveHabitEdit = (id: string) => {
    if (editValue.trim()) {
      updateHabit.mutate({ id, name: editValue.trim() });
    }
    cancelEditing();
  };
  const saveGoalEdit = (id: string) => {
    if (editValue.trim()) {
      updateGoal.mutate({ id, name: editValue.trim() });
    }
    cancelEditing();
  };

  const isLoading = habitsLoading || goalsLoading;
  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t('settings.title')}</h1>
        <p className="text-muted-foreground">{t('settings.subtitle')}</p>
      </div>

      {/* Subscriptions */}
      <Link to="/subscriptions" className="block">
        <Card className="hover:bg-muted/40 transition-colors">
          <CardContent className="flex items-center gap-3 py-4 px-5">
            <CreditCard size={18} className="text-muted-foreground" />
            <span className="flex-1 font-medium text-foreground">{t('nav.subscriptions')}</span>
            <ChevronRight size={18} className="text-muted-foreground" />
          </CardContent>
        </Card>
      </Link>

      {/* Account Info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">{t('settings.account')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{user?.email}</p>
              <p className="text-sm text-muted-foreground">{t('settings.signedIn')}</p>
            </div>
            <Button variant="outline" onClick={signOut} className="gap-2">
              <LogOut size={16} />
              {t('nav.signOut')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Language picker */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">{t('settings.language.title')}</CardTitle>
          <CardDescription>{t('settings.language.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="inline-flex rounded-lg border border-border/50 p-1 bg-muted/30">
            {LANGUAGES.map(({ code, label }) => (
              <button
                key={code}
                onClick={() => setLanguage(code as Language)}
                className={cn(
                  'px-4 py-1.5 text-sm rounded-md transition-colors',
                  language === code
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Annual Compass */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">{t('settings.annualCompass.title')}</CardTitle>
          <CardDescription>{t('settings.annualCompass.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Input
            type="text"
            value={localCompass}
            onChange={(e) => {
              setLocalCompass(e.target.value);
              if (compassDebounceRef.current) clearTimeout(compassDebounceRef.current);
              compassDebounceRef.current = setTimeout(() => {
                saveCompass.mutate(e.target.value);
              }, 800);
            }}
            onBlur={() => {
              if (compassDebounceRef.current) clearTimeout(compassDebounceRef.current);
              saveCompass.mutate(localCompass);
            }}
            placeholder={t('settings.annualCompass.placeholder')}
            maxLength={200}
            className="bg-transparent border-0 border-b border-border/30 rounded-none px-0 h-8 text-sm placeholder:text-muted-foreground/30 focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-primary/30 transition-colors"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">{t('settings.monthly.title')}</CardTitle>
          <CardDescription>{t('settings.monthly.subtitle', { month: getMonthName(currentMonth - 1) })}</CardDescription>
        </CardHeader>
        <CardContent>
          <Input
            type="text"
            value={localMonthly}
            onChange={(e) => {
              setLocalMonthly(e.target.value);
              if (monthlyDebounceRef.current) clearTimeout(monthlyDebounceRef.current);
              monthlyDebounceRef.current = setTimeout(() => {
                saveFocus.mutate(e.target.value);
              }, 800);
            }}
            onBlur={() => {
              if (monthlyDebounceRef.current) clearTimeout(monthlyDebounceRef.current);
              saveFocus.mutate(localMonthly);
            }}
            placeholder={t('settings.monthly.placeholder')}
            maxLength={200}
            className="bg-transparent border-0 border-b border-border/30 rounded-none px-0 h-8 text-sm placeholder:text-muted-foreground/30 focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-primary/30 transition-colors"
          />
        </CardContent>
      </Card>

      {/* Manage Habits */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">{t('settings.habits.title')}</CardTitle>
          <CardDescription>{t('settings.habits.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {activeHabits.length === 0 && !isAddingHabit ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              {t('settings.habits.empty')}
            </p>
          ) : (
            activeHabits.map(habit => (
              <div key={habit.id} className="flex items-center gap-2 p-2 rounded-lg border border-border bg-card">
                {editingId === habit.id ? (
                  <>
                    <Input value={editValue} onChange={e => setEditValue(e.target.value)} className="flex-1" autoFocus onKeyDown={e => {
                      if (e.key === 'Enter') saveHabitEdit(habit.id);
                      if (e.key === 'Escape') cancelEditing();
                    }} />
                    <Button size="icon" variant="ghost" onClick={() => saveHabitEdit(habit.id)}>
                      <Check size={16} className="text-success" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={cancelEditing}>
                      <X size={16} />
                    </Button>
                  </>
                ) : (
                  <>
                    <span className="flex-1 font-medium">{habit.name}</span>
                    <Button size="icon" variant="ghost" onClick={() => setDetailHabitId(habit.id)} title={t('settings.habits.calendar')}>
                      <Calendar size={16} className="text-muted-foreground/60" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => startEditing(habit.id, habit.name)}>
                      <Edit2 size={16} />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => deleteHabit.mutate(habit.id)} className="text-destructive hover:text-destructive">
                      <Trash2 size={16} />
                    </Button>
                  </>
                )}
              </div>
            ))
          )}

          {isAddingHabit ? (
            <div className="flex items-center gap-2 p-2 rounded-lg border border-border bg-card">
              <span className="text-lg">✅</span>
              <Input value={newHabitName} onChange={e => setNewHabitName(e.target.value)} placeholder={t('settings.habits.placeholder')} maxLength={50} className="flex-1" autoFocus onKeyDown={e => {
                if (e.key === 'Enter') handleAddHabit();
                if (e.key === 'Escape') cancelAddingHabit();
              }} onBlur={() => {
                if (!newHabitName.trim()) cancelAddingHabit();
              }} />
              <Button size="icon" variant="ghost" onClick={handleAddHabit} disabled={!newHabitName.trim()}>
                <Check size={16} className="text-success" />
              </Button>
              <Button size="icon" variant="ghost" onClick={cancelAddingHabit}>
                <X size={16} />
              </Button>
            </div>
          ) : canAddHabit ? (
            <button onClick={() => setIsAddingHabit(true)} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors pt-1">
              <Plus size={14} />
              <span>{t('settings.habits.add')}</span>
            </button>
          ) : (
            <p className="text-xs text-muted-foreground pt-1">
              {t('settings.habits.maxReached', { max: maxHabits })}
            </p>
          )}

          {detailHabitId && (() => {
            const habit = activeHabits.find(h => h.id === detailHabitId);
            if (!habit) return null;
            return (
              <div className="border-t border-border/30 pt-4 mt-2">
                <HabitDetailCalendar
                  habitId={habit.id}
                  habitName={habit.name}
                  onClose={() => setDetailHabitId(null)}
                />
              </div>
            );
          })()}
        </CardContent>
      </Card>
      {/* Manage Daily Goals */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">{t('settings.goals.title')}</CardTitle>
          <CardDescription>{t('settings.goals.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {activeGoals.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              {t('settings.goals.empty')}
            </p>
          ) : (
            activeGoals.map(goal => (
              <div key={goal.id} className="flex items-center gap-2 p-2 rounded-lg border border-border bg-card">
                {editingId === goal.id ? (
                  <>
                    <Input value={editValue} onChange={e => setEditValue(e.target.value)} className="flex-1" autoFocus onKeyDown={e => {
                      if (e.key === 'Enter') saveGoalEdit(goal.id);
                      if (e.key === 'Escape') cancelEditing();
                    }} />
                    <Button size="icon" variant="ghost" onClick={() => saveGoalEdit(goal.id)}>
                      <Check size={16} className="text-success" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={cancelEditing}>
                      <X size={16} />
                    </Button>
                  </>
                ) : (
                  <>
                    <span className="flex-1 font-medium">{goal.name}</span>
                    <Button size="icon" variant="ghost" onClick={() => startEditing(goal.id, goal.name)}>
                      <Edit2 size={16} />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => deleteGoal.mutate(goal.id)} className="text-destructive hover:text-destructive">
                      <Trash2 size={16} />
                    </Button>
                  </>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Fáze dne */}
      <PhaseTimesSettings />

      {/* Preferences */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">{t('settings.prefs.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{t('settings.prefs.timezone')}</p>
              <p className="text-sm text-muted-foreground">{t('settings.prefs.timezoneValue')}</p>
            </div>
          </div>
          <div className="flex items-center justify-between mt-4">
            <div>
              <p className="font-medium">{t('settings.prefs.weekStart')}</p>
              <p className="text-sm text-muted-foreground">{t('settings.prefs.weekStartValue')}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
