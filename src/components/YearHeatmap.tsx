import { useMemo } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from 'lucide-react';
import { getLast365Days, dateToString, isTodayDate, formatDateShort, getMonthLabel, WEEK_START } from '@/lib/dates';
import { startOfWeek } from 'date-fns';
import { cn } from '@/lib/utils';

interface YearHeatmapProps {
  habitLogs: string[]; // array of completed dates for a single habit
  habitName: string;
}

const DAY_LABELS = ['M', '', 'W', '', 'F', '', 'S'];

export function YearHeatmap({ habitLogs, habitName }: YearHeatmapProps) {
  const { weeks, monthLabels, stats } = useMemo(() => {
    const days = getLast365Days();
    const logsSet = new Set(habitLogs);
    
    // Calculate completion data for each day
    const dayData = days.map(date => {
      const dateStr = dateToString(date);
      const isCompleted = logsSet.has(dateStr);
      
      return {
        date,
        dateStr,
        isCompleted,
      };
    });
    
    // Group into weeks (columns)
    const weeks: (typeof dayData[0] | null)[][] = [];
    let currentWeek: (typeof dayData[0] | null)[] = [];
    let lastWeekStart: string | null = null;

    dayData.forEach((day) => {
      const weekStart = dateToString(startOfWeek(day.date, { weekStartsOn: WEEK_START }));
      
      if (lastWeekStart !== weekStart) {
        if (currentWeek.length > 0) {
          // Pad incomplete weeks at the start
          while (currentWeek.length < 7) {
            currentWeek.unshift(null);
          }
          weeks.push(currentWeek);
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
        currentWeek.push(null);
      }
      weeks.push(currentWeek);
    }

    // Get month labels for the header
    const monthLabels: { label: string; colStart: number }[] = [];
    let lastMonth = '';
    
    weeks.forEach((week, weekIndex) => {
      const firstValidDay = week.find(d => d);
      if (firstValidDay) {
        const month = getMonthLabel(firstValidDay.date);
        if (month !== lastMonth) {
          monthLabels.push({ label: month, colStart: weekIndex });
          lastMonth = month;
        }
      }
    });
    
    // Calculate stats
    const completedDays = dayData.filter(d => d.isCompleted).length;
    const totalDays = dayData.length;
    
    return {
      weeks,
      monthLabels,
      stats: { completedDays, totalDays },
    };
  }, [habitLogs]);

  return (
    <Card className="bg-muted/30 border-muted">
      <CardHeader className="pb-1 pt-3 px-4">
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Calendar size={14} />
          {habitName}
          <span className="text-xs font-normal ml-auto">
            {stats.completedDays} days
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-3 pt-1">
        {/* Scrollable heatmap container */}
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[700px]">
            {/* Month labels */}
            <div className="flex mb-1 ml-5 text-[10px] text-muted-foreground relative h-4">
              {monthLabels.map(({ label, colStart }, idx) => (
                <div
                  key={idx}
                  className="absolute"
                  style={{ left: `${colStart * 14.5}px` }}
                >
                  {label}
                </div>
              ))}
            </div>
            
            <TooltipProvider delayDuration={100}>
              <div className="flex gap-0.5">
                {/* Day labels */}
                <div className="flex flex-col gap-0.5 mr-1">
                  {DAY_LABELS.map((label, i) => (
                    <div 
                      key={i} 
                      className="w-3 h-4 flex items-center justify-center text-[10px] text-muted-foreground"
                    >
                      {label}
                    </div>
                  ))}
                </div>
                
                {/* Weeks grid */}
                <div className="flex gap-0.5">
                  {weeks.map((week, weekIndex) => (
                    <div key={weekIndex} className="flex flex-col gap-0.5">
                      {week.map((day, dayIndex) => {
                        if (!day) {
                          return (
                            <div 
                              key={dayIndex} 
                              className="w-[13px] h-4 rounded-[2px] bg-transparent" 
                            />
                          );
                        }
                        
                        const isToday = isTodayDate(day.date);
                        
                        return (
                          <Tooltip key={day.dateStr}>
                            <TooltipTrigger asChild>
                              <div
                                className={cn(
                                  'w-[13px] h-4 rounded-[2px] transition-all cursor-default',
                                  day.isCompleted ? 'bg-primary' : 'bg-muted',
                                  isToday && 'ring-1 ring-primary ring-offset-1 ring-offset-background',
                                  'hover:opacity-80'
                                )}
                                aria-label={`${formatDateShort(day.date)}: ${day.isCompleted ? 'Completed' : 'Not completed'}`}
                              />
                            </TooltipTrigger>
                            <TooltipContent side="top" className="text-xs">
                              <p className="font-medium">{formatDateShort(day.date)}</p>
                              <p className="text-muted-foreground">
                                {day.isCompleted ? 'Completed' : 'Not completed'}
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
            </TooltipProvider>
          </div>
        </div>
        
        {/* Legend */}
        <div className="flex items-center justify-end gap-1.5 mt-2 text-[10px] text-muted-foreground">
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-[2px] bg-muted" />
            <span>Not completed</span>
          </div>
          <div className="flex items-center gap-1 ml-2">
            <div className="w-2.5 h-2.5 rounded-[2px] bg-primary" />
            <span>Completed</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
