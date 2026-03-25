import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, History } from 'lucide-react';
import { queryKeys } from '@/api/queryKeys';
import { equiposApi } from '@/api/services';
import type { EquipoDto, EquipoHistorialDto } from '@/types';
import {
  PageHeader, Card, DataTable, Pagination, Column, Badge, Modal, activoBadge,
} from '@/components/shared';
import { formatDateTime } from '@/lib/utils';

const ESTADOS_EQUIPO = ['', 'OPERATIVO', 'EN_REPARACION', 'DADO_DE_BAJA', 'EN_DEPOSITO'];

function estadoEquipoBadge(e: string) {
  const map: Record<string, 'success' | 'warning' | 'danger' | 'default'> = {
    OPERATIVO: 'success',
    EN_REPARACION: 'warning',
    DADO_DE_BAJA: 'danger',
    EN_DEPOSITO: 'default',
  };
  return <Badge variant={map[e] ?? 'default'}>{e.replace(/_/g, ' ')}</Badge>;
}

export default function EquiposListPage() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [estado, setEstado] = useState('');
  const [historialEquipo, setHistorialEquipo] = useState<EquipoDto | null>(null);

  const params = {
    page, size: 20, sort: 'nroInventario,asc',
    ...(estado && { estado }),
    ...(search && { q: search }),
  };

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.equipos.list(params),
    queryFn: () => equiposApi.list(params),
  });

  const { data: historial, isLoading: histLoading } = useQuery<EquipoHistorialDto[]>({
    queryKey: queryKeys.equipos.historial(historialEquipo?.id ?? 0),
    queryFn: () => equiposApi.historial(historialEquipo!.id),
    enabled: !!historialEquipo,
  });

  const columns: Column<EquipoDto>[] = [
    { key: 'inv', header: 'Nº Inventario', width: '160px', render: r => <span className="monospace">{r.nroInventario}</span> },
    { key: 'serie', header: 'Nº Serie', width: '140px', render: r => <span className="text-secondary text-sm monospace">{r.nroSerie}</span> },
    { key: 'modelo', header: 'Modelo', render: r => <span>{r.modelo?.nombre} <span className="text-secondary">({r.modelo?.marca?.nombre})</span></span> },
    { key: 'tipo', header: 'Tipo/Clase', width: '140px', render: r => <span className="text-sm">{r.modelo?.tipo?.nombre} / {r.modelo?.tipo?.clase?.nombre}</span> },
    { key: 'estado', header: 'Estado', width: '150px', render: r => estadoEquipoBadge(r.estado) },
    { key: 'juzgado', header: 'Juzgado', render: r => <span className="text-sm">{r.juzgado?.nombre ?? '—'}</span> },
    { key: 'puesto', header: 'Puesto', width: '160px', render: r => <span className="text-sm text-secondary">{r.puestoTrabajo?.nombre ?? '—'}</span> },
    { key: 'activo', header: 'Activo', width: '80px', render: r => activoBadge(r.activo) },
    {
      key: 'actions', header: '', width: '40px', render: r => (
        <button
          className="btn btn--ghost btn--sm"
          title="Ver historial"
          onClick={e => { e.stopPropagation(); setHistorialEquipo(r); }}
        >
          <History size={14} />
        </button>
      )
    },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Equipos"
        breadcrumb={['Inventario', 'Equipos']}
        subtitle="Inventario de equipos hardware del Poder Judicial"
      />

      {/* Filters */}
      <Card>
        <div className="filter-bar">
          <div className="search-box">
            <Search size={16} className="search-box__icon" />
            <input
              className="search-box__input"
              placeholder="Buscar por N° inventario, serie..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(0); }}
            />
          </div>
          <select className="form-select" value={estado} onChange={e => { setEstado(e.target.value); setPage(0); }}>
            <option value="">Todos los estados</option>
            {ESTADOS_EQUIPO.filter(Boolean).map(e => <option key={e} value={e}>{e.replace(/_/g, ' ')}</option>)}
          </select>
        </div>
      </Card>

      <Card padding={false}>
        <DataTable
          columns={columns}
          data={data?.content ?? []}
          loading={isLoading}
          rowKey={r => r.id}
          emptyMessage="No hay equipos registrados"
        />
        {data?.page && (
          <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid var(--border)' }}>
            <Pagination page={data.page} onPageChange={setPage} />
          </div>
        )}
      </Card>

      {/* Historial Modal */}
      <Modal
        open={!!historialEquipo}
        onClose={() => setHistorialEquipo(null)}
        title={`Historial — ${historialEquipo?.nroInventario}`}
        size="lg"
      >
        {histLoading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : !historial?.length ? (
          <p className="text-secondary">Sin historial de cambios registrado.</p>
        ) : (
          <div className="bitacora-timeline">
            {historial.map(h => (
              <div key={h.id} className="bitacora-entry">
                <div className="bitacora-entry__dot" />
                <div className="bitacora-entry__body">
                  <div className="bitacora-entry__meta">
                    <strong>{h.campo}</strong>
                    <span className="text-secondary text-sm">{formatDateTime(h.modificadoEn)} · {h.modificadoPor}</span>
                  </div>
                  <p className="bitacora-entry__text">
                    <span className="text-secondary">{h.valorAnterior || '—'}</span>
                    {' → '}
                    <strong>{h.valorNuevo || '—'}</strong>
                    {h.motivo && <em> ({h.motivo})</em>}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
