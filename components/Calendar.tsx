
import React, { useMemo } from 'react';
import type { Team } from '../types';
import { ShiftType } from '../types';
import { TEAMS, SHIFTS, TEAM_COLORS, REFERENCE_DATE, REFERENCE_SHIFTS } from '../constants';

interface CalendarProps {
  currentDate: Date;
  highlightedTeam: Team | null;
  isExporting?: boolean;
  onDateClick?: (date: Date) => void;
  selectedDate?: Date | null;
  memos?: Record<string, string>;
}

const getDaysDifference = (date1: Date, date2: Date): number => {
    const utc1 = Date.UTC(date1.getFullYear(), date1.getMonth(), date1.getDate());
    const utc2 = Date.UTC(date2.getFullYear(), date2.getMonth(), date2.getDate());
    return Math.floor((utc2 - utc1) / (1000 * 60 * 60 * 24));
};

const getScheduleForDate = (date: Date): Map<Team, ShiftType> => {
    const daysPassed = getDaysDifference(REFERENCE_DATE, date);
    const newShifts = new Map<Team, ShiftType>();

    TEAMS.forEach(team => {
        const referenceShift = REFERENCE_SHIFTS.get(team)!;
        const referenceIndex = SHIFTS.indexOf(referenceShift);
        const newIndex = ((referenceIndex + daysPassed) % SHIFTS.length + SHIFTS.length) % SHIFTS.length;
        newShifts.set(team, SHIFTS[newIndex]);
    });
    return newShifts;
};

const Calendar: React.FC<CalendarProps> = ({ 
  currentDate, 
  highlightedTeam, 
  isExporting = false,
  onDateClick,
  selectedDate,
  memos = {}
}) => {
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    const startDate = new Date(firstDayOfMonth);
    startDate.setDate(startDate.getDate() - firstDayOfMonth.getDay());

    const endDate = new Date(lastDayOfMonth);
    if (lastDayOfMonth.getDay() !== 6) {
        endDate.setDate(endDate.getDate() + (6 - lastDayOfMonth.getDay()));
    }
    
    const days: Date[] = [];
    let day = new Date(startDate);
    while (day <= endDate) {
      days.push(new Date(day));
      day.setDate(day.getDate() + 1);
    }
    return days;
  }, [currentDate]);

  const today = new Date();
  const isToday = (date: Date) => 
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();

  const isSelected = (date: Date) => 
    selectedDate &&
    date.getDate() === selectedDate.getDate() &&
    date.getMonth() === selectedDate.getMonth() &&
    date.getFullYear() === selectedDate.getFullYear();

  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      <div className="grid grid-cols-7 text-center font-bold text-gray-600 border-b border-gray-200 bg-gray-50/30">
        {weekdays.map((day, idx) => (
          <div key={day} className={`py-1 text-[11px] sm:text-sm ${idx === 0 ? 'text-red-500' : idx === 6 ? 'text-blue-500' : ''}`}>
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {calendarDays.map((day, index) => {
          const shifts = getScheduleForDate(day);
          const isCurrentMonth = day.getMonth() === currentDate.getMonth();
          const dayOfWeek = day.getDay();
          const shouldShowToday = !isExporting && isToday(day);
          const dateKey = day.toISOString().split('T')[0];
          const hasMemo = !!memos[dateKey];
          const selected = !isExporting && isSelected(day);
          
          return (
            <div
              key={index}
              onClick={() => !isExporting && onDateClick?.(day)}
              className={`relative border-b border-r border-gray-100 p-0.5 sm:p-1 flex flex-col min-h-[75px] sm:min-h-[120px] transition-all cursor-pointer
                ${isCurrentMonth ? 'bg-white' : 'bg-gray-50/30'}
                ${selected ? 'ring-1 ring-inset ring-indigo-500 bg-indigo-50/10 z-10' : ''}`}
            >
              <div className="flex justify-between items-center mb-0.5">
                <span className={`text-[10px] sm:text-xs font-bold w-4 h-4 sm:w-6 sm:h-6 flex items-center justify-center rounded
                  ${shouldShowToday ? 'bg-indigo-600 text-white' : 
                    !isCurrentMonth ? 'text-gray-300' : 
                    dayOfWeek === 0 ? 'text-red-500' : 
                    dayOfWeek === 6 ? 'text-blue-500' : 'text-gray-700'}`}>
                  {day.getDate()}
                </span>
                
                {hasMemo && (
                  <span className="text-amber-500">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5">
                      <path d="M11.25 4.533A9.707 9.707 0 0 0 6 3a9.735 9.735 0 0 0-3.25.555.75.75 0 0 0-.5.707v14.25a.75.75 0 0 0 1 .707A8.237 8.237 0 0 1 6 18.75c1.992 0 3.823.707 5.25 1.886V4.533ZM12.75 20.636A8.214 8.214 0 0 1 18 18.75c1.176 0 2.274.246 3.27.692a.75.75 0 0 0 1-.707V4.262a.75.75 0 0 0-.5-.707A9.735 9.735 0 0 0 18 3a9.707 9.707 0 0 0-5.25 1.533v16.103Z" />
                    </svg>
                  </span>
                )}
              </div>

              <div className="flex-grow space-y-0.5 px-0 pb-0.5">
                {TEAMS.map(team => {
                  const shift = shifts.get(team)!;
                  const colors = TEAM_COLORS[team];
                  const isHighlighted = highlightedTeam === team;
                  const isDimmed = highlightedTeam !== null && !isHighlighted;
                  
                  return (
                    <div 
                      key={team} 
                      className={`flex justify-between items-center text-[8px] sm:text-[11px] px-1 py-0 rounded transition-all
                        ${colors.bg} ${colors.text} ${colors.border} border
                        ${isHighlighted ? 'ring-1 ring-gray-400 font-bold scale-[1.02]' : 'font-medium'}
                        ${isDimmed ? 'opacity-10 grayscale' : 'opacity-100'}`}
                    >
                      <span className="opacity-70">{team[0]}</span>
                      <span className="tracking-tighter">{shift}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Calendar;
