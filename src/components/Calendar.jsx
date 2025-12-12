import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import { format, subDays, subMonths } from 'date-fns';
import { FiCalendar, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import 'react-datepicker/dist/react-datepicker.css';
import './Calendar.css';

const Calendar = ({ dateRange, onDateRangeChange, className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleDateChange = (dates) => {
    const [start, end] = dates;
    onDateRangeChange({ start, end });
  };

  const quickRanges = [
    { label: 'Last 7 days', start: subDays(new Date(), 7), end: new Date() },
    { label: 'Last 30 days', start: subDays(new Date(), 30), end: new Date() },
    { label: 'Last 3 months', start: subMonths(new Date(), 3), end: new Date() },
    { label: 'Last 6 months', start: subMonths(new Date(), 6), end: new Date() }
  ];

  const handleQuickRange = (range) => {
    onDateRangeChange({ start: range.start, end: range.end });
    setIsOpen(false);
  };

  const formatDateRange = () => {
    if (!dateRange.start || !dateRange.end) return 'Select date range';
    return `${format(dateRange.start, 'MMM dd')} - ${format(dateRange.end, 'MMM dd, yyyy')}`;
  };

  return (
    <div className={`calendar-container ${className}`}>
      <button 
        className="calendar-trigger"
        onClick={() => setIsOpen(!isOpen)}
      >
        <FiCalendar className="calendar-icon" />
        <span className="calendar-text">{formatDateRange()}</span>
        <FiChevronRight className={`calendar-arrow ${isOpen ? 'open' : ''}`} />
      </button>

      {isOpen && (
        <div className="calendar-dropdown">
          <div className="calendar-quick-ranges">
            <h4>Quick Ranges</h4>
            {quickRanges.map((range, index) => (
              <button
                key={index}
                className="quick-range-btn"
                onClick={() => handleQuickRange(range)}
              >
                {range.label}
              </button>
            ))}
          </div>
          
          <div className="calendar-picker">
            <DatePicker
              selected={dateRange.start}
              onChange={handleDateChange}
              startDate={dateRange.start}
              endDate={dateRange.end}
              selectsRange
              inline
              monthsShown={2}
              showPopperArrow={false}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;
