import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Trash2,
  X,
  AlertCircle,
} from 'lucide-react';
import { PROVIDERS_CATALOG } from '../data/catalog.js';
import ImageUploadField from './ImageUploadField.jsx';
import PaginationBar from './PaginationBar.jsx';
import BoDropdown from './BoDropdown.jsx';
import BoDatePicker from './BoDatePicker.jsx';
import {
  FigmaSearchIcon,
  FigmaPlusIcon,
  FigmaGripIcon,
  FigmaSettingsIcon,
  FigmaEmptyListIcon,
} from './FigmaIcons.jsx';

export function computeProviderStatus(item, inactiveProviderIds, simulatedDate) {
  // Prioridad acordada: Inactivo > Vencido > Pendiente > Configurado
  if (inactiveProviderIds.includes(item.providerId)) {
    return 'inactivo';
  }
  if (!item.configured) {
    return 'pendiente';
  }
  if (item.periodType === 'dated' && item.endDate && item.endDate < simulatedDate) {
    return 'vencido';
  }
  return 'configurado';
}

const STATUS_LABELS = {
  pendiente: 'Pendiente',
  configurado: 'Configurado',
  vencido: 'Vencido',
  inactivo: 'Inactivo',
};

export default function TopProvidersModule({
  items,
  onChange,
  onDeleteWithUndo,
  inactiveProviderIds,
  simulatedDate,
  isDirty,
  onSave,
  onCancel,
}) {
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [editingIndex, setEditingIndex] = useState(null);
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const searchInputRef = useRef(null);

  const selectedIds = useMemo(() => new Set(items.map((i) => i.providerId)), [items]);

  // Filtra en tiempo real sobre TODO el catálogo activo (sin esperar Enter ni lupa)
  const availableProviders = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    return PROVIDERS_CATALOG.filter((p) => {
      if (inactiveProviderIds.includes(p.id)) return false;
      if (selectedIds.has(p.id)) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q);
    });
  }, [searchInput, selectedIds, inactiveProviderIds]);

  const totalPages = Math.max(1, Math.ceil(availableProviders.length / pageSize));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paginatedProviders = useMemo(() => {
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    return availableProviders.slice(start, start + pageSize);
  }, [availableProviders, page, pageSize, totalPages]);

  const handleSearchChange = (val) => {
    setSearchInput(val);
    setPage(1);
  };

  const handleAdd = (provider) => {
    const next = [
      ...items,
      {
        providerId: provider.id,
        coverUrl: '',
        coverName: '',
        coverDims: '300×400 px',
        periodType: 'none',
        startDate: '',
        endDate: '',
        redirectTo: '',
        configured: false,
      },
    ];
    onChange(next);
  };

  const handleRemove = (idx) => {
    const removed = items[idx];
    const provider = PROVIDERS_CATALOG.find((p) => p.id === removed.providerId);
    const next = items.filter((_, i) => i !== idx);
    onDeleteWithUndo(next, removed, idx, `Proveedor eliminado`, `Se quitó ${provider?.name || 'el proveedor'} de la lista de selecciones.`);
  };

  // Drag & drop reorder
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

  // Regla acordada: SOLO Pendiente bloquea Guardar cambios (Vencido e Inactivo NO bloquean)
  const hasPending = items.some(
    (item) => computeProviderStatus(item, inactiveProviderIds, simulatedDate) === 'pendiente'
  );
  const canSave = isDirty && !hasPending;

  return (
    <div className="module-fill">
      <div className="module-subheader">
        <h2>Proveedores del Home</h2>
      </div>

      <div className="transfer-grid">
        {/* Columna izquierda: Proveedores disponibles */}
        <div className="col-panel left">
          <div className="col-panel-header">
            <span className="col-title">Proveedores disponibles</span>
            <div className="search-bar">
              <div className="search-input-wrap">
                <FigmaSearchIcon size={16} />
                <input
                  ref={searchInputRef}
                  type="text"
                  className="search-input"
                  placeholder="Buscar proveedor"
                  value={searchInput}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
                {searchInput && (
                  <button
                    type="button"
                    className="search-clear-btn"
                    onClick={() => handleSearchChange('')}
                    aria-label="Limpiar búsqueda"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
              <button
                type="button"
                className="search-submit-btn"
                onClick={() => searchInputRef.current?.focus()}
                title="Buscar"
              >
                <FigmaSearchIcon size={17} />
              </button>
            </div>
          </div>

          <div className="col-list">
            {availableProviders.length === 0 ? (
              <div className="empty-state">
                <FigmaSearchIcon size={32} />
                <h4>No se encontraron proveedores disponibles</h4>
                <p>
                  {searchInput.trim()
                    ? 'Verifica el nombre o si el proveedor ya fue agregado a seleccionados.'
                    : 'Todos los proveedores activos ya están seleccionados.'}
                </p>
              </div>
            ) : (
              paginatedProviders.map((prov) => (
                <div key={prov.id} className="available-row">
                  <div className="row-main">
                    <img src={prov.logo} alt={prov.name} className="provider-logo-box" />
                    <div className="row-text">
                      <span className="row-title">{prov.name}</span>
                      <span className="row-sub">{prov.activeVerticals.join(' · ')}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-add-pill"
                    onClick={() => handleAdd(prov)}
                  >
                    <FigmaPlusIcon size={11} />
                    Agregar
                  </button>
                </div>
              ))
            )}
          </div>

          <PaginationBar
            totalItems={availableProviders.length}
            page={page}
            pageSize={pageSize}
            onChangePage={setPage}
            onChangePageSize={setPageSize}
            itemLabel="proveedores"
          />
        </div>

        {/* Columna derecha: Proveedores seleccionados */}
        <div className="col-panel right">
          <div className="col-panel-header">
            <span className="col-title">
              Proveedores seleccionados
              <span className="count-chip">{items.length}</span>
            </span>
          </div>

          <div className="col-list">
            {items.length === 0 ? (
              <div className="empty-state">
                <FigmaEmptyListIcon size={44} />
                <h4>Aún no hay proveedores seleccionados</h4>
                <p>Pulsa Agregar para incluir un proveedor.</p>
              </div>
            ) : (
              items.map((item, idx) => {
                const prov = PROVIDERS_CATALOG.find((p) => p.id === item.providerId);
                const status = computeProviderStatus(item, inactiveProviderIds, simulatedDate);
                const isDimmed = status === 'inactivo' || status === 'vencido';

                return (
                  <div
                    key={item.providerId}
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
                    } ${isDimmed ? 'dimmed' : ''}`}
                  >
                    <div className="row-main">
                      <span className="drag-handle" title="Arrastra para reordenar">
                        <FigmaGripIcon size={15} />
                      </span>
                      <span className="rank-num">{idx + 1}</span>
                      <img src={prov?.logo} alt={prov?.name} className="provider-logo-box" />
                      <div className="row-text">
                        <span className="row-title">{prov?.name}</span>
                        {item.redirectTo && (
                          <span className="row-sub">
                            Redirige a: {item.redirectTo}
                            {item.periodType === 'dated' && item.endDate
                              ? ` · Hasta ${item.endDate}`
                              : ''}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="row-actions">
                      <span
                        className={`status-badge ${status}`}
                        title={
                          status === 'vencido'
                            ? 'La fecha de vigencia configurada ha finalizado.'
                            : status === 'inactivo'
                            ? 'Deshabilitado desde su configuración de origen.'
                            : status === 'pendiente'
                            ? 'Falta completar portada y redirección.'
                            : 'Activo y visible en el Home.'
                        }
                      >
                        {STATUS_LABELS[status]}
                      </span>
                      <button
                        type="button"
                        className="icon-action-btn"
                        title="Configurar proveedor"
                        onClick={() => setEditingIndex(idx)}
                      >
                        <FigmaSettingsIcon size={17} />
                      </button>
                      <button
                        type="button"
                        className="icon-action-btn danger"
                        title="Quitar de seleccionados"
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

      {/* Footer Cancelar / Guardar cambios (limpio: solo muestra aviso si hay Pendientes que bloquean guardar) */}
      <div className="bo-footer">
        {hasPending ? (
          <span className="bo-footer-hint warn">
            <AlertCircle size={14} />
            Configura todos los proveedores en estado «Pendiente» para habilitar Guardar cambios.
          </span>
        ) : (
          <span />
        )}
        <div className="bo-footer-btns">
          <button type="button" className="btn-outline-pink" onClick={onCancel}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn-solid-pink"
            disabled={!canSave}
            onClick={onSave}
          >
            Guardar cambios
          </button>
        </div>
      </div>

      {/* Modal Configuración de proveedor */}
      {editingIndex !== null && items[editingIndex] && (
        <ProviderConfigModal
          item={items[editingIndex]}
          position={editingIndex + 1}
          onClose={() => setEditingIndex(null)}
          onSave={(updatedItem) => {
            const next = [...items];
            next[editingIndex] = updatedItem;
            onChange(next);
            setEditingIndex(null);
          }}
        />
      )}
    </div>
  );
}

function ProviderConfigModal({ item, position, onClose, onSave }) {
  const provider = PROVIDERS_CATALOG.find((p) => p.id === item.providerId);
  const [coverUrl, setCoverUrl] = useState(item.coverUrl || '');
  const [coverName, setCoverName] = useState(item.coverName || '');
  const [periodType, setPeriodType] = useState(item.periodType || 'none');
  const [startDate, setStartDate] = useState(item.startDate || '');
  const [endDate, setEndDate] = useState(item.endDate || '');
  const [redirectTo, setRedirectTo] = useState(item.redirectTo || '');

  const datesInvalid =
    periodType === 'dated' &&
    (!startDate || !endDate || endDate < startDate);

  const canSaveModal = Boolean(coverUrl && redirectTo && !datesInvalid);

  const handleConfirm = () => {
    if (!canSaveModal) return;
    onSave({
      ...item,
      coverUrl,
      coverName,
      coverDims: '300×400 px',
      periodType,
      startDate: periodType === 'dated' ? startDate : '',
      endDate: periodType === 'dated' ? endDate : '',
      redirectTo,
      configured: true,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Configuración de proveedor</h3>
          <button type="button" className="icon-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="provider-modal-hero">
            <img src={provider?.logo} alt={provider?.name} className="provider-logo-box" />
            <div>
              <div style={{ fontWeight: 700, fontSize: 14.5 }}>{provider?.name}</div>
              <div style={{ fontSize: 12, color: '#6b7280' }}>Posición {position}</div>
            </div>
          </div>

          <div className="provider-modal-grid">
            <ImageUploadField
              label="Imagen de portada"
              required
              reqWidth={300}
              reqHeight={400}
              valueUrl={coverUrl}
              valueName={coverName}
              sampleTitle={provider?.name || 'PROVEEDOR'}
              sampleSubtitle="300×400 px"
              sampleAssetUrl={provider?.defaultCover}
              onChange={({ url, name }) => {
                setCoverUrl(url);
                setCoverName(name);
              }}
            />

            <div className="form-stack">
              <div>
                <label className="field-label">Periodo de visualización</label>
                <BoDropdown
                  value={periodType}
                  onChange={(val) => setPeriodType(val)}
                  options={[
                    { value: 'none', label: 'Sin fecha de vencimiento' },
                    { value: 'dated', label: 'Con fecha de vencimiento' },
                  ]}
                />
              </div>

              <div className="form-row-2">
                <div>
                  <label className="field-label">
                    Fecha de inicio {periodType === 'dated' && <span className="req-star">*</span>}
                  </label>
                  <BoDatePicker
                    disabled={periodType !== 'dated'}
                    value={startDate}
                    onChange={(val) => setStartDate(val)}
                  />
                </div>
                <div>
                  <label className="field-label">
                    Fecha final {periodType === 'dated' && <span className="req-star">*</span>}
                  </label>
                  <BoDatePicker
                    disabled={periodType !== 'dated'}
                    value={endDate}
                    min={startDate || ''}
                    onChange={(val) => setEndDate(val)}
                  />
                </div>
              </div>

              {periodType === 'dated' && startDate && endDate && endDate < startDate && (
                <div className="upload-error-msg">
                  La fecha final debe ser posterior o igual a la fecha de inicio.
                </div>
              )}

              <div>
                <label className="field-label">
                  Redirigir a <span className="req-star">*</span>
                </label>
                <BoDropdown
                  value={redirectTo}
                  onChange={(val) => setRedirectTo(val)}
                  placeholder="Seleccionar"
                  options={(provider?.activeVerticals || []).map((vert) => ({
                    value: vert,
                    label: vert,
                  }))}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-outline-pink" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn-solid-pink"
            disabled={!canSaveModal}
            onClick={handleConfirm}
          >
            Guardar cambios
          </button>
        </div>
      </div>
    </div>
  );
}
