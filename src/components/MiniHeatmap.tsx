import { useMemo } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from 'lucide-react';
import { getLast8Weeks, dateToString, isTodayDate, formatDateShort } from '@/lib/dates';
import { cn } from '@/lib/utils';

interface MiniHeatmapProps {
  habitLogs: Record<string, string[]>; // habitId -> array of completed dates
  activeHabitIds: string[];
  onCellClick?: (dateStr: string) => void;
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function getIntensityClass(completionRate: number): string {
  if (completionRate === 0) return 'bg-muted';
  if (completionRate < 50) return 'bg-teal-300 dark:bg-teal-800';
  if (completionRate < 100) return 'bg-teal-500 dark:bg-teal-600';
  return 'bg-primary';
}

export function MiniHeatmap({ habitLogs, activeHabitIds, onCellClick }: MiniHeatmapProps) {
  const { weeks, stats } = useMemo(() => {
    const days = getLast8Weeks();
    const totalActiveHabits = activeHabitIds.length;
    
    // Calculate completion data for each day
    const dayData = days.map(date => {
      const dateStr = dateToString(date);
      
      // Count how many active habits were completed on this day
      const completedHabitsCount = activeHabitIds.filter(habitId => 
        habitLogs[habitId]?.includes(dateStr)
      ).length;
      
      // A day is "completed" if at least one habit was done
      const isCompleted = completedHabitsCount > 0;
      const completionRate = totalActiveHabits > 0 
        ? (completedHabitsCount / totalActiveHabits) * 100 
        : 0;
      
      return {
        date,
        dateStr,
        isCompleted,
        completionRate,
        completedCount: completedHabitsCount,
        totalHabits: totalActiveHabits,
      };
    });
    
    // Group into weeks (7 days each, starting Monday)
    const weeks: (typeof dayData[0] | null)[][] = [];
    for (let i = 0; i < dayData.length; i += 7) {
      weeks.push(dayData.slice(i, i + 7));
    }
    
    // Pad first week if needed (shouldn't happen with getLast8Weeks)
    while (weeks[0] && weeks[0].length < 7) {
      weeks[0].unshift(null);
    }
    
    // Calculate stats
    const completedDays = dayData.filter(d => d.isCompleted).length;
    const totalDays = dayData.length;
    
    return {
      weeks,
      stats: { completedDays, totalDays },
    };
  }, [habitLogs, activeHabitIds]);

  if (activeHabitIds.length === 0) {
    return null; // Don't show heatmap if no habits
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Calendar size={20} className="text-primary" />
          Last 8 Weeks
          <span className="text-sm font-normal text-muted-foreground ml-auto">
            {stats.completedDays}/{stats.totalDays} days active
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <TooltipProvider delayDuration={100}>
          <div className="flex gap-1">
            {/* Day labels */}
            <div className="flex flex-col gap-1 mr-1">
              {DAY_LABELS.map((label, i) => (
                <div 
                  key={i} 
                  className="w-4 h-7 sm:h-8 flex items-center justify-center text-xs text-muted-foreground"
                >
                  {label}
                </div>
              ))}
            </div>
            
            {/* Weeks grid */}
            <div className="flex gap-1 flex-1 justify-end">
              {weeks.map((week, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-1">
                  {week.map((day, dayIndex) => {
                    if (!day) {
                      return (
                        <div 
                          key={dayIndex} 
                          className="w-7 h-7 sm:w-8 sm:h-8 rounded-sm bg-transparent" 
                        />
                      );
                    }
                    
                    const isToday = isTodayDate(day.date);
                    
                    return (
                      <Tooltip key={day.dateStr}>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => onCellClick?.(day.dateStr)}
                            className={cn(
                              'w-7 h-7 sm:w-8 sm:h-8 rounded-sm transition-all',
                              getIntensityClass(day.completionRate),
                              isToday && 'ring-2 ring-primary ring-offset-1 ring-offset-background',
                              'hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-primary'
                            )}
                            aria-label={`${formatDateShort(day.date)}: ${day.completedCount} of ${day.totalHabits} habits completed`}
                          />
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-xs">
                          <p className="font-medium">{formatDateShort(day.date)}</p>
                          <p className="text-muted-foreground">
                            {day.completedCount}/{day.totalHabits} habits
                            {isToday && ' (Today)'}
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          
          {/* Legend */}
          <div className="flex items-center justify-end gap-2 mt-3 text-xs text-muted-foreground">
            <span>Less</span>
            <div className="flex gap-1">
              <div className="w-3 h-3 rounded-sm bg-muted" />
              <div className="w-3 h-3 rounded-sm bg-teal-300 dark:bg-teal-800" />
              <div className="w-3 h-3 rounded-sm bg-teal-500 dark:bg-teal-600" />
              <div className="w-3 h-3 rounded-sm bg-primary" />
            </div>
            <span>More</span>
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
