import React, { useState, useEffect, useRef } from 'react';
import { toJalaali, toGregorian, jalaaliMonthLength } from 'jalaali-js';

const PersianCalendar = ({ value, onChange, placeholder, required, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isYearDropdownOpen, setIsYearDropdownOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(() => {
    const today = new Date();
    const persian = gregorianToPersian(today);
    // اگر سال فعلی خارج از بازه باشد، سال 1406 را تنظیم کن
    if (persian.year < 1300 || persian.year > 1406) {
      return persianToGregorian(1406, persian.month, persian.day);
    }
    return today;
  });
  const [selectedDate, setSelectedDate] = useState(value ? parsePersianDate(value) : null);
  const calendarRef = useRef(null);
  const yearDropdownRef = useRef(null);

  const persianMonths = [
    'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
  ];

  const persianWeekDays = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

  // Persian date conversion functions
  function gregorianToPersian(date) {
    const gy = date.getFullYear();
    const gm = date.getMonth() + 1;
    const gd = date.getDate();
    const jalaaliDate = toJalaali(gy, gm, gd);
    return {
      year: jalaaliDate.jy,
      month: jalaaliDate.jm,
      day: jalaaliDate.jd
    };
  }

  function persianToGregorian(persianYear, persianMonth, persianDay) {
    const gregorianDate = toGregorian(persianYear, persianMonth, persianDay);
    return new Date(gregorianDate.gy, gregorianDate.gm - 1, gregorianDate.gd);
  }

  function parsePersianDate(dateString) {
    if (!dateString) return null;
    const parts = dateString.split('/');
    if (parts.length === 3) {
      const year = parseInt(parts[0]);
      const month = parseInt(parts[1]);
      const day = parseInt(parts[2]);
      return persianToGregorian(year, month, day);
    }
    return null;
  }

  function formatPersianDate(date) {
    if (!date) return '';
    const persian = gregorianToPersian(date);
    return `${persian.year.toString().padStart(4, '0')}/${persian.month.toString().padStart(2, '0')}/${persian.day.toString().padStart(2, '0')}`;
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target)) {
        setIsOpen(false);
      }
      if (yearDropdownRef.current && !yearDropdownRef.current.contains(event.target)) {
        setIsYearDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getDaysInMonth = (date) => {
    const persian = gregorianToPersian(date);
    const year = persian.year;
    const month = persian.month;
    
    const monthDays = jalaaliMonthLength(year, month);
    
    // Calculate the first day of the month in Gregorian to find its weekday
    const firstDayOfPersianMonthGregorian = persianToGregorian(year, month, 1);
    const firstDayWeek = firstDayOfPersianMonthGregorian.getDay(); // 0 for Sunday, 1 for Monday, etc.
    
    const days = [];
    
    // Add empty cells for days before the first day of the month
    // Adjusting to start week from Saturday (Shambe) as per Persian calendar convention
    // Gregorian Sunday (0) should be 1st day of week in display if week starts Sat (6)
    // To align: (firstDayWeek + 1) % 7 will make Sunday (0) become Monday (1), etc. 
    // Saturday (6) becomes Sunday (0), which is the first day displayed.
    // So if firstDayWeek is 6 (Saturday), we want 0 empty days.
    // If firstDayWeek is 0 (Sunday), we want 1 empty day to push it to position 1 (Sunday display).
    // (firstDayWeek + 1) % 7 is for mapping Gregorian weekdays to Persian calendar visual (starts Sat)
    const startDayOffset = (firstDayWeek + 1) % 7; // Assuming 0 for Saturday in Persian week display
    for (let i = 0; i < startDayOffset; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let i = 1; i <= monthDays; i++) {
      days.push(i);
    }
    
    return days;
  };

  const handleDateSelect = (day) => {
    if (day) {
      // Use current Persian year and month, and selected day to create a Gregorian date
      const newGregorianDate = persianToGregorian(currentPersian.year, currentPersian.month, day);
      setSelectedDate(newGregorianDate);
      setCurrentDate(newGregorianDate);
      onChange(formatPersianDate(newGregorianDate));
      setIsOpen(false);
    }
  };



  const days = getDaysInMonth(currentDate);
  const currentPersian = gregorianToPersian(currentDate);

  return (
    <div className="relative" ref={calendarRef}>
      <div className="relative">
        <input
          type="text"
          value={selectedDate ? formatPersianDate(selectedDate) : ''}
          onClick={() => setIsOpen(!isOpen)}
          placeholder={placeholder || "تاریخ تولد را انتخاب کنید"}
          readOnly
          required={required}
          className={className || "w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 hover:shadow-lg cursor-pointer pr-12"}
        />
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      </div>
      
      {isOpen && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-gray-300 rounded-lg shadow-2xl" style={{ minWidth: '320px' }}>
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 rounded-t-lg shadow-sm">
                         <div className="flex items-center justify-center gap-4 mb-3">
               {/* Year Dropdown */}
               <div className="relative" ref={yearDropdownRef}>
                 <button
                   onClick={() => setIsYearDropdownOpen(!isYearDropdownOpen)}
                   className="bg-blue-500 text-white border border-blue-400 rounded-lg px-3 py-2 text-lg font-bold focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-center transition-all duration-200 shadow-sm hover:bg-blue-400 flex items-center justify-between"
                   style={{ width: '100px' }}
                 >
                   <span>{currentPersian.year}</span>
                   <svg className={`w-4 h-4 transition-transform duration-200 ${isYearDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                   </svg>
                 </button>
                 
                                   {isYearDropdownOpen && (
                    <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-2xl z-50" style={{ width: '350px' }}>
                      <div className="p-4">
                        <div className="text-sm font-bold text-gray-800 mb-3 text-center">انتخاب سال (1300-1406)</div>
                        <div className="grid grid-cols-6 gap-1 max-h-64 overflow-y-auto">
                          {Array.from({ length: 107 }, (_, i) => 1300 + i).map(year => (
                           <button
                             key={year}
                             onClick={() => {
                               const newDate = new Date(currentDate.getFullYear() + (year - currentPersian.year), currentDate.getMonth(), 1);
                               setCurrentDate(newDate);
                               setIsYearDropdownOpen(false);
                             }}
                                                           className={`
                                p-1 text-xs rounded-md transition-all duration-200 font-medium min-h-[32px] flex items-center justify-center
                                ${year === currentPersian.year 
                                  ? 'bg-blue-600 text-white shadow-lg transform scale-105' 
                                  : 'hover:bg-blue-100 text-gray-700 hover:text-blue-800 hover:shadow-md'
                                }
                              `}
                           >
                             {year}
                           </button>
                         ))}
                       </div>
                     </div>
                   </div>
                 )}
               </div>

              {/* Month Dropdown */}
              <div className="relative">
                <select
                  value={currentPersian.month}
                  onChange={(e) => {
                    const newMonth = parseInt(e.target.value);
                    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + (newMonth - currentPersian.month), 1);
                    setCurrentDate(newDate);
                  }}
                  className="bg-blue-500 text-white border border-blue-400 rounded-lg px-4 py-2 text-lg font-bold focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent appearance-none cursor-pointer hover:bg-blue-400 transition-all duration-200 shadow-sm"
                  style={{ minWidth: '120px', paddingRight: '2rem' }}
                >
                  {persianMonths.map((month, index) => (
                    <option key={index + 1} value={index + 1} className="bg-blue-600 text-white py-1">
                      {month}
                    </option>
                  ))}
                </select>
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Navigation Buttons - Removed */}
          </div>

          {/* Week days header */}
          <div className="grid grid-cols-7 gap-1 p-2 bg-gray-50 border-b border-gray-200">
            {persianWeekDays.map((day, index) => (
              <div key={index} className="text-center text-sm font-bold text-gray-700 py-3 px-1">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className="grid grid-cols-7 gap-1 p-3">
            {days.map((day, index) => (
              <button
                key={index}
                onClick={() => handleDateSelect(day)}
                disabled={!day}
                className={`
                  p-3 text-sm rounded-lg transition-all duration-200 font-medium min-h-[40px] flex items-center justify-center
                  ${!day ? 'invisible' : ''}
                  ${day && selectedDate && 
                    day === selectedDate.getDate() && 
                    currentDate.getMonth() === selectedDate.getMonth() && 
                    currentDate.getFullYear() === selectedDate.getFullYear()
                    ? 'bg-blue-600 text-white shadow-lg transform scale-105'
                    : 'hover:bg-blue-100 text-gray-700 hover:text-blue-800 hover:shadow-md'
                  }
                  ${day && new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString()
                    ? 'ring-2 ring-blue-400 bg-blue-50'
                    : ''
                  }
                `}
              >
                {day}
              </button>
            ))}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 p-3 bg-gray-50 rounded-b-lg">
            {selectedDate && (
              <div className="text-center text-sm text-gray-600">
                <div className="font-medium mb-2">تاریخ انتخاب شده:</div>
                <div className="bg-white p-2 rounded-lg border border-gray-200">
                  <div className="text-blue-600 font-bold">{formatPersianDate(selectedDate)}</div>
                  <div className="text-gray-500 text-xs mt-1">میلادی: {selectedDate.toLocaleDateString('en-CA')}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PersianCalendar;
