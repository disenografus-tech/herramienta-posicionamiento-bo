import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Gamepad2,
  Award,
  Users,
  User,
  ArrowLeftRight,
  FileSpreadsheet,
  PieChart,
  Coins,
  Plus,
  KeyRound,
  Settings,
  Sliders,
  MoreVertical,
  Pencil,
  Image as ImageIcon,
  ListOrdered,
  List,
  Trash2,
} from 'lucide-react';
import { FigmaSearchIcon } from './FigmaIcons.jsx';

export const WHITE_LABELS_CATALOG = [
  {
    id: 159,
    code: 'URCO',
    name: 'UNIVERSALRACECOLOMBIA',
    platform: 'SITIOS',
    url: 'https://co.universalrace.net',
    status: 'Activo',
  },
  {
    id: 178,
    code: 'URCL',
    name: 'UNIVERSALRACECHILE',
    platform: 'SITIOS',
    url: 'https://cl.universalrace.net/',
    status: 'Activo',
  },
  {
    id: 184,
    code: 'URPE',
    name: 'UNIVERSALRACEPERU',
    platform: 'SITIOS',
    url: 'https://pe.universalrace.net/',
    status: 'Activo',
  },
  {
    id: 192,
    code: 'URMX',
    name: 'UNIVERSALRACEMEXICO',
    platform: 'SITIOS',
    url: 'https://mx.universalrace.net/',
    status: 'Activo',
  },
  {
    id: 201,
    code: 'UREC',
    name: 'UNIVERSALRACEECUADOR',
    platform: 'SITIOS',
    url: 'https://ec.universalrace.net/',
    status: 'Activo',
  },
  {
    id: 205,
    code: 'BWCO',
    name: 'BETWINNERCOLOMBIA',
    platform: 'SITIOS',
    url: 'https://co.betwinnerwl.net/',
    status: 'Activo',
  },
  {
    id: 208,
    code: 'GPPE',
    name: 'GOLDENPLAYPERU',
    platform: 'SITIOS',
    url: 'https://pe.goldenplaywl.net/',
    status: 'Activo',
  },
  {
    id: 210,
    code: 'RBCL',
    name: 'ROYALBETCHILE',
    platform: 'AGENTES',
    url: 'https://cl.royalbetwl.net/',
    status: 'Inactivo',
  },
];

const BO_MAIN_MODULES = [
  { id: 'juegos', label: 'Juegos', icon: Gamepad2 },
  { id: 'marcas', label: 'Marcas', icon: Award },
  { id: 'clientes', label: 'Clientes', icon: Users, active: true },
  { id: 'jugadores', label: 'Jugadores', icon: User },
  { id: 'transacciones', label: 'Transacciones', icon: ArrowLeftRight },
  { id: 'trans-manual', label: 'Transacciones Manuales', icon: FileSpreadsheet },
  { id: 'reporteria', label: 'Reportería', icon: PieChart },
  { id: 'bonos', label: 'Gestor bonos', icon: Coins },
];

