import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Edit2, KeyRound, UserCheck, UserX, Search } from 'lucide-react';
import { queryKeys } from '@/api/queryKeys';
import { usuariosApi, rolesApi } from '@/api/services';
import type { UsuarioDto, UsuarioRequest } from '@/types';
import {
  PageHeader, Button, Card, DataTable, Pagination, Column,
  Badge, Modal, ConfirmDialog, activoBadge,
} from '@/components/shared';
import { getErrorMessage } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

export default function UsuariosPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState<UsuarioDto | null>(null);
  const [passUser, setPassUser] = useState<UsuarioDto | null>(null);
  const [toggleUser, setToggleUser] = useState<UsuarioDto | null>(null);

  const params = { page, size: 20, ...(search && { q: search }) };

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.usuarios.list(params),
    queryFn: () => usuariosApi.list(params),
  });

  const { data: rolesPage } = useQuery({
    queryKey: queryKeys.roles.list({ size: 100 }),
    queryFn: () => rolesApi.list({ size: 100 }),
  });

  const allRoles = rolesPage?.content ?? [];

  const invalidate = () => qc.invalidateQueries({ queryKey: queryKeys.usuarios.all() });

  const toggleMut = useMutation({
    mutationFn: (u: UsuarioDto) =>
      u.activo ? usuariosApi.desactivar(u.id) : usuariosApi.activar(u.id),
    onSuccess: () => { toast.success('Usuario actualizado'); setToggleUser(null); invalidate(); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const columns: Column<UsuarioDto>[] = [
    { key: 'user', header: 'Usuario', width: '130px', render: r => <span className="monospace">{r.username}</span> },
    { key: 'nombre', header: 'Nombre', render: r => <span>{r.nombre} {r.apellido}</span> },
    { key: 'email', header: 'Email', render: r => <span className="text-secondary text-sm">{r.email}</span> },
    {
      key: 'roles', header: 'Roles', render: r => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
          {r.roles.map(rol => <Badge key={rol.id} variant="purple">{rol.nombre}</Badge>)}
          {!r.roles.length && <span className="text-secondary text-sm">Sin roles</span>}
        </div>
      )
    },
    { key: 'activo', header: 'Estado', width: '90px', render: r => activoBadge(r.activo) },
    {
      key: 'actions', header: '', width: '120px', render: r => (
        <div style={{ display: 'flex', gap: '0.25rem' }}>
          <button className="btn btn--ghost btn--sm" title="Editar" onClick={e => { e.stopPropagation(); setEditUser(r); }}>
            <Edit2 size={14} />
          </button>
          <button className="btn btn--ghost btn--sm" title="Cambiar contraseña" onClick={e => { e.stopPropagation(); setPassUser(r); }}>
            <KeyRound size={14} />
          </button>
          <button className="btn btn--ghost btn--sm" title={r.activo ? 'Desactivar' : 'Activar'} onClick={e => { e.stopPropagation(); setToggleUser(r); }}>
            {r.activo ? <UserX size={14} /> : <UserCheck size={14} />}
          </button>
        </div>
      )
    },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Usuarios"
        breadcrumb={['Seguridad', 'Usuarios']}
        actions={
          <Button icon={<Plus size={16} />} onClick={() => setCreateOpen(true)}>Nuevo usuario</Button>
        }
      />

      <Card>
        <div className="filter-bar">
          <div className="search-box">
            <Search size={16} className="search-box__icon" />
            <input className="search-box__input" placeholder="Buscar usuario..." value={search}
              onChange={e => { setSearch(e.target.value); setPage(0); }} />
          </div>
        </div>
      </Card>

      <Card padding={false}>
        <DataTable columns={columns} data={data?.content ?? []} loading={isLoading} rowKey={r => r.id} />
        {data?.page && (
          <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid var(--border)' }}>
            <Pagination page={data.page} onPageChange={setPage} />
          </div>
        )}
      </Card>

      {/* Create / Edit modal */}
      <UsuarioModal
        open={createOpen || !!editUser}
        onClose={() => { setCreateOpen(false); setEditUser(null); }}
        usuario={editUser}
        roles={allRoles}
        onSuccess={() => { setCreateOpen(false); setEditUser(null); invalidate(); }}
      />

      {/* Change password modal */}
      <PassModal
        open={!!passUser}
        onClose={() => setPassUser(null)}
        usuario={passUser}
        onSuccess={() => setPassUser(null)}
      />

      {/* Toggle active confirm */}
      <ConfirmDialog
        open={!!toggleUser}
        onClose={() => setToggleUser(null)}
        onConfirm={() => toggleUser && toggleMut.mutate(toggleUser)}
        title={toggleUser?.activo ? 'Desactivar usuario' : 'Activar usuario'}
        message={`¿Confirma ${toggleUser?.activo ? 'desactivar' : 'activar'} al usuario "${toggleUser?.username}"?`}
        confirmLabel={toggleUser?.activo ? 'Desactivar' : 'Activar'}
        loading={toggleMut.isPending}
      />
    </div>
  );
}

// ── Sub-components ──────────────────────────────────
const usuarioSchema = z.object({
  username: z.string().min(1).max(50),
  nombre: z.string().min(1).max(100),
  apellido: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(8).optional().or(z.literal('')),
  rolIds: z.array(z.number()).optional(),
});
type UsuarioForm = z.infer<typeof usuarioSchema>;

function UsuarioModal({
  open, onClose, usuario, roles, onSuccess,
}: {
  open: boolean; onClose: () => void; usuario: UsuarioDto | null;
  roles: { id: number; nombre: string }[]; onSuccess: () => void;
}) {
  const isEdit = !!usuario;
  const [selectedRoles, setSelectedRoles] = useState<number[]>(usuario?.roles.map(r => r.id) ?? []);

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<UsuarioForm>({
    resolver: zodResolver(usuarioSchema),
    values: usuario ? { username: usuario.username, nombre: usuario.nombre, apellido: usuario.apellido, email: usuario.email, password: '' } : undefined,
  });

  const mut = useMutation({
    mutationFn: async (data: UsuarioForm) => {
      const payload: UsuarioRequest = {
        username: data.username,
        nombre: data.nombre,
        apellido: data.apellido,
        email: data.email,
        password: data.password ?? '',
        rolIds: selectedRoles,
      };
      if (isEdit) {
        await usuariosApi.update(usuario.id, payload);
        await usuariosApi.asignarRoles(usuario.id, { rolIds: selectedRoles });
      } else {
        await usuariosApi.create(payload);
      }
    },
    onSuccess: () => { toast.success(isEdit ? 'Usuario actualizado' : 'Usuario creado'); reset(); onSuccess(); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const toggleRole = (id: number) =>
    setSelectedRoles(prev => prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]);

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Editar usuario' : 'Nuevo usuario'} size="md"
      footer={
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button loading={isSubmitting} onClick={handleSubmit(d => mut.mutate(d))}>
            {isEdit ? 'Guardar' : 'Crear'}
          </Button>
        </div>
      }
    >
      <form className="form-grid" noValidate>
        <div className="form-group"><label className="form-label">Username</label>
          <input className="form-input" {...register('username')} readOnly={isEdit} />
          {errors.username && <span className="form-error">{errors.username.message}</span>}
        </div>
        <div className="form-group"><label className="form-label">Email</label>
          <input className="form-input" type="email" {...register('email')} />
          {errors.email && <span className="form-error">{errors.email.message}</span>}
        </div>
        <div className="form-group"><label className="form-label">Nombre</label>
          <input className="form-input" {...register('nombre')} />
        </div>
        <div className="form-group"><label className="form-label">Apellido</label>
          <input className="form-input" {...register('apellido')} />
        </div>
        {!isEdit && (
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Contraseña <span className="form-required">*</span></label>
            <input className="form-input" type="password" {...register('password')} />
            {errors.password && <span className="form-error">{errors.password.message}</span>}
          </div>
        )}
        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Roles</label>
          <div className="checkbox-group">
            {roles.map(r => (
              <label key={r.id} className="checkbox-item">
                <input type="checkbox" checked={selectedRoles.includes(r.id)} onChange={() => toggleRole(r.id)} />
                <span>{r.nombre}</span>
              </label>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
}

const passSchema = z.object({
  passwordActual: z.string().min(1),
  passwordNueva: z.string().min(8, 'Mínimo 8 caracteres'),
});

function PassModal({ open, onClose, usuario, onSuccess }: {
  open: boolean; onClose: () => void; usuario: UsuarioDto | null; onSuccess: () => void;
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<z.infer<typeof passSchema>>({
    resolver: zodResolver(passSchema),
  });

  const mut = useMutation({
    mutationFn: (data: z.infer<typeof passSchema>) =>
      usuariosApi.cambiarPassword(usuario!.id, data),
    onSuccess: () => { toast.success('Contraseña actualizada'); reset(); onSuccess(); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <Modal open={open} onClose={onClose} title={`Cambiar contraseña — ${usuario?.username}`} size="sm"
      footer={
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button loading={isSubmitting} onClick={handleSubmit(d => mut.mutate(d))}>Cambiar</Button>
        </div>
      }
    >
      <div className="form-group">
        <label className="form-label">Contraseña actual</label>
        <input className="form-input" type="password" {...register('passwordActual')} />
      </div>
      <div className="form-group">
        <label className="form-label">Nueva contraseña</label>
        <input className="form-input" type="password" {...register('passwordNueva')} />
        {errors.passwordNueva && <span className="form-error">{errors.passwordNueva.message}</span>}
      </div>
    </Modal>
  );
}
