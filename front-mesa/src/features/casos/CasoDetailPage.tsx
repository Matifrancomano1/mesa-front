import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  ArrowLeft, UserCheck, Play, CheckCircle, RefreshCw, Send, Loader2, MessageSquare
} from 'lucide-react';
import { queryKeys } from '@/api/queryKeys';
import { casosApi, usuariosApi } from '@/api/services';
import type { AsignarCasoRequest } from '@/types';
import {
  PageHeader, Button, Card, Badge, Modal, estadoCasoBadge, prioridadBadge,
} from '@/components/shared';
import { formatDateTime, formatRelative, getErrorMessage } from '@/lib/utils';
import { useAuth } from '@/features/auth/AuthContext';
import { useForm } from 'react-hook-form';

export default function CasoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const casoId = Number(id);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { hasFunction } = useAuth();

  const [asignarOpen, setAsignarOpen] = useState(false);
  const [cerrarOpen, setCerrarOpen] = useState(false);
  const [bitacoraText, setBitacoraText] = useState('');

  const { data: caso, isLoading } = useQuery({
    queryKey: queryKeys.casos.detail(casoId),
    queryFn: () => casosApi.get(casoId),
    enabled: !!casoId,
  });

  const { data: usuariosPage } = useQuery({
    queryKey: queryKeys.usuarios.list({ size: 100 }),
    queryFn: () => usuariosApi.list({ size: 100 }),
    enabled: asignarOpen,
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: queryKeys.casos.detail(casoId) });

  const iniciarMut = useMutation({
    mutationFn: () => casosApi.iniciar(casoId),
    onSuccess: () => { toast.success('Caso iniciado'); invalidate(); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const reabrirMut = useMutation({
    mutationFn: () => casosApi.reabrir(casoId),
    onSuccess: () => { toast.success('Caso reabierto'); invalidate(); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const bitacoraMut = useMutation({
    mutationFn: () => casosApi.addBitacora(casoId, { descripcion: bitacoraText }),
    onSuccess: () => { toast.success('Nota agregada'); setBitacoraText(''); invalidate(); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  if (isLoading) {
    return (
      <div className="page">
        <div className="loading-center"><Loader2 size={32} className="spin" /></div>
      </div>
    );
  }

  if (!caso) {
    return (
      <div className="page">
        <PageHeader title="Caso no encontrado" />
        <Button variant="ghost" icon={<ArrowLeft size={16} />} onClick={() => navigate('/casos')}>
          Volver
        </Button>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        title={caso.numeroCaso}
        breadcrumb={['Casos', caso.numeroCaso]}
        actions={
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button variant="ghost" size="sm" icon={<ArrowLeft size={14} />} onClick={() => navigate('/casos')}>
              Volver
            </Button>
            {/* State machine actions */}
            {caso.estado === 'SOLICITADO' && hasFunction('CASO_ASIGNAR') && (
              <Button size="sm" icon={<UserCheck size={14} />} onClick={() => setAsignarOpen(true)}>
                Asignar
              </Button>
            )}
            {caso.estado === 'ASIGNADO' && hasFunction('CASO_INICIAR') && (
              <Button size="sm" icon={<Play size={14} />} loading={iniciarMut.isPending} onClick={() => iniciarMut.mutate()}>
                Iniciar
              </Button>
            )}
            {caso.estado === 'EN_CURSO' && hasFunction('CASO_CERRAR') && (
              <Button size="sm" variant="danger" icon={<CheckCircle size={14} />} onClick={() => setCerrarOpen(true)}>
                Cerrar
              </Button>
            )}
            {caso.estado === 'CERRADO' && hasFunction('CASO_REABRIR') && (
              <Button size="sm" variant="secondary" icon={<RefreshCw size={14} />} loading={reabrirMut.isPending} onClick={() => reabrirMut.mutate()}>
                Reabrir
              </Button>
            )}
          </div>
        }
      />

      <div className="caso-layout">
        {/* Main info */}
        <div className="caso-main">
          <Card>
            <div className="caso-header-badges">
              {estadoCasoBadge(caso.estado)}
              {prioridadBadge(caso.prioridad)}
              <Badge variant="info">{caso.tipoRequerimiento.replace('_', ' ')}</Badge>
            </div>
            <h2 className="caso-asunto">{caso.asunto}</h2>
            <p className="caso-descripcion">{caso.descripcion}</p>
          </Card>

          {/* Resolución (if closed) */}
          {caso.resolucion && (
            <Card>
              <h3 className="section-title">Resolución</h3>
              <p className="caso-descripcion">{caso.resolucion}</p>
              {caso.fechaCierre && (
                <p className="text-secondary text-sm" style={{ marginTop: '0.5rem' }}>
                  Cerrado el {formatDateTime(caso.fechaCierre)}
                </p>
              )}
            </Card>
          )}

          {/* Bitácora */}
          <Card>
            <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MessageSquare size={16} /> Bitácora
            </h3>
            <div className="bitacora-timeline">
              {caso.bitacora.length === 0 && (
                <p className="text-secondary text-sm">Sin entradas en la bitácora.</p>
              )}
              {[...caso.bitacora].reverse().map(entry => (
                <div key={entry.id} className="bitacora-entry">
                  <div className="bitacora-entry__dot" />
                  <div className="bitacora-entry__body">
                    <div className="bitacora-entry__meta">
                      <strong>{entry.creadoPor}</strong>
                      <span className="text-secondary text-sm">{formatRelative(entry.creadoEn)}</span>
                    </div>
                    <p className="bitacora-entry__text">{entry.descripcion}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Add entry */}
            {caso.estado !== 'CERRADO' && (
              <div className="bitacora-add">
                <textarea
                  className="form-input"
                  rows={3}
                  placeholder="Agregar nota a la bitácora..."
                  value={bitacoraText}
                  onChange={e => setBitacoraText(e.target.value)}
                />
                <Button
                  size="sm"
                  icon={<Send size={14} />}
                  loading={bitacoraMut.isPending}
                  disabled={!bitacoraText.trim()}
                  onClick={() => bitacoraMut.mutate()}
                >
                  Agregar nota
                </Button>
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar info */}
        <div className="caso-sidebar">
          <Card>
            <h3 className="section-title">Información</h3>
            <dl className="info-list">
              <dt>Referente</dt>
              <dd>{caso.referenteNombre}</dd>
              {caso.referenteTelefono && <><dt>Teléfono</dt><dd>{caso.referenteTelefono}</dd></>}
              <dt>Juzgado</dt>
              <dd>{caso.juzgado?.nombre ?? '—'}</dd>
              {caso.equipo && <><dt>Equipo</dt><dd>{caso.equipo.nroInventario}</dd></>}
              <dt>Técnico</dt>
              <dd>{caso.tecnicoAsignado?.nombreCompleto ?? 'Sin asignar'}</dd>
              {caso.proveedor && <><dt>Proveedor</dt><dd>{caso.proveedor.razonSocial}</dd></>}
              <dt>Apertura</dt>
              <dd>{formatDateTime(caso.fechaApertura)}</dd>
              <dt>Creado por</dt>
              <dd>{caso.auditoria?.creadoPor ?? '—'}</dd>
            </dl>
          </Card>
        </div>
      </div>

      {/* Assign Modal */}
      <AsignarModal
        open={asignarOpen}
        onClose={() => setAsignarOpen(false)}
        casoId={casoId}
        usuarios={usuariosPage?.content ?? []}
        onSuccess={() => { setAsignarOpen(false); invalidate(); }}
      />

      {/* Cerrar Modal */}
      <CerrarModal
        open={cerrarOpen}
        onClose={() => setCerrarOpen(false)}
        casoId={casoId}
        onSuccess={() => { setCerrarOpen(false); invalidate(); }}
      />
    </div>
  );
}

function AsignarModal({
  open, onClose, casoId, usuarios, onSuccess,
}: {
  open: boolean; onClose: () => void; casoId: number;
  usuarios: { id: number; nombre: string; apellido: string }[];
  onSuccess: () => void;
}) {
  const [tecnicoId, setTecnicoId] = useState('');
  const [obs, setObs] = useState('');

  const mut = useMutation({
    mutationFn: () => {
      const req: AsignarCasoRequest = { tecnicoId: Number(tecnicoId), observacion: obs || undefined };
      return casosApi.asignar(casoId, req);
    },
    onSuccess: () => { toast.success('Caso asignado'); onSuccess(); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <Modal open={open} onClose={onClose} title="Asignar Caso"
      footer={
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button loading={mut.isPending} disabled={!tecnicoId} onClick={() => mut.mutate()}>
            Asignar
          </Button>
        </div>
      }
    >
      <div className="form-group">
        <label className="form-label">Técnico <span className="form-required">*</span></label>
        <select className="form-select" value={tecnicoId} onChange={e => setTecnicoId(e.target.value)}>
          <option value="">Seleccionar técnico...</option>
          {usuarios.map(u => (
            <option key={u.id} value={u.id}>{u.nombre} {u.apellido}</option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Observación</label>
        <textarea className="form-input" rows={3} value={obs} onChange={e => setObs(e.target.value)} />
      </div>
    </Modal>
  );
}

function CerrarModal({ open, onClose, casoId, onSuccess }: {
  open: boolean; onClose: () => void; casoId: number; onSuccess: () => void;
}) {
  const [resolucion, setResolucion] = useState('');
  const mut = useMutation({
    mutationFn: () => casosApi.cerrar(casoId, { resolucion }),
    onSuccess: () => { toast.success('Caso cerrado correctamente'); onSuccess(); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <Modal open={open} onClose={onClose} title="Cerrar Caso"
      footer={
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button variant="danger" loading={mut.isPending} disabled={!resolucion.trim()} onClick={() => mut.mutate()}>
            Cerrar Caso
          </Button>
        </div>
      }
    >
      <div className="form-group">
        <label className="form-label">Resolución <span className="form-required">*</span></label>
        <textarea
          className="form-input"
          rows={5}
          placeholder="Describir detalladamente cómo se resolvió el problema..."
          value={resolucion}
          onChange={e => setResolucion(e.target.value)}
        />
        <span className="form-hint">{resolucion.length}/3000 caracteres</span>
      </div>
    </Modal>
  );
}
