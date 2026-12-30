import React from 'react';
import { X, RotateCcw, CalendarClock, ShieldAlert, AlertOctagon } from 'lucide-react';
import { PROVIDERS_CATALOG, GAMES_CATALOG } from '../data/catalog.js';

export default function QaSimulatorDrawer({
  onClose,
  simulatedDate,
  onChangeSimulatedDate,
  inactiveProviderIds,
  onToggleInactiveProvider,
  inactiveGameIds,
  onToggleInactiveGame,
  simulateSaveError,
  onToggleSimulateSaveError,
  onTriggerSaveErrorNow,
  onTriggerUnsavedModalNow,
  draftState,
  onResetAll,
}) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const futureDate = new Date();
  futureDate.setFullYear(futureDate.getFullYear() + 2);
  const futureStr = futureDate.toISOString().slice(0, 10);

  const selectedProviders = draftState.topProviders
    .map((tp) => PROVIDERS_CATALOG.find((p) => p.id === tp.providerId))
    .filter(Boolean);

  const referencedGameIds = Array.from(
    new Set([
      ...draftState.top10.map((t) => t.gameId),
      ...draftState.casinoHome.slice(0, 4),
      ...draftState.crashHome.slice(0, 2),
      ...draftState.liveHome.slice(0, 2),
    ])
  );

  const referencedGames = referencedGameIds
    .map((id) => GAMES_CATALOG.find((g) => g.id === id))
    .filter(Boolean);

  return (
    <aside className="qa-drawer" aria-label="Simulador de estados QA">
      <div className="qa-drawer-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14 }}>
          <ShieldAlert size={17} color="#f59e0b" />
          Simulador de Estados QA
        </div>
        <button
          type="button"
          className="icon-close-btn"
          style={{ color: '#e4e4e7' }}
          onClick={onClose}
        >
          <X size={18} />
        </button>
      </div>

      <div className="qa-drawer-body">
        <p style={{ margin: 0, fontSize: 12, color: '#a1a1aa', lineHeight: 1.45 }}>
          Usa estos controles para simular vencimientos de fecha o desactivaciones desde el catálogo maestro y ver el impacto en vivo en el BO y en Universal Race.
        </p>

        {/* Probar estados de error y alertas del BO */}
        <div>
          <h4 className="qa-section-title">
            <AlertOctagon size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Estados de error y alertas (QA)
          </h4>
          <div className="qa-chip-list">
            <div className="qa-row">
              <span>Fallo al pulsar «Guardar»</span>
              <button
                type="button"
                className={`qa-mini-btn ${simulateSaveError ? 'on' : 'off'}`}
                onClick={onToggleSimulateSaveError}
              >
                {simulateSaveError ? 'Activo (fallará)' : 'Normal'}
              </button>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="qa-mini-btn on"
                style={{ flex: 1, padding: '7px 8px' }}
                onClick={onTriggerSaveErrorNow}
              >
                Ver toast «Error al guardar»
              </button>
              <button
                type="button"
                className="qa-mini-btn amber"
                style={{ flex: 1, padding: '7px 8px' }}
                onClick={onTriggerUnsavedModalNow}
              >
                Ver modal «Sin guardar»
              </button>
            </div>
          </div>
        </div>

        {/* Simular fecha del sistema */}
        <div>
          <h4 className="qa-section-title">
            <CalendarClock size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Fecha simulada del sistema (Vencidos)
          </h4>
          <input
            type="date"
            className="bo-input"
            style={{ background: '#27272a', borderColor: '#3f3f46', color: '#fff', marginBottom: 8 }}
            value={simulatedDate}
            onChange={(e) => onChangeSimulatedDate(e.target.value)}
          />
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="qa-mini-btn amber"
              style={{ flex: 1, padding: '7px 8px' }}
              onClick={() => onChangeSimulatedDate(futureStr)}
            >
              Avanzar +2 años (vencer)
            </button>
            <button
              type="button"
              className="qa-mini-btn off"
              style={{ padding: '7px 10px' }}
              onClick={() => onChangeSimulatedDate(todayStr)}
            >
              Hoy
            </button>
          </div>
        </div>

        {/* Simular proveedores inactivos */}
        <div>
          <h4 className="qa-section-title">Proveedores en Top Providers (Origen)</h4>
          <div className="qa-chip-list">
            {selectedProviders.map((prov) => {
              const isOff = inactiveProviderIds.includes(prov.id);
              return (
                <div key={prov.id} className="qa-row">
                  <span>{prov.name}</span>
                  <button
                    type="button"
                    className={`qa-mini-btn ${isOff ? 'on' : 'off'}`}
                    onClick={() => onToggleInactiveProvider(prov.id)}
                  >
                    {isOff ? 'Inactivo (reactivar)' : 'Activo (desactivar)'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Simular juegos inactivos */}
        <div>
          <h4 className="qa-section-title">Juegos posicionados (Top / Grillas)</h4>
          <div className="qa-chip-list">
            {referencedGames.map((game) => {
              const isOff = inactiveGameIds.includes(game.id);
              return (
                <div key={game.id} className="qa-row">
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: 8 }}>
                    {game.name}
                  </span>
                  <button
                    type="button"
                    className={`qa-mini-btn ${isOff ? 'on' : 'off'}`}
                    onClick={() => onToggleInactiveGame(game.id)}
                  >
                    {isOff ? 'Inactivo' : 'Activo'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          className="btn-outline-pink"
          style={{
            marginTop: 'auto',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            background: 'transparent',
          }}
          onClick={onResetAll}
        >
          <RotateCcw size={14} />
          Restaurar prototipo al estado inicial
        </button>
      </div>
    </aside>
  );
}
