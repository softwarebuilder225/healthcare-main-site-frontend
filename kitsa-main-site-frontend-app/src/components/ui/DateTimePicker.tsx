import React, { useState, useRef, useEffect } from "react";
import { CalendarOutlined } from "@ant-design/icons";
import { format } from "date-fns";

interface DateTimePickerProps {
  value?: string;
  onChange?: (date: string) => void;
  minDate?: string;
  maxDate?: string;
  placeholder?: string;
  className?: string;
  dateOnly?: boolean;
}

export default function DateTimePicker({
  value,
  onChange,
  minDate,
  maxDate,
  placeholder = "MM/DD/YYYY",
  className = "",
  dateOnly = false,
}: DateTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(
    value ? new Date(value) : null
  );
  const [selectedTime, setSelectedTime] = useState<string>(
    value && !dateOnly ? format(new Date(value), "HH:mm") : "00:00"
  );
  const [currentMonth, setCurrentMonth] = useState<Date>(
    selectedDate || new Date()
  );
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value) {
      const date = new Date(value);
      setSelectedDate(date);
      if (!dateOnly) {
        setSelectedTime(format(date, "HH:mm"));
      }
      setCurrentMonth(date);
    }
  }, [value, dateOnly]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target as Node)
      ) {
        // Trigger onChange when clicking outside
        if (selectedDate) {
          if (dateOnly) {
            // For date-only mode, return date string in YYYY-MM-DD format
            const year = selectedDate.getFullYear();
            const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
            const day = String(selectedDate.getDate()).padStart(2, "0");
            onChange?.(`${year}-${month}-${day}`);
          } else if (selectedTime) {
            // For datetime mode, use selected time
            const [hours, minutes] = selectedTime.split(":");
            const finalDate = new Date(selectedDate);
            finalDate.setHours(parseInt(hours), parseInt(minutes));
            onChange?.(finalDate.toISOString());
          }
        }
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, selectedDate, selectedTime, onChange, dateOnly]);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const firstDayOfWeek = firstDay.getDay();

    const days = [];
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push(null);
    }
    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    // For date-only mode, trigger onChange immediately when date is selected
    if (dateOnly) {
      // Return date string in YYYY-MM-DD format
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      onChange?.(`${year}-${month}-${day}`);
      setIsOpen(false);
    }
  };

  const handleTimeChange = (time: string) => {
    setSelectedTime(time);
    // Trigger onChange immediately when time is changed
    // if (selectedDate) {
    //   const [hours, minutes] = time.split(":");
    //   const finalDate = new Date(selectedDate);
    //   finalDate.setHours(parseInt(hours), parseInt(minutes));
    //   onChange?.(finalDate.toISOString());
    // }
  };

  const isDateDisabled = (date: Date) => {
    if (minDate && date < new Date(minDate)) return true;
    if (maxDate && date > new Date(maxDate)) return true;
    return false;
  };

  const isDateSelected = (date: Date) => {
    return (
      selectedDate &&
      format(date, "yyyy-MM-dd") === format(selectedDate, "yyyy-MM-dd")
    );
  };

  const isToday = (date: Date) => {
    return format(date, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd");
  };

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentMonth((prev) => {
      const newMonth = new Date(prev);
      if (direction === "prev") {
        newMonth.setMonth(newMonth.getMonth() - 1);
      } else {
        newMonth.setMonth(newMonth.getMonth() + 1);
      }
      return newMonth;
    });
  };

  const days = getDaysInMonth(currentMonth);
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className={`relative ${className}`} ref={pickerRef}>
      <div
        className="flex items-center justify-between w-full px-3 py-2 border border-border rounded-lg bg-card cursor-pointer hover:border-foreground/30 focus:border-primary focus:ring-1 focus:ring-ring"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={selectedDate ? "text-foreground" : "text-muted-foreground"}>
          {selectedDate ? format(selectedDate, "MM/dd/yyyy") : placeholder}
        </span>
        <CalendarOutlined className="text-muted-foreground" />
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1 bg-card border border-border rounded-lg shadow-lg p-4 min-w-[280px]">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => navigateMonth("prev")}
              className="p-1 hover:bg-muted rounded"
            >
              ←
            </button>
            <span className="font-medium">
              {format(currentMonth, "MMMM yyyy")}
            </span>
            <button
              onClick={() => navigateMonth("next")}
              className="p-1 hover:bg-muted rounded"
            >
              →
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 mb-4">
            {weekDays.map((day) => (
              <div
                key={day}
                className="text-center text-xs font-medium text-muted-foreground py-1"
              >
                {day}
              </div>
            ))}
            {days.map((day, index) => (
              <div key={index} className="text-center">
                {day ? (
                  <button
                    onClick={() => handleDateSelect(day)}
                    disabled={isDateDisabled(day)}
                    className={`
                      w-8 h-8 text-sm rounded-full
                      ${
                        isDateSelected(day)
                          ? "bg-primary text-white"
                          : isToday(day)
                          ? "bg-muted text-foreground"
                          : "text-foreground hover:bg-muted"
                      }
                      ${
                        isDateDisabled(day)
                          ? "opacity-50 cursor-not-allowed"
                          : "cursor-pointer"
                      }
                    `}
                  >
                    {day.getDate()}
                  </button>
                ) : (
                  <div className="w-8 h-8" />
                )}
              </div>
            ))}
          </div>

          {/* Time Picker - Only show if not dateOnly */}
          {!dateOnly && (
            <div className="border-t pt-4">
              <label className="block text-sm font-medium text-foreground mb-2">
                Time
              </label>
              <input
                type="time"
                value={selectedTime}
                onChange={(e) => handleTimeChange(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:border-primary focus:ring-1 focus:ring-ring"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
