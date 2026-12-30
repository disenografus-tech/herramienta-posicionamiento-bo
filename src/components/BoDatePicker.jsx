import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FigmaCalendarIcon } from './FigmaIcons.jsx';

const MONTHS_ES = [
  'ENERO',
  'FEBRERO',
  'MARZO',
  'ABRIL',
  'MAYO',
  'JUNIO',
  'JULIO',
  'AGOSTO',
  'SEPTIEMBRE',
  'OCTUBRE',
  'NOVIEMBRE',
  'DICIEMBRE',
];

const WEEKDAYS_ES = ['LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB', 'DOM'];

function parseIso(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return { year: y, month: m - 1, day: d };
}

function toIso(year, month, day) {
  const mm = String(month + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function formatDisplay(iso) {
  const p = parseIso(iso);
  if (!p) return '';
  return `${String(p.day).padStart(2, '0')}/${String(p.month + 1).padStart(2, '0')}/${p.year}`;
}

/**
 * Selector de fecha 1:1 fiel al Figma de Kristell (node 541:6338):
 * - Formato dd/mm/aaaa + ícono calendario a la derecha
 * - Popover blanco redondeado (Portal para sobresalir del modal sin cortarse)
 * - Cabecera < MES AÑO > en mayúsculas, semana LUN..DOM y círculo seleccionado #FF0090
 */
export default function BoDatePicker({
  value = '',
  onChange,
  disabled = false,
  min = '',
  placeholder = 'dd/mm/aaaa',
  allowClear = false,
}) {
  const parsed = parseIso(value);
  const now = new Date();
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(parsed ? parsed.year : now.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed ? parsed.month : now.getMonth());
  const [popStyle, setPopStyle] = useState(null);

  const triggerRef = useRef(null);
  const popRef = useRef(null);

  useEffect(() => {
    const p = parseIso(value);
    if (p) {
      setViewYear(p.year);
      setViewMonth(p.month);
    }
  }, [value, open]);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const popW = 276;
    const popH = 308;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < popH && rect.top > spaceBelow;
    let left = rect.left;
    if (left + popW > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - popW - 12);
    }

    setPopStyle({
      position: 'fixed',
      left,
      width: popW,
      ...(openUp
        ? { bottom: window.innerHeight - rect.top + 6 }
        : { top: rect.bottom + 6 }),
      zIndex: 9999,
    });
  };

  useLayoutEffect(() => {
    if (open) updatePosition();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (triggerRef.current?.contains(e.target) || popRef.current?.contains(e.target)) {
        return;
      }
      setOpen(false);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  // Días del mes empezando en Lunes (LUN=0 .. DOM=6)
  const firstDayJs = new Date(viewYear, viewMonth, 1).getDay(); // 0=Dom..6=Sab
  const startOffset = (firstDayJs + 6) % 7; // 0=Lun..6=Dom
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(d);
  }

  const todayIso = toIso(now.getFullYear(), now.getMonth(), now.getDate());
  const displayValue = formatDisplay(value);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        className={`bo-date-trigger ${open ? 'open' : ''} ${disabled ? 'disabled' : ''}`}
        onClick={() => !disabled && setOpen((v) => !v)}
      >
        <span className={displayValue ? 'bo-date-text' : 'bo-date-placeholder'}>
          {displayValue || placeholder}
        </span>
        <FigmaCalendarIcon size={15} className="bo-date-icon" />
      </button>

      {open &&
        popStyle &&
        createPortal(
          <div ref={popRef} className="bo-cal-popover" style={popStyle}>
            <div className="bo-cal-header">
              <button
                type="button"
                className="bo-cal-nav-btn"
                onClick={prevMonth}
                aria-label="Mes anterior"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="bo-cal-month-label">
                {MONTHS_ES[viewMonth]} {viewYear}
              </span>
              <button
                type="button"
                className="bo-cal-nav-btn"
                onClick={nextMonth}
                aria-label="Mes siguiente"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="bo-cal-weekdays">
              {WEEKDAYS_ES.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </div>

            <div className="bo-cal-grid">
              {cells.map((day, idx) => {
                if (day === null) {
                  return <span key={`empty-${idx}`} className="bo-cal-empty" />;
                }
                const iso = toIso(viewYear, viewMonth, day);
                const isSelected = iso === value;
                const isToday = iso === todayIso;
                const isDisabled = Boolean(min && iso < min);

                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={isDisabled}
                    className={`bo-cal-day ${isSelected ? 'selected' : ''} ${
                      isToday && !isSelected ? 'today' : ''
                    }`}
                    onClick={() => {
                      onChange(iso);
                      setOpen(false);
                    }}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {allowClear && value && (
              <div className="bo-cal-footer">
                <button
                  type="button"
                  className="bo-cal-clear-btn"
                  onClick={() => {
                    onChange('');
                    setOpen(false);
                  }}
                >
                  Limpiar fecha
                </button>
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  );
}
