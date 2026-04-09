import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isSameDay,
  addDays,
  isWithinInterval,
  isBefore,
  isAfter,
} from 'date-fns';

export interface CalendarDayState {
  date: Date;
  formattedDate: string;
  isCurrentMonth: boolean;
  isSelectedStart: boolean;
  isSelectedEnd: boolean;
  isWithinSelection: boolean;
  isHoverRange: boolean;
  isHoverEdge: boolean;
  isWeekend: boolean;
}

export const getWeekDaysList = (currentDate: Date): { name: string; isWeekend: boolean }[] => {
  const days = [];
  const startDate = startOfWeek(currentDate, { weekStartsOn: 1 });
  for (let i = 0; i < 7; i++) {
    const dayDate = addDays(startDate, i);
    const dayName = format(dayDate, 'EEE');
    const isWeekend = dayName === 'Sat' || dayName === 'Sun';
    days.push({ name: dayName, isWeekend });
  }
  return days;
};

export const getCalendarCellsState = (
  currentDate: Date,
  startDate: Date | null,
  endDate: Date | null,
  hoverDate: Date | null
): CalendarDayState[][] => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDateGrid = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDateGrid = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const rows: CalendarDayState[][] = [];
  let days: CalendarDayState[] = [];
  let day = startDateGrid;

  while (day <= endDateGrid) {
    for (let i = 0; i < 7; i++) {
      const formattedDate = format(day, 'd');
      const isCurrentMonth = isSameMonth(day, monthStart);
      const isSelectedStart = !!startDate && isSameDay(day, startDate);
      const isSelectedEnd = !!endDate && isSameDay(day, endDate);
      const isWithinSelection = !!(startDate && endDate && isWithinInterval(day, { start: startDate, end: endDate }) && !isSelectedStart && !isSelectedEnd);
      
      let isHoverRange = false;
      let isHoverEdge = false;

      if (startDate && !endDate && hoverDate && isCurrentMonth) {
          if (isSameDay(day, hoverDate) && !isSameDay(day, startDate)) {
              isHoverEdge = true;
          } else if (!isSameDay(day, startDate) && !isSameDay(day, hoverDate)) {
              const rangeStart = isBefore(hoverDate, startDate) ? hoverDate : startDate;
              const rangeEnd = isAfter(hoverDate, startDate) ? hoverDate : startDate;
              isHoverRange = isWithinInterval(day, { start: rangeStart, end: rangeEnd });
          }
      }

      const dayName = format(day, 'EEE');
      const isWeekend = dayName === 'Sat' || dayName === 'Sun';

      days.push({
        date: day,
        formattedDate,
        isCurrentMonth,
        isSelectedStart,
        isSelectedEnd,
        isWithinSelection,
        isHoverRange,
        isHoverEdge,
        isWeekend
      });

      day = addDays(day, 1);
    }
    rows.push(days);
    days = [];
  }
  
  return rows;
};

export const calculateNewSelection = (
  day: Date,
  startDate: Date | null,
  endDate: Date | null
): { startDate: Date | null; endDate: Date | null } => {
  if (!startDate || (startDate && endDate)) {
    return { startDate: day, endDate: null };
  } else if (startDate && !endDate) {
    if (isBefore(day, startDate)) {
      return { startDate: day, endDate: startDate };
    } else {
      return { startDate, endDate: day };
    }
  }
  return { startDate, endDate };
};
