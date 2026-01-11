
import React, { useState } from 'react';
import { Team } from '../types';
import { TEAMS, TEAM_COLORS } from '../constants';
import html2canvas from 'html2canvas';

interface ControlsProps {
  currentDate: Date;
  setCurrentDate: React.Dispatch<React.SetStateAction<Date>>;
  highlightedTeam: Team | null;
  setHighlightedTeam: React.Dispatch<React.SetStateAction<Team | null>>;
  calendarRef: React.RefObject<HTMLDivElement | null>;
  setIsExporting: (exporting: boolean) => void;
}

const ChevronLeftIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-4 h-4"}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
    </svg>
);

const ChevronRightIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-4 h-4"}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
    </svg>
);

const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-4 h-4"}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M7.5 12l4.5 4.5m0 0 4.5-4.5M12 3v13.5" />
    </svg>
);


const Controls: React.FC<ControlsProps> = ({ currentDate, setCurrentDate, highlightedTeam, setHighlightedTeam, calendarRef, setIsExporting }) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const changeMonth = (offset: number) => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() + offset);
      return newDate;
    });
  };
  
  const resetToToday = () => {
    setCurrentDate(new Date());
  };

  const handleDownloadImage = async () => {
    if (!calendarRef.current) return;
    
    setIsDownloading(true);
    setIsExporting(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 50));
      const canvas = await html2canvas(calendarRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const image = canvas.toDataURL('image/png', 1.0);
      const link = document.createElement('a');
      link.download = `${currentDate.getFullYear()}년_${currentDate.getMonth() + 1}월_근무표.png`;
      link.href = image;
      link.click();
    } finally {
      setIsExporting(false);
      setIsDownloading(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-2 p-1.5 bg-gray-50 rounded-lg border border-gray-200">
      <div className="flex items-center gap-2">
        <div className="flex items-center bg-white border border-gray-200 rounded shadow-sm">
          <button onClick={() => changeMonth(-1)} className="p-1.5 hover:bg-gray-100 rounded-l"><ChevronLeftIcon /></button>
          <button onClick={resetToToday} className="px-2 py-1 text-[11px] font-bold text-gray-700">오늘</button>
          <button onClick={() => changeMonth(1)} className="p-1.5 hover:bg-gray-100 rounded-r"><ChevronRightIcon /></button>
        </div>
        <button 
          onClick={handleDownloadImage} 
          disabled={isDownloading}
          className="flex items-center gap-1 px-2 py-1.5 text-[11px] font-bold text-white bg-indigo-600 rounded hover:bg-indigo-700 transition-all"
        >
          {isDownloading ? '...' : <><DownloadIcon />저장</>}
        </button>
      </div>

      <div className="flex items-center gap-1 bg-gray-200 p-1 rounded-lg">
        <button 
          onClick={() => setHighlightedTeam(null)}
          className={`px-3 py-1 text-[10px] font-bold rounded transition-all ${highlightedTeam === null ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'}`}>
          전체
        </button>
        {TEAMS.map(team => {
          const colors = TEAM_COLORS[team];
          const isActive = highlightedTeam === team;
          return (
            <button 
              key={team} 
              onClick={() => setHighlightedTeam(team)}
              className={`px-3 py-1 text-[10px] font-bold rounded transition-all 
                ${isActive ? `${colors.active} text-white shadow-sm` : 'text-gray-700'}`}>
              {team[0]}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Controls;
