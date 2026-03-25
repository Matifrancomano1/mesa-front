import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, RefreshCw, Ticket } from 'lucide-react';
import { queryKeys } from '@/api/queryKeys';
import { casosApi, dashboardApi } from '@/api/services';
import type { CasoDto } from '@/types';
import {
  PageHeader, Button, Card, StatCard, DataTable, Pagination,
  Column, estadoCasoBadge, prioridadBadge,
} from '@/components/shared';
import { formatDateTime } from '@/lib/utils';
import { useAuth } from '@/features/auth/AuthContext';

const ESTADOS = ['', 'SOLICITADO', 'ASIGNADO', 'EN_CURSO', 'CERRADO'];
const PRIORIDADES = ['', 'ALTA', 'MEDIA', 'BAJA'];
const TIPOS = ['', 'HARDWARE', 'SOFTWARE', 'CONECTIVIDAD', 'OTRO'];

export default function CasosListPage() {
  const navigate = useNavigate();
  const { hasFunction } = useAuth();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [estado, setEstado] = useState('');
  const [prioridad, setPrioridad] = useState('');
  const [tipo, setTipo] = useState('');

  const params = {
    page,
    size: 20,
    sort: 'fechaApertura,desc',
    ...(estado && { estado }),
    ...(prioridad && { prioridad }),
    ...(tipo && { tipoRequerimiento: tipo }),
    ...(search && { q: search }),
  };

  const { data, isLoading, refetch } = useQuery({
    queryKey: queryKeys.casos.list(params),
    queryFn: () => casosApi.list(params),
  });

  const { data: stats } = useQuery({
    queryKey: queryKeys.dashboard(),
    queryFn: dashboardApi.get,
  });

  const columns: Column<CasoDto>[] = [
    { key: 'numero', header: 'N° Caso', width: '140px', render: r => <span className="monospace">{r.numeroCaso}</span> },
    { key: 'asunto', header: 'Asunto', render: r => <span className="text-ellipsis">{r.asunto}</span> },
    { key: 'estado', header: 'Estado', width: '110px', render: r => estadoCasoBadge(r.estado) },
    { key: 'prioridad', header: 'Prioridad', width: '90px', render: r => prioridadBadge(r.prioridad) },
    { key: 'tipo', header: 'Tipo', width: '120px', render: r => <span className="text-secondary text-sm">{r.tipoRequerimiento}</span> },
    { key: 'juzgado', header: 'Juzgado', render: r => <span className="text-sm">{r.juzgado?.nombre ?? '—'}</span> },
    { key: 'tecnico', header: 'Técnico', width: '150px', render: r => <span className="text-sm">{r.tecnicoAsignado?.nombreCompleto ?? '—'}</span> },
    { key: 'fecha', header: 'Apertura', width: '140px', render: r => <span className="text-sm text-secondary">{formatDateTime(r.fechaApertura)}</span> },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Casos de Soporte"
        breadcrumb={['Mesa de Ayuda', 'Casos']}
        actions={
          hasFunction('CASO_CREAR') && (
            <Button icon={<Plus size={16} />} onClick={() => navigate('/casos/nuevo')}>
              Nuevo Caso
            </Button>
          )
        }
      />

      {/* Stats row */}
      {stats && (
        <div className="stats-row">
          <StatCard label="Casos Abiertos" value={stats.casosAbiertos} icon={<Ticket size={22} />} variant="default" />
          <StatCard label="Prioridad Alta" value={stats.casosPrioridadAlta} icon={<Ticket size={22} />} variant="danger" />
          <StatCard label="Cerrados este mes" value={stats.casosCerradosUltimoMes} icon={<Ticket size={22} />} variant="success" />
          <StatCard label="Con proveedor" value={stats.casosAsignadosAProveedor} icon={<Ticket size={22} />} variant="warning" />
        </div>
      )}

      {/* Filters */}
      <Card>
        <div className="filter-bar">
          <div className="search-box">
            <Search size={16} className="search-box__icon" />
            <input
              className="search-box__input"
              placeholder="Buscar por asunto, número..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(0); }}
            />
          </div>
          <select className="form-select" value={estado} onChange={e => { setEstado(e.target.value); setPage(0); }}>
            <option value="">Todos los estados</option>
            {ESTADOS.filter(Boolean).map(e => <option key={e} value={e}>{e.replace('_', ' ')}</option>)}
          </select>
          <select className="form-select" value={prioridad} onChange={e => { setPrioridad(e.target.value); setPage(0); }}>
            <option value="">Todas las prioridades</option>
            {PRIORIDADES.filter(Boolean).map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className="form-select" value={tipo} onChange={e => { setTipo(e.target.value); setPage(0); }}>
            <option value="">Todos los tipos</option>
            {TIPOS.filter(Boolean).map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <Button variant="ghost" size="sm" icon={<RefreshCw size={14} />} onClick={() => refetch()}>
            Actualizar
          </Button>
        </div>
      </Card>

      {/* Table */}
      <Card padding={false}>
        <DataTable
          columns={columns}
          data={data?.content ?? []}
          loading={isLoading}
          rowKey={r => r.id}
          onRowClick={r => navigate(`/casos/${r.id}`)}
          emptyMessage="No hay casos con los filtros seleccionados"
        />
        {data?.page && (
          <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid var(--border)' }}>
            <Pagination page={data.page} onPageChange={setPage} />
          </div>
        )}
      </Card>
    </div>
  );
}
