import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import BoDropdown from './BoDropdown.jsx';

const PAGE_SIZE_OPTIONS = [8, 15, 25, 50];

export default function PaginationBar({
  totalItems,
  page,
  pageSize,
  onChangePage,
  onChangePageSize,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  return (
    <div className="bo-pagination-bar">
      <div className="bo-pagination-info">
        {totalItems === 0 ? (
          <span>0 resultados</span>
        ) : (
          <span>
            <strong>
              {start}–{end}
            </strong>{' '}
            de <strong>{totalItems}</strong>
          </span>
        )}
      </div>

      <div className="bo-pagination-controls">
        <div className="bo-page-size-wrap" title="Filas por página">
          <BoDropdown
            compact
            minWidth={56}
            value={pageSize}
            onChange={(val) => {
              onChangePageSize(Number(val));
              onChangePage(1);
            }}
            options={PAGE_SIZE_OPTIONS.map((opt) => ({
              value: opt,
              label: String(opt),
            }))}
          />
          <span className="bo-page-size-suffix">/ pág</span>
        </div>

        <div className="bo-page-nav">
          <button
            type="button"
            className="bo-page-btn icon-only"
            disabled={safePage <= 1}
            onClick={() => onChangePage(safePage - 1)}
            aria-label="Página anterior"
            title="Página anterior"
          >
            <ChevronLeft size={15} />
          </button>
          <span className="bo-page-indicator">
            {safePage} / {totalPages}
          </span>
          <button
            type="button"
            className="bo-page-btn icon-only"
            disabled={safePage >= totalPages}
            onClick={() => onChangePage(safePage + 1)}
            aria-label="Página siguiente"
            title="Página siguiente"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