export default function ClientsListScreen({
  activeClient,
  onSelectClientPositioning,
  onNotify,
}) {
  const [platformFilter, setPlatformFilter] = useState('Todos');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [queryInput, setQueryInput] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);
  const menuWrapRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const filteredClients = useMemo(() => {
    const q = queryInput.trim().toLowerCase();
    return WHITE_LABELS_CATALOG.filter((c) => {
      if (platformFilter !== 'Todos' && c.platform !== platformFilter) return false;
      if (statusFilter !== 'Todos' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.url.toLowerCase().includes(q) ||
        String(c.id).includes(q)
      );
    });
  }, [platformFilter, statusFilter, queryInput]);

  return (
    <div className="bo-clients-shell">
      {/* Navegación superior de módulos BO INT (1:1 Figma 1:2610) */}
      <nav className="bo-clients-nav" aria-label="Módulos del Back Office">
        {BO_MAIN_MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <button
              key={mod.id}
              type="button"
              className={`bo-clients-nav-pill ${mod.active ? 'active' : ''}`}
              onClick={() => {
                if (!mod.active) {
                  onNotify?.(
                    `Módulo «${mod.label}»`,
                    'El prototipo interactivo está enfocado en Clientes → Posicionamiento.'
                  );
                }
              }}
            >
              <Icon size={15} />
              <span>{mod.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Barra de filtros y acciones (Plataforma, Estado, Buscar, + Nuevo, Credenciales) */}
      <div className="bo-clients-filters">
        <div className="bo-clients-filter-item">
          <label>Plataforma:</label>
          <select
            className="bo-clients-select"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
          >
            <option value="Todos">Todos</option>
            <option value="SITIOS">SITIOS</option>
            <option value="AGENTES">AGENTES</option>
          </select>
        </div>

        <div className="bo-clients-filter-item">
          <label>Estado:</label>
          <select
            className="bo-clients-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="Todos">Todos</option>
            <option value="Activo">Activo</option>
            <option value="Inactivo">Inactivo</option>
          </select>
        </div>

        <div className="bo-clients-search-group">
          <input
            ref={searchInputRef}
            type="text"
            className="bo-clients-search-input"
            placeholder="Buscar código o marca blanca (ej. URC)"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
          />
          <button
            type="button"
            className="bo-clients-btn-blue icon"
            title="Buscar"
            onClick={() => searchInputRef.current?.focus()}
          >
            <FigmaSearchIcon size={16} />
          </button>
          <button
            type="button"
            className="bo-clients-btn-blue"
            onClick={() =>
              onNotify?.('Nuevo cliente', 'Acción referencial de creación de Marca Blanca.')
            }
          >
            <Plus size={14} />
            Nuevo
          </button>
          <button
            type="button"
            className="bo-clients-btn-yellow"
            onClick={() =>
              onNotify?.('Credenciales', 'Gestión de credenciales de integración API.')
            }
          >
            <KeyRound size={14} />
            Credenciales
          </button>
        </div>
      </div>

      {/* Tabla oscura de Marcas Blancas (1:1 Figma 1:2610) */}
      <div className="bo-clients-table-wrap" ref={menuWrapRef}>
        <table className="bo-clients-table">
          <thead>
            <tr>
              <th style={{ width: 64 }}>ID</th>
              <th style={{ width: 92 }}>Código</th>
              <th>Nombre</th>
              <th style={{ width: 120 }}>Plataforma</th>
              <th>Ruta</th>
              <th style={{ width: 100 }}>Estado</th>
              <th style={{ width: 170 }}>Opciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredClients.length === 0 ? (
              <tr>
                <td colSpan={7} className="bo-clients-empty">
                  No se encontraron marcas blancas con ese filtro.
                </td>
              </tr>
            ) : (
              filteredClients.map((client) => {
                const isSelected = activeClient?.id === client.id;
                const isOpen = openMenuId === client.id;
                return (
                  <tr
                    key={client.id}
                    className={isSelected ? 'is-current-brand' : ''}
                  >
                    <td>{client.id}</td>
                    <td>
                      <strong>{client.code}</strong>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="bo-client-name-link"
                        onClick={() => onSelectClientPositioning(client)}
                        title="Abrir Posicionamiento de esta marca blanca"
                      >
                        {client.name}
                      </button>
                    </td>
                    <td>{client.platform}</td>
                    <td className="bo-client-url">{client.url}</td>
                    <td>
                      <span
                        className={`bo-client-status ${
                          client.status === 'Activo' ? 'active' : 'inactive'
                        }`}
                      >
                        {client.status}
                      </span>
                    </td>
                    <td>
                      <div className="bo-client-opts">
                        <button
                          type="button"
                          className="bo-client-opt-sq"
                          title="Catálogo de juegos"
                          onClick={() =>
                            onNotify?.(
                              client.name,
                              'Usa el menú ⋮ → Posicionamiento para configurar el Home.'
                            )
                          }
                        >
                          <Gamepad2 size={14} />
                        </button>
                        <button
                          type="button"
                          className="bo-client-opt-sq"
                          title="Configuración general"
                          onClick={() =>
                            onNotify?.(
                              client.name,
                              'Configuración general de cliente.'
                            )
                          }
                        >
                          <Settings size={14} />
                        </button>
                        <button
                          type="button"
                          className="bo-client-opt-sq"
                          title="Parámetros técnicos"
                          onClick={() =>
                            onNotify?.(
                              client.name,
                              'Parámetros de integración de la marca blanca.'
                            )
                          }
                        >
                          <Sliders size={14} />
                        </button>
                        <div className="bo-client-more-wrap">
                          <button
                            type="button"
                            className={`bo-client-opt-sq ${isOpen ? 'open' : ''}`}
                            title="Más opciones"
                            onClick={() =>
                              setOpenMenuId(isOpen ? null : client.id)
                            }
                          >
                            <MoreVertical size={14} />
                          </button>

                          {isOpen && (
                            <div className="bo-client-dropdown">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onNotify?.(
                                    'Editar datos de cliente',
                                    `Vista referencial para ${client.name}.`
                                  );
                                }}
                              >
                                <Pencil size={14} />
                                <span>Editar datos de cliente</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onNotify?.(
                                    'Editar Banner',
                                    `Gestión de Hero Banners para ${client.name}.`
                                  );
                                }}
                              >
                                <ImageIcon size={14} />
                                <span>Editar Banner</span>
                              </button>
                              <button
                                type="button"
                                className="highlight"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onSelectClientPositioning(client);
                                }}
                              >
                                <ListOrdered size={14} />
                                <span>Posicionamiento</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onNotify?.(
                                    'Editar Listado de Juegos',
                                    `Catálogo maestro habilitado para ${client.name}.`
                                  );
                                }}
                              >
                                <List size={14} />
                                <span>Editar Listado de Juegos</span>
                              </button>
                              <div className="bo-client-dd-sep" />
                              <button
                                type="button"
                                className="danger"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onNotify?.(
                                    'Acción protegida',
                                    'La eliminación de clientes está deshabilitada en el emulador.'
                                  );
                                }}
                              >
                                <Trash2 size={14} />
                                <span>Eliminar cliente</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pie de tabla */}
      <div className="bo-clients-footer">
        <span>Total {filteredClients.length} marcas blancas mostradas (210 items).</span>
        <div className="bo-clients-pager">
          <button type="button" disabled>
            «
          </button>
          <button type="button" className="active">
            1
          </button>
          <button type="button" disabled>
            »
          </button>
        </div>
      </div>
    </div>
  );
}
