// ──────────────────────────────────────────────────
// Common
// ──────────────────────────────────────────────────
export interface AuditoriaDto {
  creadoPor: string;
  creadoEn: string;
  modificadoPor: string;
  modificadoEn: string;
}

export interface PageMetadata {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface PageResponse<T> {
  content: T[];
  page: PageMetadata;
}

export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  validationErrors?: { field: string; message: string }[];
}

// ──────────────────────────────────────────────────
// Auth
// ──────────────────────────────────────────────────
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  usuario: UsuarioResumenDto;
}

export interface RefreshRequest {
  refreshToken: string;
}

// ──────────────────────────────────────────────────
// Organización Territorial
// ──────────────────────────────────────────────────
export interface CircunscripcionDto {
  id: number;
  nombre: string;
  codigo: string;
  activo: boolean;
  auditoria: AuditoriaDto;
}

export interface CircunscripcionRequest {
  nombre: string;
  codigo: string;
}

export interface DistritoDto {
  id: number;
  nombre: string;
  codigo: string;
  circunscripcion: CircunscripcionDto;
  activo: boolean;
  auditoria: AuditoriaDto;
}

export interface DistritoRequest {
  nombre: string;
  codigo: string;
  circunscripcionId: number;
}

export interface CiudadDto {
  id: number;
  nombre: string;
  distrito: DistritoDto;
  activo: boolean;
  auditoria: AuditoriaDto;
}

export interface CiudadRequest {
  nombre: string;
  distritoId: number;
}

export interface EdificioDto {
  id: number;
  nombre: string;
  direccion: string;
  ciudad: CiudadDto;
  activo: boolean;
  auditoria: AuditoriaDto;
}

export interface EdificioRequest {
  nombre: string;
  direccion: string;
  ciudadId: number;
}

export interface JuzgadoDto {
  id: number;
  nombre: string;
  codigo: string;
  edificio: EdificioDto;
  activo: boolean;
  auditoria: AuditoriaDto;
}

export interface JuzgadoRequest {
  nombre: string;
  codigo: string;
  edificioId: number;
}

// ──────────────────────────────────────────────────
// Hardware
// ──────────────────────────────────────────────────
export interface ClaseHardwareDto {
  id: number;
  nombre: string;
  descripcion: string;
  activo: boolean;
}

export interface ClaseHardwareRequest {
  nombre: string;
  descripcion?: string;
}

export interface TipoHardwareDto {
  id: number;
  nombre: string;
  clase: ClaseHardwareDto;
  activo: boolean;
}

export interface TipoHardwareRequest {
  nombre: string;
  claseId: number;
}

export interface MarcaDto {
  id: number;
  nombre: string;
  activo: boolean;
}

export interface MarcaRequest {
  nombre: string;
}

export interface ModeloDto {
  id: number;
  nombre: string;
  marca: MarcaDto;
  tipo: TipoHardwareDto;
  activo: boolean;
}

export interface ModeloRequest {
  nombre: string;
  marcaId: number;
  tipoId: number;
}

export type EstadoEquipo = 'OPERATIVO' | 'EN_REPARACION' | 'DADO_DE_BAJA' | 'EN_DEPOSITO';

export interface PuestoTrabajoResumenDto {
  id: number;
  nombre: string;
  juzgadoId: number;
}

export interface ContratoResumenDto {
  id: number;
  nombre: string;
  fechaFin: string;
  estadoAlerta: EstadoAlerta;
}

export interface EquipoDto {
  id: number;
  nroInventario: string;
  nroSerie: string;
  modelo: ModeloDto;
  juzgado: JuzgadoDto;
  puestoTrabajo?: PuestoTrabajoResumenDto;
  contrato?: ContratoResumenDto;
  estado: EstadoEquipo;
  observaciones?: string;
  activo: boolean;
  auditoria: AuditoriaDto;
}

export interface EquipoRequest {
  nroInventario: string;
  nroSerie: string;
  modeloId: number;
  juzgadoId: number;
  puestoTrabajoId?: number;
  contratoId?: number;
  estado: EstadoEquipo;
  observaciones?: string;
}

export interface EquipoHistorialDto {
  id: number;
  campo: string;
  valorAnterior: string;
  valorNuevo: string;
  modificadoPor: string;
  modificadoEn: string;
  motivo?: string;
}

// ──────────────────────────────────────────────────
// Software
// ──────────────────────────────────────────────────
export interface ProductoSoftwareDto {
  id: number;
  nombre: string;
  version: string;
  fabricante?: string;
  activo: boolean;
  auditoria: AuditoriaDto;
}

export interface ProductoSoftwareRequest {
  nombre: string;
  version: string;
  fabricante?: string;
}

export type TipoLicencia = 'OEM' | 'VOLUMEN' | 'SUSCRIPCION' | 'FREEWARE' | 'OPEN_SOURCE';

export interface LicenciaDto {
  id: number;
  producto: ProductoSoftwareDto;
  clave?: string;
  tipoLicencia: TipoLicencia;
  cantidadActivaciones: number;
  activacionesUsadas: number;
  fechaVencimiento?: string;
  activo: boolean;
  auditoria: AuditoriaDto;
}

export interface LicenciaRequest {
  productoId: number;
  clave?: string;
  tipoLicencia: TipoLicencia;
  cantidadActivaciones: number;
  fechaVencimiento?: string;
}

export interface InstalacionSoftwareDto {
  id: number;
  equipo: EquipoDto;
  licencia: LicenciaDto;
  fechaInstalacion: string;
  instaladoPor?: string;
  activo: boolean;
}

