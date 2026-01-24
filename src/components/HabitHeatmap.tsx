import { useMemo, useState } from 'react';
import { getLast365Days, dateToString, formatFullDate, getMonthLabel, WEEK_START } from '@/lib/dates';
import { startOfWeek } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface HabitHeatmapProps {
  habitLogs: Record<string, string[]>; // habitId -> array of completed dates
  habitNames: Record<string, string>; // habitId -> habit name with emoji
  selectedHabitId: string | null; // null means "all habits"
}

interface DayData {
  date: Date;
  dateStr: string;
  completionRate: number; // 0-100
  completedHabits: string[];
  totalHabits: number;
}

const INTENSITY_CLASSES = [
  'bg-muted',           // 0%
  'bg-teal-200 dark:bg-teal-900',  // 1-25%
  'bg-teal-300 dark:bg-teal-700',  // 26-50%
  'bg-teal-400 dark:bg-teal-600',  // 51-75%
  'bg-primary',         // 76-100%
];

function getIntensityClass(rate: number): string {
  if (rate === 0) return INTENSITY_CLASSES[0];
  if (rate <= 25) return INTENSITY_CLASSES[1];
  if (rate <= 50) return INTENSITY_CLASSES[2];
  if (rate <= 75) return INTENSITY_CLASSES[3];
  return INTENSITY_CLASSES[4];
}

const DAY_LABELS = ['Mon', '', 'Wed', '', 'Fri', '', 'Sun'];

export function HabitHeatmap({ habitLogs, habitNames, selectedHabitId }: HabitHeatmapProps) {
  const days = useMemo(() => getLast365Days(), []);
  const habitIds = Object.keys(habitLogs);
  
  // Calculate day data
  const dayData = useMemo(() => {
    return days.map((date): DayData => {
      const dateStr = dateToString(date);
      
      if (selectedHabitId) {
        // Single habit view
        const logs = habitLogs[selectedHabitId] || [];
        const isCompleted = logs.includes(dateStr);
        return {
          date,
          dateStr,
          completionRate: isCompleted ? 100 : 0,
          completedHabits: isCompleted ? [habitNames[selectedHabitId]] : [],
          totalHabits: 1,
        };
      } else {
        // All habits view
        const completedHabits: string[] = [];
        habitIds.forEach(id => {
          if (habitLogs[id]?.includes(dateStr)) {
            completedHabits.push(habitNames[id]);
          }
        });
        const total = habitIds.length;
        const rate = total > 0 ? (completedHabits.length / total) * 100 : 0;
        return {
          date,
          dateStr,
          completionRate: rate,
          completedHabits,
          totalHabits: total,
        };
      }
    });
  }, [days, habitLogs, habitNames, selectedHabitId, habitIds]);

  // Group days into weeks (columns)
  const weeks = useMemo(() => {
    const result: DayData[][] = [];
    let currentWeek: DayData[] = [];
    let lastWeekStart: string | null = null;

    dayData.forEach((day) => {
      const weekStart = dateToString(startOfWeek(day.date, { weekStartsOn: WEEK_START }));
      
      if (lastWeekStart !== weekStart) {
        if (currentWeek.length > 0) {
          // Pad incomplete weeks at the start
          while (currentWeek.length < 7) {
            currentWeek.unshift(null as any);
          }
          result.push(currentWeek);
        }
        currentWeek = [day];
        lastWeekStart = weekStart;
      } else {
        currentWeek.push(day);
      }
    });

    // Push last week
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push(null as any);
      }
      result.push(currentWeek);
    }

    return result;
  }, [dayData]);

  // Get month labels for the header
  const monthLabels = useMemo(() => {
    const labels: { label: string; colStart: number }[] = [];
    let lastMonth = '';
    
    weeks.forEach((week, weekIndex) => {
      const firstValidDay = week.find(d => d);
      if (firstValidDay) {
        const month = getMonthLabel(firstValidDay.date);
        if (month !== lastMonth) {
          labels.push({ label: month, colStart: weekIndex });
          lastMonth = month;
        }
      }
    });
    
    return labels;
  }, [weeks]);

  // Calculate stats
  const stats = useMemo(() => {
    const completedDays = dayData.filter(d => d.completionRate > 0).length;
    return { completedDays, totalDays: dayData.length };
  }, [dayData]);

  return (
    <div className="space-y-4">
      {/* Scrollable heatmap container */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[800px]">
          {/* Month labels */}
          <div className="flex mb-1 ml-8 text-xs text-muted-foreground">
            {monthLabels.map(({ label, colStart }, idx) => (
              <div
                key={idx}
                className="absolute"
                style={{ marginLeft: `${colStart * 14}px` }}
              >
                {label}
              </div>
            ))}
          </div>
          
          <div className="flex mt-6">
            {/* Day labels */}
            <div className="flex flex-col gap-[2px] mr-2 text-xs text-muted-foreground">
              {DAY_LABELS.map((label, idx) => (
                <div key={idx} className="h-[12px] flex items-center justify-end w-6">
                  {label}
                </div>
              ))}
            </div>
            
            {/* Grid */}
            <TooltipProvider delayDuration={100}>
              <div className="flex gap-[2px]">
                {weeks.map((week, weekIdx) => (
                  <div key={weekIdx} className="flex flex-col gap-[2px]">
                    {week.map((day, dayIdx) => {
                      if (!day) {
                        return (
                          <div
                            key={dayIdx}
                            className="w-[12px] h-[12px] rounded-sm bg-transparent"
                          />
                        );
                      }
                      
                      return (
                        <Tooltip key={day.dateStr}>
                          <TooltipTrigger asChild>
                            <div
                              className={cn(
                                'w-[12px] h-[12px] rounded-sm transition-colors cursor-pointer hover:ring-1 hover:ring-foreground/20',
                                getIntensityClass(day.completionRate)
                              )}
                            />
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-xs">
                            <p className="font-medium">{formatFullDate(day.date)}</p>
                            {selectedHabitId ? (
                              <p className={day.completionRate > 0 ? 'text-primary' : 'text-muted-foreground'}>
                                {day.completionRate > 0 ? '✓ Completed' : 'Not completed'}
                              </p>
                            ) : (
                              <p className="text-muted-foreground">
                                {day.completedHabits.length}/{day.totalHabits} habits
                              </p>
                            )}
                            {day.completedHabits.length > 0 && !selectedHabitId && (
                              <p className="text-xs mt-1">
                                {day.completedHabits.join(', ')}
                              </p>
                            )}
                          </TooltipContent>
                        </Tooltip>
                      );
                    })}
                  </div>
                ))}
              </div>
            </TooltipProvider>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{stats.completedDays} days with activity</span>
        <div className="flex items-center gap-1">
          <span>Less</span>
          {INTENSITY_CLASSES.map((cls, idx) => (
            <div
              key={idx}
              className={cn('w-[12px] h-[12px] rounded-sm', cls)}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
