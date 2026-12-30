import React, { useState, useMemo } from 'react';
import {
  X,
  Eye,
  Columns2,
  LayoutDashboard,
  SlidersHorizontal,
  User,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { createInitialBoState } from './data/initialState.js';
import TopProvidersModule from './components/TopProvidersModule.jsx';
import SeasonBannersModule from './components/SeasonBannersModule.jsx';
import Top10Module from './components/Top10Module.jsx';
import VerticalGridModule from './components/VerticalGridModule.jsx';
import UniversalRacePreview from './components/UniversalRacePreview.jsx';
import QaSimulatorDrawer from './components/QaSimulatorDrawer.jsx';
import ClientsListScreen, { WHITE_LABELS_CATALOG } from './components/ClientsListScreen.jsx';
import {
  FigmaHomeIcon,
  FigmaCasinoIcon,
  FigmaLiveIcon,
  FigmaCrashIcon,
  FigmaScratchIcon,
  FigmaVirtualIcon,
  FigmaCloseIcon,
  FigmaGripIcon,
} from './components/FigmaIcons.jsx';

const SCREENS = [
  { id: 'home', label: 'Home', icon: FigmaHomeIcon },
  { id: 'casino', label: 'Casino', icon: FigmaCasinoIcon },
  { id: 'live', label: 'Casino en vivo', icon: FigmaLiveIcon },
  { id: 'crash', label: 'Crash Games', icon: FigmaCrashIcon },
  { id: 'scratch', label: 'Raspa y gana', icon: FigmaScratchIcon },
  { id: 'virtual', label: 'Virtuales', icon: FigmaVirtualIcon },
];

const HOME_SECTIONS = [
  { id: 'top-providers', label: 'TOP PROVIDERS' },
  { id: 'season', label: 'JUEGO DE TEMPORADA' },
  { id: 'top10', label: 'TOP' },
  { id: 'casino', label: 'CASINO' },
  { id: 'crash', label: 'CRASH GAMES' },
  { id: 'live', label: 'CASINO EN VIVO' },
];

function cloneState(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export default function App() {
  const initial = useMemo(() => createInitialBoState(), []);
  const [savedState, setSavedState] = useState(() => cloneState(initial));
  const [draftState, setDraftState] = useState(() => cloneState(initial));

  // Navegación BO INT: 'positioning' (Posición de Juegos) | 'clients' (Listado de Marcas Blancas al pulsar X)
  const [boPage, setBoPage] = useState('positioning');
  const [activeClient, setActiveClient] = useState(WHITE_LABELS_CATALOG[0]);

  const [activeScreen, setActiveScreen] = useState('home');
  const [activeSection, setActiveSection] = useState('top-providers');
  const [dragSecIdx, setDragSecIdx] = useState(null);
  const [dragOverSecIdx, setDragOverSecIdx] = useState(null);

  // Vista: 'bo' (solo BO), 'split' (BO + Universal Race lado a lado), 'preview' (solo Universal Race)
  const [viewMode, setViewMode] = useState('bo');
  const [previewDevice, setPreviewDevice] = useState('desktop');

  // Simulador QA
  const [showQaDrawer, setShowQaDrawer] = useState(false);
  const [simulatedDate, setSimulatedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [inactiveProviderIds, setInactiveProviderIds] = useState([]);
  const [inactiveGameIds, setInactiveGameIds] = useState([]);
  const [simulateSaveError, setSimulateSaveError] = useState(false);

  // Modal de cambios sin guardar
  const [pendingAction, setPendingAction] = useState(null);

  // Toasts (éxito, deshacer o error al guardar 1:1 Figma)
  const [toast, setToast] = useState(null);

  const isDirty = useMemo(
    () => JSON.stringify(draftState) !== JSON.stringify(savedState),
    [draftState, savedState]
  );

  const showToast = (title, subtitle, undoFn = null, variant = 'success') => {
    const id = Date.now();
    setToast({ id, title, subtitle, undoFn, variant });
    setTimeout(() => {
      setToast((curr) => (curr && curr.id === id ? null : curr));
    }, 5500);
  };

  const guardNavigation = (fn) => {
    if (isDirty) {
      setPendingAction(() => fn);
    } else {
      fn();
    }
  };

  const handleSaveChanges = () => {
    if (simulateSaveError) {
      showToast(
        'Error al guardar',
        'No se pudieron guardar los cambios. Inténtalo nuevamente.',
        null,
        'error'
      );
      return;
    }
    setSavedState(cloneState(draftState));
    showToast(
      'Cambios guardados exitosamente',
      `La configuración de ${activeClient.name} ya se refleja en Universal Race.`
    );
  };

  const handleCancelChanges = () => {
    if (!isDirty) return;
    setPendingAction(() => () => {
      setDraftState(cloneState(savedState));
    });
  };

  const handleResetAll = () => {
    const fresh = createInitialBoState();
    setSavedState(cloneState(fresh));
    setDraftState(cloneState(fresh));
    setInactiveProviderIds([]);
    setInactiveGameIds([]);
    setSimulateSaveError(false);
    setSimulatedDate(new Date().toISOString().slice(0, 10));
    showToast('Prototipo restaurado', 'Se cargaron nuevamente los datos iniciales.');
  };

  const orderedSections = useMemo(() => {
    const order = draftState.sectionOrder || HOME_SECTIONS.map((s) => s.id);
    return order
      .map((id) => HOME_SECTIONS.find((s) => s.id === id))
      .filter(Boolean);
  }, [draftState.sectionOrder]);

  const handleDropSection = (targetIdx) => {
    if (dragSecIdx === null || dragSecIdx === targetIdx) {
      setDragSecIdx(null);
      setDragOverSecIdx(null);
      return;
    }
    setDraftState((prev) => {
      const nextOrder = [...(prev.sectionOrder || HOME_SECTIONS.map((s) => s.id))];
      const [moved] = nextOrder.splice(dragSecIdx, 1);
      nextOrder.splice(targetIdx, 0, moved);
      return { ...prev, sectionOrder: nextOrder };
    });
    setDragSecIdx(null);
    setDragOverSecIdx(null);
  };

  const qaFlagsCount =
    inactiveProviderIds.length +
    inactiveGameIds.length +
    (simulateSaveError ? 1 : 0) +
    (simulatedDate !== new Date().toISOString().slice(0, 10) ? 1 : 0);

  return (
    <div className="app-shell">
      {/* Topbar BO INT + Selector de Vista Previa Universal Race */}
      <header className="bo-topbar">
        <div
          className="bo-brand"
          style={{ cursor: 'pointer' }}
          title="Ir al listado de Marcas Blancas (Clientes)"
          onClick={() => {
            if (boPage === 'positioning') {
              guardNavigation(() => {
                setDraftState(cloneState(savedState));
                setBoPage('clients');
              });
            }
          }}
        >
          <img
            src="https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/brand/universalsoft-logo.png"
            alt="Universal Soft"
            style={{ height: 24, width: 'auto', display: 'block' }}
          />
        </div>

        <div className="bo-topbar-center">
          <div className="view-switcher" role="tablist" aria-label="Modo de visualización">
            <button
              type="button"
              className={`view-switch-btn ${viewMode === 'bo' ? 'active' : ''}`}
              onClick={() => setViewMode('bo')}
            >
              <LayoutDashboard size={14} />
              Back Office
            </button>
            <button
              type="button"
              className={`view-switch-btn ${viewMode === 'split' ? 'active' : ''}`}
              onClick={() => setViewMode('split')}
            >
              <Columns2 size={14} />
              BO + Universal Race
            </button>
            <button
              type="button"
              className={`view-switch-btn ${viewMode === 'preview' ? 'active' : ''}`}
              onClick={() => setViewMode('preview')}
            >
              <Eye size={14} />
              Vista previa Universal Race
            </button>
          </div>
        </div>

        <div className="bo-topbar-right">
          <button
            type="button"
            className={`qa-trigger-btn ${qaFlagsCount > 0 ? 'has-flags' : ''}`}
            onClick={() => setShowQaDrawer((v) => !v)}
          >
            <SlidersHorizontal size={14} />
            Simulador QA{qaFlagsCount > 0 ? ` (${qaFlagsCount})` : ''}
          </button>
          <span className="user-pill">
            <User size={13} />
            UXUI
          </span>
        </div>
      </header>

      {/* Cuerpo principal: Solo BO / Pantalla dividida / Solo Vista previa Universal Race */}
      <div className={`workspace-body mode-${viewMode}`}>
        {viewMode !== 'preview' && (
          <div className={`bo-pane ${boPage === 'clients' ? 'clients-mode' : ''}`}>
            {boPage === 'clients' ? (
              <ClientsListScreen
                activeClient={activeClient}
                onSelectClientPositioning={(client) => {
                  setActiveClient(client);
                  setBoPage('positioning');
                  showToast(
                    `Posicionamiento abierto: ${client.code}`,
                    `Editando Home de ${client.name}.`
                  );
                }}
                onNotify={(title, sub) => showToast(title, sub)}
              />
            ) : (
              <div className="bo-card">
                <div className="bo-card-header">
                  <h1 className="bo-card-title">
                    Posición de Juegos: {activeClient.name}
                    {isDirty && <span className="dirty-dot">Cambios sin guardar</span>}
                  </h1>
                  <button
                    type="button"
                    className="icon-close-btn"
                    title="Volver al listado de Marcas Blancas (Clientes)"
                    onClick={() =>
                      guardNavigation(() => {
                        setDraftState(cloneState(savedState));
                        setBoPage('clients');
                      })
                    }
                  >
                    <FigmaCloseIcon size={32} />
                  </button>
                </div>

                {/* Nivel 1: Pantallas (SVGs exactos de Figma) */}
                <div className="bo-nav-row">
                  <span className="bo-nav-label">Pantallas:</span>
                  <div className="screen-tabs">
                    {SCREENS.map((scr) => {
                      const Icon = scr.icon;
                      return (
                        <button
                          key={scr.id}
                          type="button"
                          className={`screen-tab ${activeScreen === scr.id ? 'active' : ''}`}
                          onClick={() => {
                            if (scr.id === activeScreen) return;
                            guardNavigation(() => {
                              setDraftState(cloneState(savedState));
                              setActiveScreen(scr.id);
                            });
                          }}
                        >
                          <Icon size={20} />
                          {scr.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Nivel 2: Secciones (solo en Home) */}
                {activeScreen === 'home' ? (
                  <>
                    <div className="bo-nav-row">
                      <span className="bo-nav-label">Secciones:</span>
                      <div className="section-pills">
                        {orderedSections.map((sec, idx) => (
                          <button
                            key={sec.id}
                            type="button"
                            draggable
                            title="Clic para abrir · Arrastra para cambiar el orden en Universal Race"
                            onDragStart={() => setDragSecIdx(idx)}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setDragOverSecIdx(idx);
                            }}
                            onDragLeave={() => setDragOverSecIdx(null)}
                            onDrop={() => handleDropSection(idx)}
                            onDragEnd={() => {
                              setDragSecIdx(null);
                              setDragOverSecIdx(null);
                            }}
                            className={`section-pill ${activeSection === sec.id ? 'active' : ''} ${
                              dragSecIdx === idx ? 'dragging' : ''
                            } ${dragOverSecIdx === idx && dragSecIdx !== idx ? 'drag-over' : ''}`}
                            onClick={() => {
                              if (sec.id === activeSection) return;
                              guardNavigation(() => {
                                setDraftState(cloneState(savedState));
                                setActiveSection(sec.id);
                              });
                            }}
                          >
                            <FigmaGripIcon size={12} className="section-pill-grip" />
                            <span>{sec.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* MÓDULO 1: TOP PROVIDERS */}
                    {activeSection === 'top-providers' && (
                      <TopProvidersModule
                        items={draftState.topProviders}
                        onChange={(next) =>
                          setDraftState((prev) => ({ ...prev, topProviders: next }))
                        }
                        onDeleteWithUndo={(next, removed, idx, title, sub) => {
                          setDraftState((prev) => ({ ...prev, topProviders: next }));
                          showToast(title, sub, () => {
                            setDraftState((prev) => {
                              const restored = [...prev.topProviders];
                              restored.splice(idx, 0, removed);
                              return { ...prev, topProviders: restored };
                            });
                          });
                        }}
                        inactiveProviderIds={inactiveProviderIds}
                        simulatedDate={simulatedDate}
                        isDirty={isDirty}
                        onSave={handleSaveChanges}
                        onCancel={handleCancelChanges}
                      />
                    )}

                    {/* MÓDULO 2: JUEGO DE TEMPORADA (UNIFICADO WEB + MOBILE, INTERVALO GLOBAL Y TÍTULO ON/OFF) */}
                    {activeSection === 'season' && (
                      <SeasonBannersModule
                        seasonConfig={draftState.seasonConfig}
                        onChangeConfig={(nextCfg) =>
                          setDraftState((prev) => ({ ...prev, seasonConfig: nextCfg }))
                        }
                        onDeleteWithUndo={(nextBanners, removed, idx, title, sub) => {
                          setDraftState((prev) => ({
                            ...prev,
                            seasonConfig: { ...prev.seasonConfig, banners: nextBanners },
                          }));
                          showToast(title, sub, () => {
                            setDraftState((prev) => {
                              const restored = [...prev.seasonConfig.banners];
                              restored.splice(idx, 0, removed);
                              return {
                                ...prev,
                                seasonConfig: { ...prev.seasonConfig, banners: restored },
                              };
                            });
                          });
                        }}
                        simulatedDate={simulatedDate}
                        isDirty={isDirty}
                        onSave={handleSaveChanges}
                        onCancel={handleCancelChanges}
                      />
                    )}

                    {/* MÓDULO 3: TOP */}
                    {activeSection === 'top10' && (
                      <Top10Module
                        items={draftState.top10}
                        onChange={(next) => setDraftState((prev) => ({ ...prev, top10: next }))}
                        onDeleteWithUndo={(next, removed, idx, title, sub) => {
                          setDraftState((prev) => ({ ...prev, top10: next }));
                          showToast(title, sub, () => {
                            setDraftState((prev) => {
                              const restored = [...prev.top10];
                              restored.splice(idx, 0, removed);
                              return { ...prev, top10: restored };
                            });
                          });
                        }}
                        inactiveGameIds={inactiveGameIds}
                        isDirty={isDirty}
                        onSave={handleSaveChanges}
                        onCancel={handleCancelChanges}
                      />
                    )}

                    {/* MÓDULO 4A: CASINO */}
                    {activeSection === 'casino' && (
                      <VerticalGridModule
                        verticalName="Casino"
                        heading="Juegos de Casino"
                        maxItems={12}
                        gameIds={draftState.casinoHome}
                        onChange={(next) =>
                          setDraftState((prev) => ({ ...prev, casinoHome: next }))
                        }
                        onDeleteWithUndo={(next, removed, idx, title, sub) => {
                          setDraftState((prev) => ({ ...prev, casinoHome: next }));
                          showToast(title, sub, () => {
                            setDraftState((prev) => {
                              const restored = [...prev.casinoHome];
                              restored.splice(idx, 0, removed);
                              return { ...prev, casinoHome: restored };
                            });
                          });
                        }}
                        inactiveGameIds={inactiveGameIds}
                        isDirty={isDirty}
                        onSave={handleSaveChanges}
                        onCancel={handleCancelChanges}
                      />
                    )}

                    {/* MÓDULO 4B: CRASH GAMES */}
                    {activeSection === 'crash' && (
                      <VerticalGridModule
                        verticalName="Crash Games"
                        heading="Juegos de Crash Games"
                        maxItems={12}
                        gameIds={draftState.crashHome}
                        onChange={(next) =>
                          setDraftState((prev) => ({ ...prev, crashHome: next }))
                        }
                        onDeleteWithUndo={(next, removed, idx, title, sub) => {
                          setDraftState((prev) => ({ ...prev, crashHome: next }));
                          showToast(title, sub, () => {
                            setDraftState((prev) => {
                              const restored = [...prev.crashHome];
                              restored.splice(idx, 0, removed);
                              return { ...prev, crashHome: restored };
                            });
                          });
                        }}
                        inactiveGameIds={inactiveGameIds}
                        isDirty={isDirty}
                        onSave={handleSaveChanges}
                        onCancel={handleCancelChanges}
                      />
                    )}

                    {/* MÓDULO 4C: CASINO EN VIVO */}
                    {activeSection === 'live' && (
                      <VerticalGridModule
                        verticalName="Casino en vivo"
                        heading="Juegos de Casino en vivo"
                        maxItems={12}
                        gameIds={draftState.liveHome}
                        onChange={(next) =>
                          setDraftState((prev) => ({ ...prev, liveHome: next }))
                        }
                        onDeleteWithUndo={(next, removed, idx, title, sub) => {
                          setDraftState((prev) => ({ ...prev, liveHome: next }));
                          showToast(title, sub, () => {
                            setDraftState((prev) => {
                              const restored = [...prev.liveHome];
                              restored.splice(idx, 0, removed);
                              return { ...prev, liveHome: restored };
                            });
                          });
                        }}
                        inactiveGameIds={inactiveGameIds}
                        isDirty={isDirty}
                        onSave={handleSaveChanges}
                        onCancel={handleCancelChanges}
                      />
                    )}
                  </>
                ) : (
                  <div className="lobby-placeholder">
                    <h3 style={{ margin: '0 0 8px', color: '#111827' }}>
                      Lobby interno: {SCREENS.find((s) => s.id === activeScreen)?.label}
                    </h3>
                    <p style={{ margin: '0 auto 16px', maxWidth: 520, fontSize: 13 }}>
                      Esta pestaña corresponde a <strong>MVP 2 (Lobbies internos)</strong> y está pendiente de confirmación con el CTO (tope de 4 u 8 juegos fijados arriba sin duplicar en el listado).
                    </p>
                    <button
                      type="button"
                      className="btn-solid-pink"
                      onClick={() => setActiveScreen('home')}
                    >
                      Volver a Home (MVP 1)
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {viewMode !== 'bo' && (
          <div className="preview-pane">
            <UniversalRacePreview
              draftState={draftState}
              savedState={savedState}
              inactiveProviderIds={inactiveProviderIds}
              inactiveGameIds={inactiveGameIds}
              simulatedDate={simulatedDate}
              device={previewDevice}
              onChangeDevice={setPreviewDevice}
            />
          </div>
        )}
      </div>

      {/* Modal Cambios sin guardar (1:1 exacto al Figma: franja superior ámbar, círculo alerta, texto, divisor y botones) */}
      {pendingAction && (
        <div className="modal-backdrop" onClick={() => setPendingAction(null)}>
          <div className="unsaved-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="unsaved-modal-top">
              <div className="unsaved-modal-title-row">
                <span className="unsaved-warn-circle">
                  <AlertTriangle size={20} strokeWidth={2.2} color="#d97706" />
                </span>
                <h3>Cambios sin guardar</h3>
              </div>
              <button
                type="button"
                className="icon-close-btn"
                onClick={() => setPendingAction(null)}
              >
                <X size={20} />
              </button>
            </div>
            <p className="unsaved-modal-desc">
              Si sales de esta sección, perderás los cambios que aún no has guardado.
            </p>
            <div className="unsaved-modal-divider" />
            <div className="unsaved-modal-actions">
              <button
                type="button"
                className="btn-outline-pink"
                onClick={() => {
                  const fn = pendingAction;
                  setPendingAction(null);
                  fn();
                }}
              >
                Salir sin guardar
              </button>
              <button
                type="button"
                className="btn-solid-pink"
                onClick={() => setPendingAction(null)}
              >
                Seguir editando
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Simulador QA */}
      {showQaDrawer && (
        <QaSimulatorDrawer
          onClose={() => setShowQaDrawer(false)}
          simulatedDate={simulatedDate}
          onChangeSimulatedDate={setSimulatedDate}
          inactiveProviderIds={inactiveProviderIds}
          onToggleInactiveProvider={(id) =>
            setInactiveProviderIds((prev) =>
              prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
            )
          }
          inactiveGameIds={inactiveGameIds}
          onToggleInactiveGame={(id) =>
            setInactiveGameIds((prev) =>
              prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
            )
          }
          simulateSaveError={simulateSaveError}
          onToggleSimulateSaveError={() => setSimulateSaveError((v) => !v)}
          onTriggerSaveErrorNow={() =>
            showToast(
              'Error al guardar',
              'No se pudieron guardar los cambios. Inténtalo nuevamente.',
              null,
              'error'
            )
          }
          onTriggerUnsavedModalNow={() =>
            setPendingAction(() => () => {
              setDraftState(cloneState(savedState));
            })
          }
          draftState={draftState}
          onResetAll={handleResetAll}
        />
      )}

      {/* Toasts (Éxito / Error al guardar 1:1 Figma) */}
      {toast && (
        <div className="toast-stack">
          <div className={`bo-toast ${toast.variant === 'error' ? 'error' : ''}`}>
            <div className="bo-toast-body">
              {toast.variant === 'error' ? (
                <span className="bo-toast-err-circle">
                  <X size={15} strokeWidth={3} color="#ffffff" />
                </span>
              ) : (
                <CheckCircle2 size={22} color="#16a34a" />
              )}
              <div>
                <div className="bo-toast-title">{toast.title}</div>
                <div className="bo-toast-sub">{toast.subtitle}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {toast.undoFn && (
                <button
                  type="button"
                  className="toast-undo-btn"
                  onClick={() => {
                    toast.undoFn();
                    setToast(null);
                  }}
                >
                  Deshacer
                </button>
              )}
              <button
                type="button"
                className="icon-close-btn"
                style={{ width: 28, height: 28 }}
                onClick={() => setToast(null)}
              >
                <X size={17} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
