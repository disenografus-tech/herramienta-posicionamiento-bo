import React, { useState } from 'react';
import {
  Trash2,
  ChevronDown,
  ChevronUp,
  X,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { ALL_VERTICALS, PROVIDERS_CATALOG, GAMES_CATALOG } from '../data/catalog.js';
import ImageUploadField from './ImageUploadField.jsx';
import BoDropdown from './BoDropdown.jsx';
import BoDatePicker from './BoDatePicker.jsx';
import {
  FigmaGripIcon,
  FigmaEmptyListIcon,
  FigmaPlusIcon,
  FigmaSettingsIcon,
} from './FigmaIcons.jsx';

export function isBannerExpired(banner, simulatedDate) {
  return Boolean(banner.endDate && banner.endDate < simulatedDate);
}

export default function SeasonBannersModule({
  seasonConfig,
  onChangeConfig,
  onDeleteWithUndo,
  simulatedDate,
  isDirty,
  onSave,
  onCancel,
}) {
  const [expandedId, setExpandedId] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const banners = seasonConfig?.banners || [];
  const showTitle = seasonConfig?.showTitle ?? true;
  const sectionTitle = seasonConfig?.sectionTitle ?? 'Juegos Nuevos';
  const intervalSec = seasonConfig?.intervalSec ?? 8;

  const updateConfig = (patch) => {
    onChangeConfig({ ...seasonConfig, ...patch });
  };

  const handleToggleVisible = (idx) => {
    const next = [...banners];
    next[idx] = { ...next[idx], visible: !next[idx].visible };
    updateConfig({ banners: next });
  };

  const handleDelete = (idx) => {
    const removed = banners[idx];
    const next = banners.filter((_, i) => i !== idx);
    if (expandedId === removed.id) setExpandedId(null);
    onDeleteWithUndo(
      next,
      removed,
      idx,
      'Banner eliminado',
      `Se quitó «${removed.title}» del carrusel.`
    );
  };

  const handleUpdateBanner = (idx, updated) => {
    const next = [...banners];
    next[idx] = updated;
    updateConfig({ banners: next });
    setExpandedId(null);
  };

  const handleCreateBanner = (newBanner) => {
    updateConfig({ banners: [...banners, newBanner] });
    setShowCreateModal(false);
  };

  const handleDrop = (targetIdx) => {
    if (dragIndex === null || dragIndex === targetIdx) {
      setDragIndex(null);
      setDragOverIndex(null);
      return;
    }
    const next = [...banners];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIdx, 0, moved);
    updateConfig({ banners: next });
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const summaryTitleText =
    showTitle && sectionTitle.trim() ? sectionTitle.trim() : 'Sin título';

  return (
    <div className="module-fill" style={{ position: 'relative' }}>
      {/* Opción A aprobada: Cabecera limpia + resumen discreto + botón Configurar (estilo Figma/Shopify) */}
      <div className="module-subheader">
        <h2>Items del carrusel</h2>

        <div className="season-header-actions">
          <div
            className="season-summary-chip"
            title="Configuración actual de la sección en Home"
          >
            <span className="season-summary-item">
              Encabezado: <strong>{summaryTitleText}</strong>
            </span>
            <span className="season-summary-dot" />
            <span className="season-summary-item">
              Intervalo: <strong>{intervalSec}s</strong>
            </span>
          </div>

          <button
            type="button"
            className="btn-secondary-gray"
            onClick={() => setShowSettingsModal(true)}
          >
            <FigmaSettingsIcon size={16} />
            Configurar
          </button>
        </div>
      </div>

      {/* Lista única unificada de Banners (Web + Mobile juntos) */}
      <div className="banners-box">
        <div className="col-title" style={{ marginBottom: 4 }}>
          Banners configurados
          <span className="count-chip">{banners.length}</span>
        </div>

        {banners.length === 0 ? (
          <div className="empty-state">
            <FigmaEmptyListIcon size={44} style={{ color: '#4b5563' }} />
            <h4>Aún no hay banners configurados</h4>
            <p>Pulsa el botón + para agregar un banner.</p>
          </div>
        ) : (
          banners.map((banner, idx) => {
            const expired = isBannerExpired(banner, simulatedDate);
            const isOpen = expandedId === banner.id;

            return (
              <div
                key={banner.id}
                draggable={!isOpen}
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
                className={`banner-accordion ${
                  dragOverIndex === idx && dragIndex !== idx ? 'drag-over' : ''
                }`}
              >
                <div className="banner-accordion-head">
                  <div className="row-main">
                    <span className="drag-handle" title="Arrastra para reordenar">
                      <FigmaGripIcon size={15} />
                    </span>
                    <span className="rank-num">{idx + 1}</span>
                    <img
                      src={banner.imageWebUrl}
                      alt={banner.title}
                      className="banner-thumb"
                    />
                    <div className="row-text">
                      <span className="row-title">{banner.title}</span>
                      <span className="row-sub">
                        {banner.endDate ? `Hasta ${banner.endDate}` : 'Sin fecha de vencimiento'}
                      </span>
                    </div>
                  </div>

                  <div className="row-actions">
                    <span className="format-dual-chip" title="Web 1922×400 + Mobile 1080×660">
                      <Monitor size={11} />+<Smartphone size={11} />
                    </span>

                    {expired && <span className="status-badge vencido">Vencido</span>}

                    <label
                      className="toggle-switch"
                      onClick={(e) => {
                        e.preventDefault();
                        handleToggleVisible(idx);
                      }}
                    >
                      <span className={`toggle-track ${banner.visible ? 'on' : ''}`}>
                        <span className="toggle-knob" />
                      </span>
                      <span style={{ minWidth: 48 }}>
                        {banner.visible ? 'Visible' : 'Oculto'}
                      </span>
                    </label>

                    <button
                      type="button"
                      className="icon-action-btn danger"
                      title="Eliminar banner"
                      onClick={() => handleDelete(idx)}
                    >
                      <Trash2 size={15} />
                    </button>

                    <button
                      type="button"
                      className="icon-action-btn"
                      title={isOpen ? 'Contraer' : 'Editar banner'}
                      onClick={() => setExpandedId(isOpen ? null : banner.id)}
                    >
                      {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="banner-accordion-body">
                    <BannerFormFields
                      initial={banner}
                      onCancel={() => setExpandedId(null)}
                      onSubmit={(updated) => handleUpdateBanner(idx, updated)}
                    />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer limpio solo con Cancelar / Guardar cambios */}
      <div className="bo-footer" style={{ paddingRight: 68 }}>
        <span />
        <div className="bo-footer-btns">
          <button type="button" className="btn-outline-pink" onClick={onCancel}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn-solid-pink"
            disabled={!isDirty}
            onClick={onSave}
          >
            Guardar cambios
          </button>
        </div>
      </div>

      <button
        type="button"
        className="fab-add-banner"
        title="Agregar nuevo banner"
        onClick={() => setShowCreateModal(true)}
      >
        <FigmaPlusIcon size={22} />
      </button>

      {/* Modal Opción A: Configuración del carrusel (Encabezado en Home + Intervalo global) */}
      {showSettingsModal && (
        <CarouselSettingsModal
          showTitle={showTitle}
          sectionTitle={sectionTitle}
          intervalSec={intervalSec}
          onClose={() => setShowSettingsModal(false)}
          onApply={(next) => {
            updateConfig(next);
            setShowSettingsModal(false);
          }}
        />
      )}

      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Nuevo banner</h3>
              <button
                type="button"
                className="icon-close-btn"
                onClick={() => setShowCreateModal(false)}
              >
                <X size={18} />
              </button>
            </div>
            <BannerFormFields
              inModal
              initial={{
                id: `season-${Date.now()}`,
                title: `Banner ${banners.length + 1}`,
                startDate: '',
                endDate: '',
                redirectType: 'none',
                redirectCategory: 'Casino',
                redirectProviderId: 'pragmatic',
                redirectGameId: 'ekeko-fest',
                redirectExternalUrl: '',
                imageWebUrl: '',
                imageWebName: '',
                imageMobileUrl: '',
                imageMobileName: '',
                description: '',
                visible: true,
              }}
              onCancel={() => setShowCreateModal(false)}
              onSubmit={handleCreateBanner}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function CarouselSettingsModal({
  showTitle,
  sectionTitle,
  intervalSec,
  onClose,
  onApply,
}) {
  const [draftShowTitle, setDraftShowTitle] = useState(showTitle);
  const [draftTitle, setDraftTitle] = useState(sectionTitle);
  const [draftInterval, setDraftInterval] = useState(intervalSec);

  const canApply =
    (!draftShowTitle || Boolean(draftTitle.trim())) &&
    Number(draftInterval) >= 2 &&
    Number(draftInterval) <= 60;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card narrow" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Configuración del carrusel</h3>
          <button type="button" className="icon-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-stack">
            <div className="modal-settings-row">
              <span className="modal-settings-label">Mostrar título en Home</span>
              <label
                className="toggle-switch slim"
                onClick={(e) => {
                  e.preventDefault();
                  setDraftShowTitle((v) => !v);
                }}
              >
                <span className={`toggle-track ${draftShowTitle ? 'on' : ''}`}>
                  <span className="toggle-knob" />
                </span>
              </label>
            </div>

            {draftShowTitle && (
              <div>
                <label className="field-label">
                  Título visible en Home <span className="req-star">*</span>
                </label>
                <input
                  type="text"
                  className="bo-input"
                  maxLength={35}
                  value={draftTitle}
                  placeholder="Ej. Juegos Nuevos"
                  onChange={(e) => setDraftTitle(e.target.value)}
                />
              </div>
            )}

            <div className="modal-settings-divider" />

            <div className="modal-settings-row">
              <span className="modal-settings-label">Intervalo de rotación</span>
              <div className="input-with-suffix">
                <input
                  type="number"
                  min={2}
                  max={60}
                  value={draftInterval}
                  onChange={(e) => setDraftInterval(e.target.value)}
                />
                <span>seg</span>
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
            disabled={!canApply}
            onClick={() =>
              onApply({
                showTitle: draftShowTitle,
                sectionTitle: draftTitle.trim(),
                intervalSec: Math.max(2, Math.min(60, Number(draftInterval) || 8)),
              })
            }
          >
            Guardar cambios
          </button>
        </div>
      </div>
    </div>
  );
}

function BannerFormFields({ initial, onCancel, onSubmit, inModal = false }) {
  const [title, setTitle] = useState(initial.title || '');
  const [startDate, setStartDate] = useState(initial.startDate || '');
  const [endDate, setEndDate] = useState(initial.endDate || '');
  const [redirectType, setRedirectType] = useState(initial.redirectType || 'none');
  const [redirectCategory, setRedirectCategory] = useState(
    initial.redirectCategory || 'Casino'
  );
  const [redirectProviderId, setRedirectProviderId] = useState(
    initial.redirectProviderId || 'pragmatic'
  );
  const [redirectGameId, setRedirectGameId] = useState(
    initial.redirectGameId || 'ekeko-fest'
  );
  const [redirectExternalUrl, setRedirectExternalUrl] = useState(
    initial.redirectExternalUrl || ''
  );
  const [imageWebUrl, setImageWebUrl] = useState(initial.imageWebUrl || '');
  const [imageWebName, setImageWebName] = useState(initial.imageWebName || '');
  const [imageMobileUrl, setImageMobileUrl] = useState(initial.imageMobileUrl || '');
  const [imageMobileName, setImageMobileName] = useState(initial.imageMobileName || '');
  const [description, setDescription] = useState(initial.description || '');

  const providersForCat = PROVIDERS_CATALOG.filter((p) =>
    p.activeVerticals.includes(redirectCategory)
  );
  const gamesForProv = GAMES_CATALOG.filter(
    (g) => g.vertical === redirectCategory && g.providerId === redirectProviderId
  );

  const datesInvalid = Boolean(startDate && endDate && endDate < startDate);
  const canSave = Boolean(
    title.trim() && imageWebUrl && imageMobileUrl && !datesInvalid
  );

  const handleSave = () => {
    if (!canSave) return;
    onSubmit({
      ...initial,
      title: title.trim(),
      startDate,
      endDate,
      redirectType,
      redirectCategory,
      redirectProviderId,
      redirectGameId,
      redirectExternalUrl,
      imageWebUrl,
      imageWebName,
      imageMobileUrl,
      imageMobileName,
      description,
    });
  };

  const fieldsContent = (
    <div className="form-stack">
      <div>
        <label className="field-label">
          Título <span className="req-star">*</span>
        </label>
        <input
          type="text"
          className="bo-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej. Banner 1"
        />
      </div>

      <div className="form-row-2">
        <div>
          <label className="field-label">Fecha de inicio</label>
          <BoDatePicker
            value={startDate}
            allowClear
            onChange={(val) => setStartDate(val)}
          />
        </div>
        <div>
          <label className="field-label">Fecha final</label>
          <BoDatePicker
            value={endDate}
            min={startDate || ''}
            allowClear
            onChange={(val) => setEndDate(val)}
          />
        </div>
      </div>

      {datesInvalid && (
        <div className="upload-error-msg">
          La fecha final debe ser posterior o igual a la fecha de inicio.
        </div>
      )}

      <div>
        <label className="field-label">Redirigir a:</label>
        <div className="radio-pills">
          {[
            { id: 'none', label: 'Sin vínculo' },
            { id: 'category', label: 'Categoría' },
            { id: 'provider', label: 'Proveedor' },
            { id: 'game', label: 'Juego' },
            { id: 'external', label: 'URL Externa' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`radio-pill ${redirectType === opt.id ? 'active' : ''}`}
              onClick={() => setRedirectType(opt.id)}
            >
              <span className="radio-dot" />
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {redirectType === 'category' && (
        <div>
          <label className="field-label">Categoría</label>
          <BoDropdown
            value={redirectCategory}
            onChange={(val) => setRedirectCategory(val)}
            options={ALL_VERTICALS.map((v) => ({ value: v, label: v }))}
          />
        </div>
      )}

      {redirectType === 'provider' && (
        <div className="form-row-2">
          <div>
            <label className="field-label">Categoría</label>
            <BoDropdown
              value={redirectCategory}
              onChange={(cat) => {
                setRedirectCategory(cat);
                const firstProv = PROVIDERS_CATALOG.find((p) =>
                  p.activeVerticals.includes(cat)
                );
                if (firstProv) setRedirectProviderId(firstProv.id);
              }}
              options={ALL_VERTICALS.map((v) => ({ value: v, label: v }))}
            />
          </div>
          <div>
            <label className="field-label">Proveedor</label>
            <BoDropdown
              value={redirectProviderId}
              onChange={(val) => setRedirectProviderId(val)}
              options={(providersForCat.length ? providersForCat : PROVIDERS_CATALOG).map(
                (p) => ({
                  value: p.id,
                  label: p.name,
                })
              )}
            />
          </div>
        </div>
      )}

      {redirectType === 'game' && (
        <div className="form-row-3">
          <div>
            <label className="field-label">Categoría</label>
            <BoDropdown
              value={redirectCategory}
              onChange={(cat) => {
                setRedirectCategory(cat);
                const firstProv = PROVIDERS_CATALOG.find((p) =>
                  p.activeVerticals.includes(cat)
                );
                if (firstProv) {
                  setRedirectProviderId(firstProv.id);
                  const firstGame = GAMES_CATALOG.find(
                    (g) => g.vertical === cat && g.providerId === firstProv.id
                  );
                  if (firstGame) setRedirectGameId(firstGame.id);
                }
              }}
              options={ALL_VERTICALS.map((v) => ({ value: v, label: v }))}
            />
          </div>
          <div>
            <label className="field-label">Proveedor</label>
            <BoDropdown
              value={redirectProviderId}
              onChange={(pid) => {
                setRedirectProviderId(pid);
                const firstGame = GAMES_CATALOG.find(
                  (g) => g.vertical === redirectCategory && g.providerId === pid
                );
                if (firstGame) setRedirectGameId(firstGame.id);
              }}
              options={(providersForCat.length ? providersForCat : PROVIDERS_CATALOG).map(
                (p) => ({
                  value: p.id,
                  label: p.name,
                })
              )}
            />
          </div>
          <div>
            <label className="field-label">Juego</label>
            <BoDropdown
              value={redirectGameId}
              onChange={(val) => setRedirectGameId(val)}
              options={(gamesForProv.length ? gamesForProv : GAMES_CATALOG).map((g) => ({
                value: g.id,
                label: g.name,
              }))}
            />
          </div>
        </div>
      )}

      {redirectType === 'external' && (
        <div>
          <label className="field-label">URL Externa</label>
          <input
            type="url"
            className="bo-input"
            placeholder="https://..."
            value={redirectExternalUrl}
            onChange={(e) => setRedirectExternalUrl(e.target.value)}
          />
        </div>
      )}

      <div>
        <div className="field-label" style={{ marginBottom: 8 }}>
          <span>Imágenes del banner</span>
          <span className="req-star">*</span>
        </div>
        <div className="dual-upload-grid">
          <div className="dual-upload-col">
            <div className="dual-upload-head">
              <Monitor size={14} color="#FA017C" />
              <span>Imagen Web</span>
              <span className="req-star">*</span>
              <span className="dual-upload-dims">1922×400 px</span>
            </div>
            <ImageUploadField
              required
              compact
              bannerPreview
              reqWidth={1922}
              reqHeight={400}
              valueUrl={imageWebUrl}
              valueName={imageWebName}
              sampleTitle={`${title || 'BANNER'} WEB`}
              sampleSubtitle="1922×400 px"
              onChange={({ url, name }) => {
                setImageWebUrl(url);
                setImageWebName(name);
              }}
            />
          </div>

          <div className="dual-upload-col">
            <div className="dual-upload-head">
              <Smartphone size={14} color="#FA017C" />
              <span>Imagen Mobile</span>
              <span className="req-star">*</span>
              <span className="dual-upload-dims">1080×660 px</span>
            </div>
            <ImageUploadField
              required
              compact
              bannerPreview
              reqWidth={1080}
              reqHeight={660}
              valueUrl={imageMobileUrl}
              valueName={imageMobileName}
              sampleTitle={`${title || 'BANNER'} MOBILE`}
              sampleSubtitle="1080×660 px"
              onChange={({ url, name }) => {
                setImageMobileUrl(url);
                setImageMobileName(name);
              }}
            />
          </div>
        </div>
      </div>

      <div>
        <label className="field-label">Descripción</label>
        <input
          type="text"
          className="bo-input"
          placeholder="Opcional..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
    </div>
  );

  if (inModal) {
    return (
      <>
        <div className="modal-body">{fieldsContent}</div>
        <div className="modal-footer">
          <button type="button" className="btn-outline-pink" onClick={onCancel}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn-solid-pink"
            disabled={!canSave}
            onClick={handleSave}
          >
            Guardar
          </button>
        </div>
      </>
    );
  }

  return (
    <div>
      {fieldsContent}
      <div className="accordion-footer">
        <button type="button" className="btn-outline-pink" onClick={onCancel}>
          Cancelar
        </button>
        <button
          type="button"
          className="btn-solid-pink"
          disabled={!canSave}
          onClick={handleSave}
        >
          Guardar
        </button>
      </div>
    </div>
  );
}
