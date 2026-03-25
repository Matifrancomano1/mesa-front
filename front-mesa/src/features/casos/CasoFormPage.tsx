import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Save, ArrowLeft } from 'lucide-react';
import { casosApi, juzgadosApi, equiposApi } from '@/api/services';
import { queryKeys } from '@/api/queryKeys';
import { PageHeader, Button, Card, FormField } from '@/components/shared';
import { getErrorMessage } from '@/lib/utils';

const schema = z.object({
  asunto: z.string().min(1, 'Obligatorio').max(250),
  descripcion: z.string().min(1, 'Obligatorio').max(2000),
  juzgadoId: z.coerce.number().min(1, 'Seleccionar juzgado'),
  prioridad: z.enum(['ALTA', 'MEDIA', 'BAJA']),
  tipoRequerimiento: z.enum(['HARDWARE', 'SOFTWARE', 'CONECTIVIDAD', 'OTRO']),
  referenteNombre: z.string().min(1, 'Obligatorio').max(150),
  referenteTelefono: z.string().max(50).optional(),
  equipoId: z.coerce.number().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

export default function CasoFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const casoId = Number(id);
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { prioridad: 'MEDIA', tipoRequerimiento: 'HARDWARE' },
  });

  const { data: caso } = useQuery({
    queryKey: queryKeys.casos.detail(casoId),
    queryFn: () => casosApi.get(casoId),
    enabled: isEdit,
  });

  const { data: juzgadosPage } = useQuery({
    queryKey: queryKeys.juzgados.list({ size: 200 }),
    queryFn: () => juzgadosApi.list({ size: 200 }),
  });

  const { data: equiposPage } = useQuery({
    queryKey: queryKeys.equipos.list({ size: 200 }),
    queryFn: () => equiposApi.list({ size: 200 }),
  });

  useEffect(() => {
    if (caso) {
      reset({
        asunto: caso.asunto,
        descripcion: caso.descripcion,
        juzgadoId: caso.juzgado.id,
        prioridad: caso.prioridad,
        tipoRequerimiento: caso.tipoRequerimiento,
        referenteNombre: caso.referenteNombre,
        referenteTelefono: caso.referenteTelefono ?? '',
        equipoId: caso.equipo?.id ?? null,
      });
    }
  }, [caso, reset]);

  const mut = useMutation({
    mutationFn: (data: FormData) => {
      const payload = {
        ...data,
        equipoId: data.equipoId || undefined,
      };
      return isEdit ? casosApi.update(casoId, payload) : casosApi.create(payload);
    },
    onSuccess: (result) => {
      toast.success(isEdit ? 'Caso actualizado' : 'Caso creado');
      qc.invalidateQueries({ queryKey: queryKeys.casos.all() });
      navigate(`/casos/${result.id}`);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <div className="page">
      <PageHeader
        title={isEdit ? 'Editar Caso' : 'Nuevo Caso'}
        breadcrumb={['Casos', isEdit ? 'Editar' : 'Nuevo']}
        actions={
          <Button variant="ghost" size="sm" icon={<ArrowLeft size={14} />} onClick={() => navigate(-1)}>
            Cancelar
          </Button>
        }
      />

      <div style={{ maxWidth: 700 }}>
        <Card>
        <form onSubmit={handleSubmit(data => mut.mutate(data))} noValidate>
          <div className="form-grid">
            <FormField label="Asunto" error={errors.asunto?.message} required>
              <input className="form-input" placeholder="Descripción breve del problema..." {...register('asunto')} />
            </FormField>

            <FormField label="Descripción" error={errors.descripcion?.message} required>
              <textarea className="form-input" rows={4} placeholder="Detalle completo del problema..." {...register('descripcion')} />
            </FormField>

            <FormField label="Juzgado" error={errors.juzgadoId?.message} required>
              <select className="form-select" {...register('juzgadoId')}>
                <option value={0}>Seleccionar juzgado...</option>
                {juzgadosPage?.content.map(j => (
                  <option key={j.id} value={j.id}>{j.nombre}</option>
                ))}
              </select>
            </FormField>

            <FormField label="Equipo afectado" error={errors.equipoId?.message}>
              <select className="form-select" {...register('equipoId')}>
                <option value="">Sin equipo asociado</option>
                {equiposPage?.content.map(e => (
                  <option key={e.id} value={e.id}>{e.nroInventario} — {e.modelo?.nombre}</option>
                ))}
              </select>
            </FormField>

            <FormField label="Prioridad" error={errors.prioridad?.message} required>
              <select className="form-select" {...register('prioridad')}>
                <option value="ALTA">Alta</option>
                <option value="MEDIA">Media</option>
                <option value="BAJA">Baja</option>
              </select>
            </FormField>

            <FormField label="Tipo de requerimiento" error={errors.tipoRequerimiento?.message} required>
              <select className="form-select" {...register('tipoRequerimiento')}>
                <option value="HARDWARE">Hardware</option>
                <option value="SOFTWARE">Software</option>
                <option value="CONECTIVIDAD">Conectividad</option>
                <option value="OTRO">Otro</option>
              </select>
            </FormField>

            <FormField label="Nombre del referente" error={errors.referenteNombre?.message} required>
              <input className="form-input" placeholder="Persona que reporta el problema" {...register('referenteNombre')} />
            </FormField>

            <FormField label="Teléfono del referente" error={errors.referenteTelefono?.message}>
              <input className="form-input" placeholder="Ej: 341-4123456" {...register('referenteTelefono')} />
            </FormField>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="submit" loading={isSubmitting} icon={<Save size={16} />}>
              {isEdit ? 'Guardar cambios' : 'Crear caso'}
            </Button>
          </div>
        </form>
        </Card>
      </div>
    </div>
  );
}
