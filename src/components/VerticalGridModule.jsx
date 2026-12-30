import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Trash2,
  AlertTriangle,
  X,
} from 'lucide-react';
import { GAMES_CATALOG } from '../data/catalog.js';
import PaginationBar from './PaginationBar.jsx';
import {
  FigmaSearchIcon,
  FigmaPlusIcon,
  FigmaGripIcon,
  FigmaEmptyListIcon,
} from './FigmaIcons.jsx';

export default function VerticalGridModule({
  verticalName,
  heading,
  maxItems = 12,
  gameIds,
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
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const provInputRef = useRef(null);

  const selectedSet = useMemo(() => new Set(gameIds), [gameIds]);

  // Doble filtro combinado (AND) en vivo sobre toda la vertical (independiente de la hoja)
  const availableGames = useMemo(() => {
    const pq = provQuery.trim().toLowerCase();
    const gq = gameQuery.trim().toLowerCase();
    return GAMES_CATALOG.filter((g) => {
      if (g.vertical !== verticalName) return false;
      if (inactiveGameIds.includes(g.id)) return false;
      if (selectedSet.has(g.id)) return false;
      if (pq && !g.provider.toLowerCase().includes(pq)) return false;
      if (gq && !g.name.toLowerCase().includes(gq)) return false;
      return true;
    });
  }, [verticalName, provQuery, gameQuery, selectedSet, inactiveGameIds]);

  const totalPages = Math.max(1, Math.ceil(availableGames.length / pageSize));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paginatedGames = useMemo(() => {
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    return availableGames.slice(start, start + pageSize);
  }, [availableGames, page, pageSize, totalPages]);

  const handleAdd = (gameId) => {
    if (gameIds.length >= maxItems) return;
    onChange([...gameIds, gameId]);
  };

  const handleRemove = (idx) => {
    const removedId = gameIds[idx];
    const game = GAMES_CATALOG.find((g) => g.id === removedId);
    const next = gameIds.filter((_, i) => i !== idx);
    onDeleteWithUndo(next, removedId, idx, 'Juego eliminado', `Se quitó «${game?.name || 'el juego'}» de ${verticalName}.`);
  };

  const handleDrop = (targetIdx) => {
    if (dragIndex === null || dragIndex === targetIdx) {
      setDragIndex(null);
      setDragOverIndex(null);
      return;
    }
    const next = [...gameIds];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIdx, 0, moved);
    onChange(next);
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const activeCount = gameIds.filter((id) => !inactiveGameIds.includes(id)).length;
  const notMultipleOf4 = activeCount > 0 && activeCount % 4 !== 0;

  return (
    <div className="module-fill">
      <div className="module-subheader">
        <h2>{heading}</h2>
      </div>

      <div className="transfer-grid">
        {/* Izquierda */}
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
                <h4>Encuentra un juego para {verticalName}</h4>
                <p>No quedan juegos disponibles con este filtro (verifica si ya fueron agregados).</p>
              </div>
            ) : (
              paginatedGames.map((game) => (
                <div key={game.id} className="available-row">
                  <div className="row-main">
                    <img src={game.thumb} alt={game.name} className="game-thumb-box" />
                    <div className="row-text">
                      <span className="row-title">{game.name}</span>
                      <span className="row-sub">{game.provider}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-add-pill"
                    disabled={gameIds.length >= maxItems}
                    onClick={() => handleAdd(game.id)}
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

        {/* Derecha */}
        <div className="col-panel right">
          <div className="col-panel-header">
            <span className="col-title">
              Juegos seleccionados
              <span className="count-chip">
                {gameIds.length}/{maxItems}
              </span>
            </span>
          </div>

          <div className="col-list">
            {gameIds.length === 0 ? (
              <div className="empty-state">
                <FigmaEmptyListIcon size={44} />
                <h4>Aún no hay juegos seleccionados</h4>
                <p>Pulsa Agregar para incluir juegos de {verticalName}.</p>
              </div>
            ) : (
              gameIds.map((gid, idx) => {
                const game = GAMES_CATALOG.find((g) => g.id === gid);
                const isInactive = inactiveGameIds.includes(gid);

                return (
                  <div
                    key={gid}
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
                    } ${isInactive ? 'dimmed' : ''}`}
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
                      {isInactive && <span className="status-badge inactivo">Inactivo</span>}
                      <button
                        type="button"
                        className="icon-action-btn danger"
                        title="Quitar juego"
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
        {notMultipleOf4 ? (
          <span className="bo-footer-hint warn">
            <AlertTriangle size={14} />
            Tienes {activeCount} juegos activos: usa múltiplos de 4 (4, 8 o 12) para evitar huecos en la última fila del Home.
          </span>
        ) : (
          <span />
        )}
        <div className="bo-footer-btns">
          <button type="button" className="btn-outline-pink" onClick={onCancel}>
            Cancelar
          </button>
          <button type="button" className="btn-solid-pink" disabled={!isDirty} onClick={onSave}>
            Guardar cambios
          </button>
        </div>
      </div>
    </div>
  );
}
