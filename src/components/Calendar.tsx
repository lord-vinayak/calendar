import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  format,
  addMonths,
  subMonths,
  isSameDay,
  isBefore,
  isAfter,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from "../lib/utils";
import { getWeekDaysList, getCalendarCellsState, calculateNewSelection } from '../lib/calendarUtils';

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [notes, setNotes] = useState("");
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const [direction, setDirection] = useState(0);

  const paginate = (newDirection: number) => {
    setDirection(newDirection);
    setCurrentDate(newDirection === 1 ? addMonths(currentDate, 1) : subMonths(currentDate, 1));
  };

  const swipeVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 30 : -30,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 30 : -30,
      opacity: 0,
    }),
  };

  useEffect(() => {
    const savedNotes = localStorage.getItem("calendar_notes");
    if (savedNotes) {
      setNotes(savedNotes);
    }
  }, []);

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newNotes = e.target.value;
    setNotes(newNotes);
    localStorage.setItem("calendar_notes", newNotes);
  };

  const onDateClick = (day: Date) => {
    const newSelection = calculateNewSelection(day, startDate, endDate);
    setStartDate(newSelection.startDate);
    setEndDate(newSelection.endDate);
  };

  const renderDays = () => {
    const daysList = getWeekDaysList(currentDate);
    return (
      <div className="grid grid-cols-7 mb-2">
        {daysList.map((day, i) => (
          <div key={i} className={cn("text-center font-bold text-xs tracking-widest py-1 uppercase", day.isWeekend ? "text-[#1E88E5]" : "text-gray-500")}>
            {day.name}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const rows = getCalendarCellsState(currentDate, startDate, endDate, hoverDate);

    return (
      <div className="mt-1 relative overflow-hidden min-h-[220px]">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={currentDate.toISOString()}
            custom={direction}
            variants={swipeVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { duration: 0.2 }
            }}
            className="w-full"
          >
            {rows.map((row, rowIndex) => (
              <div className="grid grid-cols-7" key={rowIndex}>
                {row.map((dayState) => {
              const {
                date,
                formattedDate,
                isCurrentMonth,
                isSelectedStart,
                isSelectedEnd,
                isWithinSelection,
                isHoverRange,
                isHoverEdge,
                isWeekend
              } = dayState;
              
              const cloneDay = date;

              return (
                <div
                  key={date.toString()}
                  className="relative w-full h-9 flex items-center justify-center cursor-pointer group"
                  onClick={() => onDateClick(cloneDay)}
                  onMouseEnter={() => setHoverDate(cloneDay)}
                  onMouseLeave={() => setHoverDate(null)}
                >
                  {/* Connecting background for range */}
                  {isCurrentMonth && (isWithinSelection || isHoverRange) && (
                    <div className="absolute inset-0 bg-[#E3F2FD]" />
                  )}
                  {isCurrentMonth && isSelectedStart && (endDate || hoverDate) && !isSameDay(startDate!, endDate || hoverDate!) && (
                    <div className={cn(
                        "absolute inset-y-0 bg-[#E3F2FD]",
                        isBefore(startDate!, endDate || hoverDate!) ? "right-0 left-1/2" : "left-0 right-1/2"
                    )} />
                  )}
                  {isCurrentMonth && isSelectedEnd && startDate && !isSameDay(startDate, endDate!) && (
                    <div className="absolute inset-y-0 left-0 right-1/2 bg-[#E3F2FD]" />
                  )}
                  {isCurrentMonth && isHoverEdge && startDate && !isSameDay(startDate, hoverDate!) && (
                    <div className={cn(
                        "absolute inset-y-0 bg-[#E3F2FD]",
                        isAfter(hoverDate!, startDate) ? "left-0 right-1/2" : "right-0 left-1/2"
                    )} />
                  )}

                  {/* Day number */}
                  <span className={cn(
                    "relative z-10 w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium transition-all duration-200",
                    !isCurrentMonth ? "text-gray-300" : isWeekend ? "text-[#1E88E5]" : "text-gray-700",
                    (isSelectedStart || isSelectedEnd) ? "bg-[#1E88E5] text-white font-bold shadow-md scale-105" : 
                    isHoverEdge ? "bg-[#BBDEFB] text-[#1565C0]" :
                    isCurrentMonth && !isWithinSelection && !isHoverRange && "group-hover:bg-gray-100",
                    (isWithinSelection || isHoverRange) && "text-[#1565C0] font-semibold"
                  )}>
                    {formattedDate}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className="max-w-4xl w-full mx-auto bg-white rounded-xl shadow-2xl ring-1 ring-black/5 overflow-hidden relative mt-8 mb-12">
      {/* Hero Section */}
      <div className="relative h-96 md:h-[500px] w-full overflow-hidden bg-gray-100">
        <img
          src="https://images.unsplash.com/photo-1522163182402-834f871fd851?"
          alt="Climber"
          className="absolute inset-0 w-full h-full object-cover"
          
        />
        {/* Blue Overlay */}
        <div
          className="absolute bottom-0 w-full h-32 md:h-48 bg-[#1E88E5]"
          style={{
            clipPath: "polygon(0 50%, 35% 85%, 100% 20%, 100% 100%, 0 100%)",
          }}
        />
        {/* Month/Year Text */}
        <div className="absolute bottom-6 md:bottom-10 right-8 md:right-12 text-right text-white z-10 flex flex-col items-end min-h-[5rem] min-w-[200px] overflow-hidden">
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={currentDate.toISOString()}
              custom={direction}
              variants={swipeVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 }
              }}
              className="flex flex-col items-end whitespace-nowrap"
            >
              <div className="text-2xl md:text-3xl font-light tracking-widest opacity-90">
                {format(currentDate, "yyyy")}
              </div>
              <div className="text-4xl md:text-5xl font-bold tracking-widest uppercase mt-1">
                {format(currentDate, "MMMM")}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Content Section */}
      <div className="flex flex-col md:flex-row p-8 md:p-12 gap-12">
        {/* Notes Section */}
        <div className="w-full md:w-1/3 flex flex-col">
          <h3 className="text-sm font-bold text-gray-800 mb-4 uppercase tracking-wider">
            Notes
          </h3>
          <textarea
            value={notes}
            onChange={handleNotesChange}
            className="w-full flex-1 min-h-[200px] resize-none bg-transparent focus:outline-none text-gray-700 text-sm"
            style={{
              backgroundImage:
                "linear-gradient(transparent, transparent 31px, #e5e7eb 31px, #e5e7eb 32px)",
              backgroundSize: "100% 32px",
              lineHeight: "32px",
              paddingTop: "4px",
            }}
            placeholder="Jot down memos here..."
          />
        </div>

        {/* Calendar Grid Section */}
        <div className="w-full md:w-2/3 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <button
              onClick={() => paginate(-1)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-800">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="relative flex justify-center items-center h-8 w-48 overflow-hidden">
              <AnimatePresence initial={false} custom={direction} mode="popLayout">
                <motion.div
                  key={currentDate.toISOString()}
                  custom={direction}
                  variants={swipeVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    x: { type: "spring", stiffness: 300, damping: 30 },
                    opacity: { duration: 0.2 }
                  }}
                  className="text-lg font-semibold text-gray-800 whitespace-nowrap"
                >
                  {format(currentDate, "MMMM yyyy")}
                </motion.div>
              </AnimatePresence>
            </div>
            <button
              onClick={() => paginate(1)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-800">
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {renderDays()}
          {renderCells()}
        </div>
      </div>
    </div>
  );
}
