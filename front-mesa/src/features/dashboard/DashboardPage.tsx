import { useQuery } from '@tanstack/react-query';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Ticket, AlertTriangle, CheckCircle, FileWarning, RefreshCw } from 'lucide-react';
import { queryKeys } from '@/api/queryKeys';
import { dashboardApi } from '@/api/services';
import { PageHeader, Card, StatCard, alertaBadge } from '@/components/shared';
import { formatDateTime } from '@/lib/utils';

const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];
const PRIORITY_COLORS: Record<string, string> = { ALTA: '#ef4444', MEDIA: '#f59e0b', BAJA: '#10b981' };

export default function DashboardPage() {
  const { data, isLoading, refetch, dataUpdatedAt } = useQuery({
    queryKey: queryKeys.dashboard(),
    queryFn: dashboardApi.get,
    refetchInterval: 60_000,
  });

  if (isLoading) {
    return (
      <div className="page">
        <PageHeader title="Dashboard" />
        <div className="stats-row">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="stat-card stat-card--default">
              <div className="skeleton" style={{ width: '100%', height: 80, borderRadius: 8 }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="page">
      <PageHeader
        title="Dashboard"
        subtitle={`Actualizado ${formatDateTime(new Date(dataUpdatedAt).toISOString())}`}
        actions={
          <button className="btn btn--ghost btn--sm" onClick={() => refetch()} title="Actualizar">
            <RefreshCw size={14} /> Actualizar
          </button>
        }
      />

      {/* KPIs */}
      <div className="stats-row">
        <StatCard
          label="Casos abiertos"
          value={data.casosAbiertos}
          icon={<Ticket size={22} />}
          variant="default"
        />
        <StatCard
          label="Prioridad alta"
          value={data.casosPrioridadAlta}
          icon={<AlertTriangle size={22} />}
          variant="danger"
        />
        <StatCard
          label="Cerrados este mes"
          value={data.casosCerradosUltimoMes}
          icon={<CheckCircle size={22} />}
          variant="success"
        />
        <StatCard
          label="Contratos urgentes"
          value={data.contratosUrgentes}
          icon={<FileWarning size={22} />}
          variant="warning"
        />
        <StatCard
          label="Contratos por vencer"
          value={data.contratosPorVencer}
          icon={<FileWarning size={22} />}
          variant="warning"
          sub={`+ ${data.contratosUrgentes} urgentes`}
        />
      </div>

      {/* Charts row */}
      <div className="charts-grid">
        {/* Bar chart: nuevos vs cerrados por mes */}
        <Card>
          <h2 className="chart-title">Casos por mes</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.casosNuevosVsCerradosPorMes} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="mes" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
              <Tooltip
                contentStyle={{ background: 'var(--surface-elevated)', border: '1px solid var(--border)', borderRadius: 8 }}
                labelStyle={{ color: 'var(--text-primary)' }}
              />
              <Bar dataKey="nuevos" fill="#6366f1" radius={[4, 4, 0, 0]} name="Nuevos" />
              <Bar dataKey="cerrados" fill="#10b981" radius={[4, 4, 0, 0]} name="Cerrados" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Pie: por tipo de requerimiento */}
        <Card>
          <h2 className="chart-title">Casos por tipo</h2>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={data.casosPorTipoRequerimiento}
                dataKey="cantidad"
                nameKey="tipo"
                cx="50%"
                cy="50%"
                outerRadius={85}
                label={({ tipo, percent }) => `${tipo} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {data.casosPorTipoRequerimiento.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--surface-elevated)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Bar: por prioridad */}
        <Card>
          <h2 className="chart-title">Casos por prioridad</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart
              data={data.casosPorPrioridad}
              layout="vertical"
              margin={{ top: 8, right: 16, bottom: 8, left: 60 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
              <YAxis dataKey="prioridad" type="category" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
              <Tooltip contentStyle={{ background: 'var(--surface-elevated)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Bar dataKey="cantidad" radius={[0, 4, 4, 0]} name="Casos">
                {data.casosPorPrioridad.map((entry, i) => (
                  <Cell key={i} fill={PRIORITY_COLORS[entry.prioridad] ?? '#6366f1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}
