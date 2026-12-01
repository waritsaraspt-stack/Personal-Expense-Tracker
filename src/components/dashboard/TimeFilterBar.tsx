import React, { useRef } from 'react';
import { Calendar, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useWalletStore } from '../../store/useWalletStore';
import { TimeFilterMode } from '../../types';
import { formatPeriodLabel, isCurrentPeriod } from '../../utils/dateRange';

const MODE_OPTIONS: { mode: TimeFilterMode; label: string }[] = [
  { mode: 'day', label: 'รายวัน' },
  { mode: 'week', label: 'รายสัปดาห์' },
  { mode: 'month', label: 'รายเดือน' },
  { mode: 'year', label: 'รายปี' }
];

export const TimeFilterBar: React.FC = () => {
  const dateInputRef = useRef<HTMLInputElement | null>(null);
  const timeFilterMode = useWalletStore((s) => s.timeFilterMode);
  const selectedDate = useWalletStore((s) => s.selectedDate);
  const setTimeFilterMode = useWalletStore((s) => s.setTimeFilterMode);
  const setSelectedDate = useWalletStore((s) => s.setSelectedDate);
  const stepTimePeriod = useWalletStore((s) => s.stepTimePeriod);
  const resetTimeToToday = useWalletStore((s) => s.resetTimeToToday);
  const activeWallet = useWalletStore((s) => s.getActiveWallet());

  const accentColor = activeWallet?.color || 'var(--primary)';
  const periodLabel = formatPeriodLabel(timeFilterMode, selectedDate);
  const isNow = isCurrentPeriod(timeFilterMode, selectedDate);

  const handleOpenDatePicker = () => {
    const input = dateInputRef.current;
    if (!input) return;
    if (typeof input.showPicker === 'function') {
      try {
        input.showPicker();
        return;
      } catch {
        // fallback to focus/click
      }
    }
    input.focus();
    input.click();
  };

  return (
    <div className="time-filter-bar" aria-label="ตัวกรองช่วงเวลา">
      {/* Row 1: 4 Segmented Pill Tabs */}
      <div className="time-tabs-row" role="tablist" aria-label="โหมดช่วงเวลา">
        {MODE_OPTIONS.map((opt) => {
          const isActive = timeFilterMode === opt.mode;
          return (
            <button
              key={opt.mode}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`time-tab-pill ${isActive ? 'active' : ''}`}
              onClick={() => setTimeFilterMode(opt.mode)}
              style={
                isActive
                  ? {
                      backgroundColor: accentColor,
                      color: '#ffffff',
                      boxShadow: `0 4px 12px ${accentColor}40`
                    }
                  : undefined
              }
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Row 2: Period Stepper (< Label >) + optional Today shortcut */}
      <div className="time-stepper-row">
        <button
          type="button"
          className="time-step-btn"
          onClick={() => stepTimePeriod(-1)}
          aria-label="ช่วงเวลาก่อนหน้า"
          title="ช่วงเวลาก่อนหน้า"
        >
          <ChevronLeft size={18} />
        </button>

        <div className="time-period-center">
          <button
            type="button"
            className="time-period-label-btn"
            onClick={handleOpenDatePicker}
            title="คลิกเพื่อเลือกวันที่จากปฏิทิน"
          >
            <Calendar size={14} color={accentColor} />
            <span>{periodLabel}</span>
          </button>

          <input
            ref={dateInputRef}
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            aria-label="เลือกวันที่อ้างอิง"
            className="time-hidden-date-input"
          />

          {!isNow && (
            <button
              type="button"
              className="time-today-chip"
              onClick={resetTimeToToday}
              style={{ color: accentColor, borderColor: `${accentColor}40`, backgroundColor: `${accentColor}14` }}
            >
              <RotateCcw size={11} />
              <span>ปัจจุบัน</span>
            </button>
          )}
        </div>

        <button
          type="button"
          className="time-step-btn"
          onClick={() => stepTimePeriod(1)}
          aria-label="ช่วงเวลาถัดไป"
          title="ช่วงเวลาถัดไป"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
};
