import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Edit2, ToggleLeft, ToggleRight } from 'lucide-react';
import { queryKeys } from '@/api/queryKeys';
import { rolesApi, funcionesApi } from '@/api/services';
import type { RolDto, FuncionDto } from '@/types';
import {
  PageHeader, Button, Card, DataTable, Column, Badge, Modal, activoBadge,
} from '@/components/shared';
import { getErrorMessage } from '@/lib/utils';

export default function RolesPage() {
  const qc = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [editRol, setEditRol] = useState<RolDto | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.roles.list(),
    queryFn: () => rolesApi.list({ size: 100 }),
  });

  const { data: funciones } = useQuery({
    queryKey: queryKeys.funciones(),
    queryFn: funcionesApi.list,
    enabled: createOpen || !!editRol,
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: queryKeys.roles.all() });

  const toggleMut = useMutation({
    mutationFn: (r: RolDto) => r.activo ? rolesApi.desactivar(r.id) : rolesApi.activar(r.id),
    onSuccess: () => { toast.success('Rol actualizado'); invalidate(); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const columns: Column<RolDto>[] = [
    { key: 'nombre', header: 'Nombre', width: '200px', render: r => <span className="monospace">{r.nombre}</span> },
    { key: 'desc', header: 'Descripción', render: r => <span className="text-secondary text-sm">{r.descripcion ?? '—'}</span> },
    {
      key: 'funciones', header: 'Funciones', render: r => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
          {r.funciones.slice(0, 5).map(f => <Badge key={f.id} variant="info">{f.codigo}</Badge>)}
          {r.funciones.length > 5 && <Badge variant="default">+{r.funciones.length - 5} más</Badge>}
          {!r.funciones.length && <span className="text-secondary text-sm">Sin funciones</span>}
        </div>
      )
    },
    { key: 'activo', header: 'Estado', width: '90px', render: r => activoBadge(r.activo) },
    {
      key: 'actions', header: '', width: '90px', render: r => (
        <div style={{ display: 'flex', gap: '0.25rem' }}>
          <button className="btn btn--ghost btn--sm" title="Editar" onClick={e => { e.stopPropagation(); setEditRol(r); }}>
            <Edit2 size={14} />
          </button>
          <button className="btn btn--ghost btn--sm" title={r.activo ? 'Desactivar' : 'Activar'} onClick={e => { e.stopPropagation(); toggleMut.mutate(r); }}>
            {r.activo ? <ToggleRight size={14} color="var(--color-success)" /> : <ToggleLeft size={14} />}
          </button>
        </div>
      )
    },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Roles y Funciones"
        breadcrumb={['Seguridad', 'Roles']}
        subtitle="Gestión de roles y asignación granular de funciones"
        actions={
          <Button icon={<Plus size={16} />} onClick={() => setCreateOpen(true)}>
            Nuevo rol
          </Button>
        }
      />

      <Card padding={false}>
        <DataTable
          columns={columns}
          data={data?.content ?? []}
          loading={isLoading}
          rowKey={r => r.id}
          emptyMessage="No hay roles definidos"
        />
      </Card>

      <RolModal
        open={createOpen || !!editRol}
        onClose={() => { setCreateOpen(false); setEditRol(null); }}
        rol={editRol}
        funciones={funciones ?? []}
        onSuccess={() => { setCreateOpen(false); setEditRol(null); invalidate(); }}
      />
    </div>
  );
}

// Group functions by module
function groupByModulo(funciones: FuncionDto[]): Record<string, FuncionDto[]> {
  return funciones.reduce((acc, f) => {
    const mod = f.modulo ?? 'GENERAL';
    if (!acc[mod]) acc[mod] = [];
    acc[mod].push(f);
    return acc;
  }, {} as Record<string, FuncionDto[]>);
}

function RolModal({ open, onClose, rol, funciones, onSuccess }: {
  open: boolean; onClose: () => void; rol: RolDto | null;
  funciones: FuncionDto[]; onSuccess: () => void;
}) {
  const isEdit = !!rol;
  const [nombre, setNombre] = useState(rol?.nombre ?? '');
  const [desc, setDesc] = useState(rol?.descripcion ?? '');
  const [selectedFns, setSelectedFns] = useState<number[]>(rol?.funciones.map(f => f.id) ?? []);

  // Reset state when modal opens with new rol data
  const groupedFns = groupByModulo(funciones);

  const toggleFn = (id: number) =>
    setSelectedFns(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);

  const toggleModule = (modFns: FuncionDto[]) => {
    const ids = modFns.map(f => f.id);
    const allSelected = ids.every(id => selectedFns.includes(id));
    if (allSelected) {
      setSelectedFns(prev => prev.filter(id => !ids.includes(id)));
    } else {
      setSelectedFns(prev => [...new Set([...prev, ...ids])]);
    }
  };

  const mut = useMutation({
    mutationFn: () => {
      const payload = { nombre, descripcion: desc, funcionIds: selectedFns };
      return isEdit ? rolesApi.update(rol.id, payload) : rolesApi.create(payload);
    },
    onSuccess: () => { toast.success(isEdit ? 'Rol actualizado' : 'Rol creado'); onSuccess(); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? `Editar: ${rol?.nombre}` : 'Nuevo rol'} size="lg"
      footer={
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button loading={mut.isPending} disabled={!nombre.trim()} onClick={() => mut.mutate()}>
            {isEdit ? 'Guardar' : 'Crear'}
          </Button>
        </div>
      }
    >
      <div className="form-group">
        <label className="form-label">Nombre del rol <span className="form-required">*</span></label>
        <input className="form-input" value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Ej: TECNICO_MESA" />
      </div>
      <div className="form-group">
        <label className="form-label">Descripción</label>
        <textarea className="form-input" rows={2} value={desc} onChange={e => setDesc(e.target.value)} />
      </div>

      <div className="form-group">
        <label className="form-label">Funciones asignadas ({selectedFns.length})</label>
        <div className="funciones-tree">
          {Object.entries(groupedFns).map(([modulo, fns]) => {
            const allSel = fns.every(f => selectedFns.includes(f.id));
            const someSel = fns.some(f => selectedFns.includes(f.id));
            return (
              <div key={modulo} className="funciones-module">
                <button
                  type="button"
                  className={`funciones-module__header ${allSel ? 'funciones-module__header--all' : someSel ? 'funciones-module__header--partial' : ''}`}
                  onClick={() => toggleModule(fns)}
                >
                  <span className="funciones-module__name">{modulo}</span>
                  <Badge variant={allSel ? 'success' : someSel ? 'warning' : 'default'}>
                    {fns.filter(f => selectedFns.includes(f.id)).length}/{fns.length}
                  </Badge>
                </button>
                <div className="funciones-list">
                  {fns.map(f => (
                    <label key={f.id} className="checkbox-item">
                      <input type="checkbox" checked={selectedFns.includes(f.id)} onChange={() => toggleFn(f.id)} />
                      <div>
                        <span className="monospace text-sm">{f.codigo}</span>
                        {f.descripcion && <span className="text-secondary text-sm"> — {f.descripcion}</span>}
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
          {!funciones.length && <p className="text-secondary text-sm">Cargando funciones...</p>}
        </div>
      </div>
    </Modal>
  );
}
