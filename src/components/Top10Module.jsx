import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Trash2,
  Image as ImageIcon,
  X,
  AlertCircle,
} from 'lucide-react';
import { GAMES_CATALOG } from '../data/catalog.js';
import ImageUploadField from './ImageUploadField.jsx';
import PaginationBar from './PaginationBar.jsx';
import {
  FigmaSearchIcon,
  FigmaPlusIcon,
  FigmaGripIcon,
  FigmaEmptyListIcon,
} from './FigmaIcons.jsx';

export function computeTop10Status(item, inactiveGameIds) {
  if (inactiveGameIds.includes(item.gameId)) return 'inactivo';
  if (!item.configured || !item.coverUrl) return 'pendiente';
  return 'configurado';
}

const STATUS_LABELS = {
  pendiente: 'Pendiente',
  configurado: 'Configurado',
  inactivo: 'Inactivo',
};

export default function Top10Module({
  items,
  onChange,
  onDeleteWithUndo,
  inactiveGameIds,
  isDirty,
  onSave,
  onCancel,
}) {
  const [provQuery, setProvQuery] = useState('');
  const [gameQuery, setGameQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [showCoversModal, setShowCoversModal] = useState(false);
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const provInputRef = useRef(null);

  const selectedIds = useMemo(() => new Set(items.map((i) => i.gameId)), [items]);

  // Doble filtro combinado (AND) en vivo sobre TODO el catálogo (independiente de la hoja)
  const availableGames = useMemo(() => {
    const pq = provQuery.trim().toLowerCase();
    const gq = gameQuery.trim().toLowerCase();
    return GAMES_CATALOG.filter((g) => {
      if (inactiveGameIds.includes(g.id)) return false;
      if (selectedIds.has(g.id)) return false;
      if (pq && !g.provider.toLowerCase().includes(pq)) return false;
      if (gq && !g.name.toLowerCase().includes(gq)) return false;
      return true;
    });
  }, [provQuery, gameQuery, selectedIds, inactiveGameIds]);

  const totalPages = Math.max(1, Math.ceil(availableGames.length / pageSize));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paginatedGames = useMemo(() => {
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    return availableGames.slice(start, start + pageSize);
  }, [availableGames, page, pageSize, totalPages]);

  const handleAdd = (game) => {
    if (items.length >= 20) return;
    onChange([
      ...items,
      {
        gameId: game.id,
        coverUrl: '',
        coverName: '',
        configured: false,
      },
    ]);
  };

  const handleRemove = (idx) => {
    const removed = items[idx];
    const game = GAMES_CATALOG.find((g) => g.id === removed.gameId);
    const next = items.filter((_, i) => i !== idx);
    onDeleteWithUndo(next, removed, idx, 'Juego eliminado', `Se quitó «${game?.name || 'el juego'}» del Top.`);
  };

  // Reordenar conserva siempre la portada ya cargada
  const handleDrop = (targetIdx) => {
    if (dragIndex === null || dragIndex === targetIdx) {
      setDragIndex(null);
      setDragOverIndex(null);
      return;
    }
    const next = [...items];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIdx, 0, moved);
    onChange(next);
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const hasPending = items.some(
    (item) => computeTop10Status(item, inactiveGameIds) === 'pendiente'
  );
  const activeConfiguredCount = items.filter(
    (item) => computeTop10Status(item, inactiveGameIds) === 'configurado'
  ).length;
  const belowMin = items.length > 0 && items.length < 3;
  const canSave = isDirty && !hasPending && !belowMin;

  return (
    <div className="module-fill">
      <div className="module-subheader">
        <h2>Juegos del Top {items.length >= 3 ? items.length : ''}</h2>
      </div>

      <div className="transfer-grid">
        {/* Izquierda: Juegos disponibles */}
        <div className="col-panel left">
          <div className="col-panel-header">
            <span className="col-title">Juegos disponibles</span>
            <div className="search-bar">
              <div className="search-input-wrap">
                <FigmaSearchIcon size={15} />
                <input
                  ref={provInputRef}
                  type="text"
                  className="search-input"
                  placeholder="Buscar proveedor"
                  value={provQuery}
                  onChange={(e) => {
                    setProvQuery(e.target.value);
                    setPage(1);
                  }}
                />
                {provQuery && (
                  <button
                    type="button"
                    className="search-clear-btn"
                    onClick={() => {
                      setProvQuery('');
                      setPage(1);
                    }}
                    aria-label="Limpiar proveedor"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
              <div className="search-input-wrap">
                <FigmaSearchIcon size={15} />
                <input
                  type="text"
                  className="search-input"
                  placeholder="Buscar juego"
                  value={gameQuery}
                  onChange={(e) => {
                    setGameQuery(e.target.value);
                    setPage(1);
                  }}
                />
                {gameQuery && (
                  <button
                    type="button"
                    className="search-clear-btn"
                    onClick={() => {
                      setGameQuery('');
                      setPage(1);
                    }}
                    aria-label="Limpiar juego"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
              <button
                type="button"
                className="search-submit-btn"
                onClick={() => provInputRef.current?.focus()}
                title="Buscar"
              >
                <FigmaSearchIcon size={17} />
              </button>
            </div>
          </div>

          <div className="col-list">
            {availableGames.length === 0 ? (
              <div className="empty-state">
                <FigmaSearchIcon size={32} />
                <h4>No se encontraron juegos disponibles</h4>
                <p>Prueba con otro proveedor o verifica si ya fueron agregados.</p>
              </div>
            ) : (
              paginatedGames.map((game) => (
                <div key={game.id} className="available-row">
                  <div className="row-main">
                    <img src={game.thumb} alt={game.name} className="game-thumb-box" />
                    <div className="row-text">
                      <span className="row-title">{game.name}</span>
                      <span className="row-sub">
                        {game.provider} · {game.vertical}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-add-pill"
                    disabled={items.length >= 20}
                    title={items.length >= 20 ? 'Límite máximo de 20 juegos alcanzado' : 'Agregar al Top'}
                    onClick={() => handleAdd(game)}
                  >
                    <FigmaPlusIcon size={11} />
                    Agregar
                  </button>
                </div>
              ))
            )}
          </div>

          <PaginationBar
            totalItems={availableGames.length}
            page={page}
            pageSize={pageSize}
            onChangePage={setPage}
            onChangePageSize={setPageSize}
            itemLabel="juegos"
          />
        </div>

        {/* Derecha: Juegos seleccionados */}
        <div className="col-panel right">
          <div className="col-panel-header">
            <span className="col-title">
              Juegos seleccionados
              <span className="count-chip">{items.length}/20</span>
            </span>
            <button
              type="button"
              className="btn-secondary-gray"
              disabled={items.length === 0}
              onClick={() => setShowCoversModal(true)}
            >
              <ImageIcon size={14} />
              Cargar portadas
            </button>
          </div>

          <div className="col-list">
            {items.length === 0 ? (
              <div className="empty-state">
                <FigmaEmptyListIcon size={44} />
                <h4>Aún no hay juegos seleccionados</h4>
                <p>Pulsa Agregar para incluir un juego.</p>
              </div>
            ) : (
              items.map((item, idx) => {
                const game = GAMES_CATALOG.find((g) => g.id === item.gameId);
                const status = computeTop10Status(item, inactiveGameIds);

                return (
                  <div
                    key={item.gameId}
                    draggable
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverIndex(idx);
                    }}
                    onDragLeave={() => setDragOverIndex(null)}
                    onDrop={() => handleDrop(idx)}
                    onDragEnd={() => {
                      setDragIndex(null);
                      setDragOverIndex(null);
                    }}
                    className={`selected-row ${dragIndex === idx ? 'dragging' : ''} ${
                      dragOverIndex === idx && dragIndex !== idx ? 'drag-over' : ''
                    } ${status === 'inactivo' ? 'dimmed' : ''}`}
                  >
                    <div className="row-main">
                      <span className="drag-handle" title="Arrastra para reordenar">
                        <FigmaGripIcon size={15} />
                      </span>
                      <span className="rank-num">{idx + 1}</span>
                      <img src={game?.thumb} alt={game?.name} className="game-thumb-box" />
                      <div className="row-text">
                        <span className="row-title">{game?.name}</span>
                        <span className="row-sub">{game?.provider}</span>
                      </div>
                    </div>

                    <div className="row-actions">
                      <span className={`status-badge ${status}`}>{STATUS_LABELS[status]}</span>
                      <button
                        type="button"
                        className="icon-action-btn danger"
                        title="Quitar del Top"
                        onClick={() => handleRemove(idx)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="bo-footer">
        {belowMin ? (
          <span className="bo-footer-hint warn">
            <AlertCircle size={14} />
            Agrega al menos 3 juegos para publicar el Top (actualmente tienes {items.length} de mínimo 3).
          </span>
        ) : hasPending ? (
          <span className="bo-footer-hint warn">
            <AlertCircle size={14} />
            Usa «Cargar portadas» para completar los juegos en estado Pendiente.
          </span>
        ) : (
          <span />
        )}
        <div className="bo-footer-btns">
          <button type="button" className="btn-outline-pink" onClick={onCancel}>
            Cancelar
          </button>
          <button type="button" className="btn-solid-pink" disabled={!canSave} onClick={onSave}>
            Guardar cambios
          </button>
        </div>
      </div>

      {showCoversModal && (
        <Top10CoversModal
          items={items}
          onClose={() => setShowCoversModal(false)}
          onSave={(updatedItems) => {
            onChange(updatedItems);
            setShowCoversModal(false);
          }}
        />
      )}
    </div>
  );
}

function Top10CoversModal({ items, onClose, onSave }) {
  const [draft, setDraft] = useState(items.map((i) => ({ ...i })));

  const handleUpdateSlot = (idx, { url, name }) => {
    const next = [...draft];
    next[idx] = {
      ...next[idx],
      coverUrl: url,
      coverName: name,
      configured: Boolean(url),
    };
    setDraft(next);
  };

  const handleFillAllMissing = () => {
    setDraft(
      draft.map((item) => {
        if (item.coverUrl) return item;
        const g = GAMES_CATALOG.find((x) => x.id === item.gameId);
        return {
          ...item,
          coverUrl: g?.defaultPortrait || '',
          coverName: `${item.gameId}-360x500.png`,
          configured: true,
        };
      })
    );
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Configuración de portadas del Top {draft.length}</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" className="btn-secondary-gray" onClick={handleFillAllMissing}>
              Completar faltantes
            </button>
            <button type="button" className="icon-close-btn" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="modal-body">
          <div className="top10-covers-grid">
            {draft.map((item, idx) => {
              const game = GAMES_CATALOG.find((g) => g.id === item.gameId);
              return (
                <div key={item.gameId} className="top10-cover-slot">
                  <div className="top10-slot-title">
                    {idx + 1}. {game?.name}
                  </div>
                  <div className="top10-slot-prov">{game?.provider}</div>
                  <ImageUploadField
                    compact
                    hideSampleLink
                    hideMetaText
                    reqWidth={360}
                    reqHeight={500}
                    valueUrl={item.coverUrl}
                    valueName={item.coverName}
                    sampleTitle={game?.name || 'JUEGO'}
                    sampleSubtitle="360×500 px"
                    onChange={(res) => handleUpdateSlot(idx, res)}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-outline-pink" onClick={onClose}>
            Cancelar
          </button>
          <button type="button" className="btn-solid-pink" onClick={() => onSave(draft)}>
            Guardar cambios
          </button>
        </div>
      </div>
    </div>
  );
}
