import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';

/**
 * Dropdown 1:1 fiel al Figma de Kristell:
 * - Borde #F4028C + chevron rosa rotado al abrir
 * - Lista flotante blanca con sombra suave (usa Portal para no cortarse dentro de modales)
 * - Soporte de íconos por opción (ej. Web / Mobile) y modo compacto (paginación)
 */
export default function BoDropdown({
  value,
  options = [], // [{ value, label, icon?: ReactNode }]
  onChange,
  placeholder = 'Seleccionar',
  compact = false,
  disabled = false,
  minWidth,
}) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const selected = options.find((o) => String(o.value) === String(value));

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const estimatedHeight = Math.min(options.length * (compact ? 34 : 42) + 12, 290);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estimatedHeight && rect.top > spaceBelow;

    setMenuStyle({
      position: 'fixed',
      left: rect.left,
      width: Math.max(rect.width, compact ? 74 : 150),
      ...(openUp
        ? { bottom: window.innerHeight - rect.top + 4 }
        : { top: rect.bottom + 4 }),
      zIndex: 9999,
    });
  };

  useLayoutEffect(() => {
    if (open) {
      updatePosition();
    }
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };
    const handleScrollOrResize = () => updatePosition();
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        className={`bo-dd-trigger ${open ? 'open' : ''} ${compact ? 'compact' : ''}`}
        style={minWidth ? { minWidth } : undefined}
        onClick={() => !disabled && setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className={`bo-dd-value ${!selected ? 'placeholder' : ''}`}>
          {selected?.icon && <span className="bo-dd-icon">{selected.icon}</span>}
          <span>{selected ? selected.label : placeholder}</span>
        </span>
        <ChevronDown size={compact ? 14 : 18} className="bo-dd-chevron" />
      </button>

      {open &&
        menuStyle &&
        createPortal(
          <div
            ref={menuRef}
            className={`bo-dd-menu ${compact ? 'compact' : ''}`}
            style={menuStyle}
            role="listbox"
          >
            {options.map((opt) => {
              const isSelected = String(opt.value) === String(value);
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`bo-dd-option ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                >
                  {opt.icon && <span className="bo-dd-icon">{opt.icon}</span>}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
}
