
import React, { useState, useRef, useEffect, useMemo } from 'react';
import Calendar from './components/Calendar';
import Controls from './components/Controls';
import type { Team } from './types';

const App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date('2026-01-12'));
  const [highlightedTeam, setHighlightedTeam] = useState<Team | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date('2026-01-12'));
  const [memos, setMemos] = useState<Record<string, string>>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tempMemo, setTempMemo] = useState('');
  
  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedMemos = localStorage.getItem('work_schedule_memos');
    if (savedMemos) {
      try {
        setMemos(JSON.parse(savedMemos));
      } catch (e) {
        console.error("Failed to parse memos", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('work_schedule_memos', JSON.stringify(memos));
  }, [memos]);

  const formattedMonth = currentDate.toLocaleString('ko-KR', { month: 'long' });
  const year = currentDate.getFullYear();

  const getSunday = (d: Date) => {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day;
    return new Date(date.setDate(diff));
  };

  const weekRange = useMemo(() => {
    const sun = getSunday(selectedDate);
    const sat = new Date(sun);
    sat.setDate(sun.getDate() + 6);
    return { start: sun, end: sat };
  }, [selectedDate]);

  const weekDays = useMemo(() => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekRange.start);
      d.setDate(d.getDate() + i);
      days.push(d);
    }
    return days;
  }, [weekRange]);

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    const dateKey = date.toISOString().split('T')[0];
    setTempMemo(memos[dateKey] || '');
    setIsModalOpen(true);
  };

  const handleSaveMemo = () => {
    const dateKey = selectedDate.toISOString().split('T')[0];
    const newMemos = { ...memos };
    if (tempMemo.trim() === '') {
      delete newMemos[dateKey];
    } else {
      newMemos[dateKey] = tempMemo;
    }
    setMemos(newMemos);
    setIsModalOpen(false);
  };

  useEffect(() => {
    if (selectedDate.getMonth() !== currentDate.getMonth() || selectedDate.getFullYear() !== currentDate.getFullYear()) {
        const firstOfVisibleMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        setSelectedDate(firstOfVisibleMonth);
    }
  }, [currentDate]);

  return (
    <div className="bg-gray-100 min-h-screen font-sans text-gray-800 p-1 sm:p-4">
      <div className="max-w-7xl mx-auto bg-white rounded-lg shadow-md overflow-hidden relative">
        <header className="bg-indigo-600 text-white p-2 sm:p-4 shadow-sm">
          <h1 className="text-lg sm:text-2xl font-bold text-center tracking-tight">4조 2교대 근무표</h1>
        </header>
        
        <main className="p-2 sm:p-4">
          <Controls
            currentDate={currentDate}
            setCurrentDate={setCurrentDate}
            highlightedTeam={highlightedTeam}
            setHighlightedTeam={setHighlightedTeam}
            calendarRef={calendarRef}
            setIsExporting={setIsExporting}
          />
          
          <div className="mt-2 bg-white rounded-lg border border-gray-100 p-1 sm:p-2" ref={calendarRef}>
            <div className="mb-2 text-center">
               <h2 className="text-2xl sm:text-4xl font-black text-gray-900 tracking-tighter">
                 {year}년 <span className="text-indigo-600">{formattedMonth}</span>
               </h2>
            </div>
            
            <Calendar
              currentDate={currentDate}
              highlightedTeam={highlightedTeam}
              isExporting={isExporting}
              onDateClick={handleDateClick}
              selectedDate={selectedDate}
              memos={memos}
            />

            <div className="mt-4 px-1">
              <div className="flex items-center justify-between mb-2 border-b pb-1 gap-2">
                <div className="flex items-center gap-1">
                    <h3 className="text-sm font-bold text-gray-800">주간 메모</h3>
                </div>
                <div className="text-[10px] font-bold text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full">
                    {weekRange.start.getDate()}일~{weekRange.end.getDate()}일
                </div>
              </div>
              
              <div className="overflow-x-auto pb-1 scrollbar-hide">
                <div className="grid grid-cols-7 gap-1 min-w-[600px] lg:min-w-full">
                  {weekDays.map((date) => {
                    const dateKey = date.toISOString().split('T')[0];
                    const memo = memos[dateKey];
                    const dayName = date.toLocaleDateString('ko-KR', { weekday: 'short' });
                    const dayNum = date.getDate();
                    const isSun = date.getDay() === 0;
                    const isSat = date.getDay() === 6;
                    const hasMemo = !!memo;
                    const isCurrentSelected = dateKey === selectedDate.toISOString().split('T')[0];

                    return (
                      <div 
                        key={dateKey} 
                        onClick={() => handleDateClick(date)}
                        className={`flex flex-col p-1.5 rounded-lg border transition-all cursor-pointer min-h-[60px]
                          ${hasMemo ? 'bg-white border-indigo-200' : 'bg-gray-50/50 border-dashed border-gray-200'}
                          ${isCurrentSelected ? 'ring-2 ring-indigo-500' : ''}
                        `}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-[9px] font-bold ${isSun ? 'text-red-500' : isSat ? 'text-blue-500' : 'text-gray-500'}`}>{dayNum}({dayName})</span>
                          {hasMemo && <div className="w-1 h-1 rounded-full bg-indigo-500"></div>}
                        </div>
                        <div className="overflow-hidden">
                          {hasMemo && (
                            <p className="text-[9px] text-gray-700 line-clamp-2 leading-none">
                              {memo}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </main>
        
        <footer className="text-center text-[10px] text-gray-400 p-2 border-t">
            © 2026 4-Team 2-Shift Schedule
        </footer>

        {isModalOpen && selectedDate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden">
              <div className="bg-indigo-600 p-3 text-white flex justify-between items-center">
                <h3 className="font-bold text-sm">
                  {selectedDate.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="text-white hover:opacity-70">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-4">
                <textarea
                  autoFocus
                  className="w-full h-32 p-3 border border-gray-200 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none resize-none text-sm text-gray-700 bg-gray-50"
                  placeholder="메모를 입력하세요..."
                  value={tempMemo}
                  onChange={(e) => setTempMemo(e.target.value)}
                />
                <div className="mt-3 flex gap-2">
                  <button onClick={() => setIsModalOpen(false)} className="flex-1 py-2 text-sm text-gray-500 bg-gray-100 rounded-lg font-bold">취소</button>
                  <button onClick={handleSaveMemo} className="flex-2 py-2 px-6 text-sm text-white bg-indigo-600 rounded-lg font-bold">저장</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default App;
