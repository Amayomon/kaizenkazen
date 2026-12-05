import { useState } from 'react';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { WeeklyReflection } from '@/components/WeeklyReflection';
import { WeeklySummary } from '@/components/WeeklySummary';
import { WeekEveningNotes } from '@/components/WeekEveningNotes';
import { WeekHistory } from '@/components/WeekHistory';
import { useWeeklyReview } from '@/hooks/useWeeklyReview';
import { useHabits } from '@/hooks/useHabits';
import { formatWeekRange, getWeekStart, getWeekStartString } from '@/lib/dates';
import { addWeeks, subWeeks } from 'date-fns';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';

export default function Week() {
  const { t } = useLanguage();
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const weekStart = getWeekStartString(currentWeek);
  const weekStartDate = getWeekStart(currentWeek);
  
  const { review, isLoading: reviewLoading, upsertReview, completeReview, isCompleted } = useWeeklyReview(weekStart);
  const { isLoading: habitsLoading } = useHabits();

  const goToPreviousWeek = () => setCurrentWeek(subWeeks(currentWeek, 1));
  const goToNextWeek = () => setCurrentWeek(addWeeks(currentWeek, 1));
  const goToCurrentWeek = () => setCurrentWeek(new Date());

  const isCurrentWeek = getWeekStartString(new Date()) === weekStart;

  const handleReflectionChange = (field: 'what_worked' | 'what_didnt_work' | 'what_to_change' | 'outside_view', value: string) => {
    upsertReview.mutate({ [field]: value });
  };

  const handleCompleteReview = () => {
    completeReview.mutate();
  };

  if (reviewLoading || habitsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in max-w-2xl mx-auto">
      {/* Header with week navigation */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">{t('week.title')}</h1>
          <p className="text-sm text-muted-foreground">{formatWeekRange(currentWeek)}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={goToPreviousWeek} className="h-8 w-8">
            <ChevronLeft size={16} />
          </Button>
          {!isCurrentWeek && (
            <Button variant="outline" size="sm" onClick={goToCurrentWeek} className="h-8 text-xs">
              {t('week.thisWeek')}
            </Button>
          )}
          <Button variant="outline" size="icon" onClick={goToNextWeek} className="h-8 w-8">
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>

      {/* Completion badge */}
      {isCompleted && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/30 rounded-lg px-3 py-2">
          <Check size={16} className="text-primary" />
          <span>{t('week.completedBadge')}</span>
        </div>
      )}

      {/* Večerní zápisy z denní zkoušky */}
      <WeekEveningNotes weekStart={weekStart} />

      {/* A. Reflection Section */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">{t('week.reflection')}</CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            {t('week.reflectionDesc')}
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          <WeeklyReflection
            label={t('week.q.worked')}
            placeholder={t('week.q.workedPh')}
            value={review?.what_worked ?? null}
            onChange={(value) => handleReflectionChange('what_worked', value)}
            disabled={isCompleted}
          />
          
          <WeeklyReflection
            label={t('week.q.didntWork')}
            placeholder={t('week.q.didntWorkPh')}
            value={review?.what_didnt_work ?? null}
            onChange={(value) => handleReflectionChange('what_didnt_work', value)}
            disabled={isCompleted}
          />
          
          <WeeklyReflection
            label={t('week.q.change')}
            placeholder={t('week.q.changePh')}
            value={review?.what_to_change ?? null}
            onChange={(value) => handleReflectionChange('what_to_change', value)}
            disabled={isCompleted}
          />

          <WeeklyReflection
            label={t('week.q.outside')}
            placeholder={t('week.q.outsidePh')}
            value={review?.outside_view ?? null}
            onChange={(value) => handleReflectionChange('outside_view', value)}
            disabled={isCompleted}
          />
        </CardContent>
      </Card>

      {/* B. Weekly Summary */}
      <WeeklySummary weekStart={weekStartDate} />

      {/* Complete Review Button */}
      {!isCompleted && (
        <div className="pt-2">
          <Button 
            onClick={handleCompleteReview}
            variant="outline"
            className="w-full h-10 text-sm border-border/50 hover:bg-muted/50"
            disabled={completeReview.isPending}
          >
            <Check size={16} className="mr-2" />
            {t('week.close')}
          </Button>
          <p className="text-xs text-muted-foreground/60 text-center mt-2">
            {t('week.closeHint')}
          </p>
        </div>
      )}

      {/* C. Week History */}
      <WeekHistory
        currentWeekStart={weekStart}
        onSelectWeek={(date) => setCurrentWeek(date)}
      />
    </div>
  );
}