export interface InstalacionSoftwareRequest {
  equipoId: number;
  licenciaId: number;
  fechaInstalacion: string;
  instaladoPor?: string;
}

// ──────────────────────────────────────────────────
// Contratos y Proveedores
// ──────────────────────────────────────────────────
export interface ProveedorDto {
  id: number;
  razonSocial: string;
  cuit: string;
  contactoNombre?: string;
  contactoEmail?: string;
  contactoTelefono?: string;
  activo: boolean;
  auditoria: AuditoriaDto;
}

export interface ProveedorRequest {
  razonSocial: string;
  cuit: string;
  contactoNombre?: string;
  contactoEmail?: string;
  contactoTelefono?: string;
}

export type EstadoAlerta = 'VIGENTE' | 'POR_VENCER' | 'URGENTE' | 'VENCIDO';

export interface ContratoDto {
  id: number;
  nombre: string;
  proveedor: ProveedorDto;
  tipoCobertura?: string;
  fechaInicio: string;
  fechaFin: string;
  diasAlertaUrgente: number;
  diasAlertaPorVencer: number;
  estadoAlerta: EstadoAlerta;
  diasRestantes: number;
  equiposCubiertos: EquipoDto[];
  softwareCubierto: ProductoSoftwareDto[];
  activo: boolean;
  auditoria: AuditoriaDto;
}

export interface ContratoRequest {
  nombre: string;
  proveedorId: number;
  tipoCobertura?: string;
  fechaInicio: string;
  fechaFin: string;
  diasAlertaUrgente?: number;
  diasAlertaPorVencer?: number;
  equiposIds?: number[];
  softwareIds?: number[];
}

// ──────────────────────────────────────────────────
// Mesa de Ayuda (Casos)
// ──────────────────────────────────────────────────
export type EstadoCaso = 'SOLICITADO' | 'ASIGNADO' | 'EN_CURSO' | 'CERRADO';
export type PrioridadCaso = 'ALTA' | 'MEDIA' | 'BAJA';
export type TipoRequerimiento = 'HARDWARE' | 'SOFTWARE' | 'CONECTIVIDAD' | 'OTRO';

export interface BitacoraEntradaDto {
  id: number;
  descripcion: string;
  creadoPor: string;
  creadoEn: string;
}

export interface BitacoraEntradaRequest {
  descripcion: string;
}

export interface CasoDto {
  id: number;
  numeroCaso: string;
  asunto: string;
  descripcion: string;
  juzgado: JuzgadoDto;
  equipo?: EquipoDto;
  estado: EstadoCaso;
  prioridad: PrioridadCaso;
  tipoRequerimiento: TipoRequerimiento;
  referenteNombre: string;
  referenteTelefono?: string;
  tecnicoAsignado?: UsuarioResumenDto;
  proveedor?: ProveedorDto;
  contrato?: ContratoResumenDto;
  resolucion?: string;
  bitacora: BitacoraEntradaDto[];
  fechaApertura: string;
  fechaCierre?: string;
  auditoria: AuditoriaDto;
}

export interface CasoRequest {
  asunto: string;
  descripcion: string;
  juzgadoId: number;
  equipoId?: number;
  prioridad: PrioridadCaso;
  tipoRequerimiento: TipoRequerimiento;
  referenteNombre: string;
  referenteTelefono?: string;
}

export interface AsignarCasoRequest {
  tecnicoId: number;
  proveedorId?: number;
  contratoId?: number;
  observacion?: string;
}

export interface CerrarCasoRequest {
  resolucion: string;
}

// ──────────────────────────────────────────────────
// Puestos de Trabajo
// ──────────────────────────────────────────────────
export interface PuestoTrabajoDto {
  id: number;
  nombre: string;
  juzgado: JuzgadoDto;
  responsableNombre?: string;
  equipos: EquipoDto[];
  activo: boolean;
  auditoria: AuditoriaDto;
}

export interface PuestoTrabajoRequest {
  nombre: string;
  juzgadoId: number;
  responsableNombre?: string;
}

// ──────────────────────────────────────────────────
// Seguridad
// ──────────────────────────────────────────────────
export interface FuncionDto {
  id: number;
  codigo: string;
  descripcion: string;
  modulo: string;
  activo: boolean;
}

export interface RolDto {
  id: number;
  nombre: string;
  descripcion?: string;
  funciones: FuncionDto[];
  activo: boolean;
  auditoria: AuditoriaDto;
}

export interface RolRequest {
  nombre: string;
  descripcion?: string;
  funcionIds?: number[];
}

export interface UsuarioResumenDto {
  id: number;
  username: string;
  nombreCompleto: string;
}

export interface UsuarioDto {
  id: number;
  username: string;
  nombre: string;
  apellido: string;
  email: string;
  roles: RolDto[];
  activo: boolean;
  auditoria: AuditoriaDto;
}

export interface UsuarioRequest {
  username: string;
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  rolIds?: number[];
}

export interface CambioPasswordRequest {
  passwordActual: string;
  passwordNueva: string;
}

export interface AsignarRolesRequest {
  rolIds: number[];
}

// ──────────────────────────────────────────────────
// Dashboard
// ──────────────────────────────────────────────────
export interface DashboardDto {
  casosAbiertos: number;
  casosCerradosUltimoMes: number;
  casosPrioridadAlta: number;
  contratosUrgentes: number;
  contratosPorVencer: number;
  casosAsignadosAProveedor: number;
  casosPorTipoRequerimiento: { tipo: string; cantidad: number }[];
  casosPorPrioridad: { prioridad: string; cantidad: number }[];
  casosNuevosVsCerradosPorMes: { mes: string; nuevos: number; cerrados: number }[];
  calculadoEn: string;
}
