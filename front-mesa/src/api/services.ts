import client from './client';
import type {
  LoginRequest, LoginResponse,
  PageResponse,
  CasoDto, CasoRequest, AsignarCasoRequest, CerrarCasoRequest, BitacoraEntradaDto, BitacoraEntradaRequest,
  EquipoDto, EquipoRequest, EquipoHistorialDto,
  ClaseHardwareDto, ClaseHardwareRequest,
  TipoHardwareDto, TipoHardwareRequest,
  MarcaDto, MarcaRequest,
  ModeloDto, ModeloRequest,
  ProductoSoftwareDto, ProductoSoftwareRequest,
  LicenciaDto, LicenciaRequest,
  InstalacionSoftwareDto, InstalacionSoftwareRequest,
  ProveedorDto, ProveedorRequest,
  ContratoDto, ContratoRequest,
  CircunscripcionDto, CircunscripcionRequest,
  DistritoDto, DistritoRequest,
  CiudadDto, CiudadRequest,
  EdificioDto, EdificioRequest,
  JuzgadoDto, JuzgadoRequest,
  PuestoTrabajoDto, PuestoTrabajoRequest,
  FuncionDto,
  RolDto, RolRequest,
  UsuarioDto, UsuarioRequest, CambioPasswordRequest, AsignarRolesRequest,
  DashboardDto,
} from '@/types';

// ── Auth ──────────────────────────────────────────
export const authApi = {
  login: (data: LoginRequest) =>
    client.post<LoginResponse>('/auth/login', data).then(r => r.data),
  refresh: (data: { refreshToken: string }) =>
    client.post<LoginResponse>('/auth/refresh', data).then(r => r.data),
  logout: (data: { refreshToken: string }) =>
    client.post('/auth/logout', data),
};

// ── Dashboard ────────────────────────────────────
export const dashboardApi = {
  get: () => client.get<DashboardDto>('/dashboard').then(r => r.data),
};

// ── Casos ─────────────────────────────────────────
export const casosApi = {
  list: (params?: object) =>
    client.get<PageResponse<CasoDto>>('/casos', { params }).then(r => r.data),
  get: (id: number) =>
    client.get<CasoDto>(`/casos/${id}`).then(r => r.data),
  create: (data: CasoRequest) =>
    client.post<CasoDto>('/casos', data).then(r => r.data),
  update: (id: number, data: Partial<CasoRequest>) =>
    client.put<CasoDto>(`/casos/${id}`, data).then(r => r.data),
  asignar: (id: number, data: AsignarCasoRequest) =>
    client.patch<CasoDto>(`/casos/${id}/asignar`, data).then(r => r.data),
  iniciar: (id: number) =>
    client.patch<CasoDto>(`/casos/${id}/iniciar`).then(r => r.data),
  cerrar: (id: number, data: CerrarCasoRequest) =>
    client.patch<CasoDto>(`/casos/${id}/cerrar`, data).then(r => r.data),
  reabrir: (id: number) =>
    client.patch<CasoDto>(`/casos/${id}/reabrir`).then(r => r.data),
  addBitacora: (id: number, data: BitacoraEntradaRequest) =>
    client.post<BitacoraEntradaDto>(`/casos/${id}/bitacora`, data).then(r => r.data),
};

// ── Equipos ──────────────────────────────────────
export const equiposApi = {
  list: (params?: object) =>
    client.get<PageResponse<EquipoDto>>('/equipos', { params }).then(r => r.data),
  get: (id: number) =>
    client.get<EquipoDto>(`/equipos/${id}`).then(r => r.data),
  create: (data: EquipoRequest) =>
    client.post<EquipoDto>('/equipos', data).then(r => r.data),
  update: (id: number, data: EquipoRequest) =>
    client.put<EquipoDto>(`/equipos/${id}`, data).then(r => r.data),
  historial: (id: number) =>
    client.get<EquipoHistorialDto[]>(`/equipos/${id}/historial`).then(r => r.data),
};

// ── Hardware Catálogos ───────────────────────────
export const clasesApi = {
  list: (params?: object) =>
    client.get<PageResponse<ClaseHardwareDto>>('/hardware/clases', { params }).then(r => r.data),
  create: (data: ClaseHardwareRequest) =>
    client.post<ClaseHardwareDto>('/hardware/clases', data).then(r => r.data),
  activar: (id: number) =>
    client.patch<ClaseHardwareDto>(`/hardware/clases/${id}/activar`).then(r => r.data),
  desactivar: (id: number) =>
    client.patch<ClaseHardwareDto>(`/hardware/clases/${id}/desactivar`).then(r => r.data),
};

export const tiposApi = {
  list: (params?: object) =>
    client.get<PageResponse<TipoHardwareDto>>('/hardware/tipos', { params }).then(r => r.data),
  create: (data: TipoHardwareRequest) =>
    client.post<TipoHardwareDto>('/hardware/tipos', data).then(r => r.data),
};

export const marcasApi = {
  list: (params?: object) =>
    client.get<PageResponse<MarcaDto>>('/hardware/marcas', { params }).then(r => r.data),
  create: (data: MarcaRequest) =>
    client.post<MarcaDto>('/hardware/marcas', data).then(r => r.data),
};

export const modelosApi = {
  list: (params?: object) =>
    client.get<PageResponse<ModeloDto>>('/hardware/modelos', { params }).then(r => r.data),
  create: (data: ModeloRequest) =>
    client.post<ModeloDto>('/hardware/modelos', data).then(r => r.data),
};

// ── Software ──────────────────────────────────────
export const productosApi = {
  list: (params?: object) =>
    client.get<PageResponse<ProductoSoftwareDto>>('/software/productos', { params }).then(r => r.data),
  create: (data: ProductoSoftwareRequest) =>
    client.post<ProductoSoftwareDto>('/software/productos', data).then(r => r.data),
};

export const licenciasApi = {
  list: (params?: object) =>
    client.get<PageResponse<LicenciaDto>>('/software/licencias', { params }).then(r => r.data),
  create: (data: LicenciaRequest) =>
    client.post<LicenciaDto>('/software/licencias', data).then(r => r.data),
};

export const instalacionesApi = {
  list: (params?: object) =>
    client.get<PageResponse<InstalacionSoftwareDto>>('/software/instalaciones', { params }).then(r => r.data),
  create: (data: InstalacionSoftwareRequest) =>
    client.post<InstalacionSoftwareDto>('/software/instalaciones', data).then(r => r.data),
  delete: (id: number) =>
    client.delete(`/software/instalaciones/${id}`),
};

// ── Contratos & Proveedores ───────────────────────
export const proveedoresApi = {
  list: (params?: object) =>
    client.get<PageResponse<ProveedorDto>>('/proveedores', { params }).then(r => r.data),
  get: (id: number) =>
    client.get<ProveedorDto>(`/proveedores/${id}`).then(r => r.data),
  create: (data: ProveedorRequest) =>
    client.post<ProveedorDto>('/proveedores', data).then(r => r.data),
  update: (id: number, data: ProveedorRequest) =>
    client.put<ProveedorDto>(`/proveedores/${id}`, data).then(r => r.data),
};

export const contratosApi = {
  list: (params?: object) =>
    client.get<PageResponse<ContratoDto>>('/contratos', { params }).then(r => r.data),
  get: (id: number) =>
    client.get<ContratoDto>(`/contratos/${id}`).then(r => r.data),
  create: (data: ContratoRequest) =>
    client.post<ContratoDto>('/contratos', data).then(r => r.data),
  update: (id: number, data: ContratoRequest) =>
    client.put<ContratoDto>(`/contratos/${id}`, data).then(r => r.data),
  alertas: () =>
    client.get<ContratoDto[]>('/contratos/alertas').then(r => r.data),
};

// ── Organización ──────────────────────────────────
export const circunscripcionesApi = {
  list: (params?: object) =>
    client.get<PageResponse<CircunscripcionDto>>('/circunscripciones', { params }).then(r => r.data),
  create: (data: CircunscripcionRequest) =>
    client.post<CircunscripcionDto>('/circunscripciones', data).then(r => r.data),
};

export const distritosApi = {
  list: (params?: object) =>
    client.get<PageResponse<DistritoDto>>('/distritos', { params }).then(r => r.data),
  create: (data: DistritoRequest) =>
    client.post<DistritoDto>('/distritos', data).then(r => r.data),
};

export const ciudadesApi = {
  list: (params?: object) =>
    client.get<PageResponse<CiudadDto>>('/ciudades', { params }).then(r => r.data),
  create: (data: CiudadRequest) =>
    client.post<CiudadDto>('/ciudades', data).then(r => r.data),
};

export const edificiosApi = {
  list: (params?: object) =>
    client.get<PageResponse<EdificioDto>>('/edificios', { params }).then(r => r.data),
  create: (data: EdificioRequest) =>
    client.post<EdificioDto>('/edificios', data).then(r => r.data),
};

export const juzgadosApi = {
  list: (params?: object) =>
    client.get<PageResponse<JuzgadoDto>>('/juzgados', { params }).then(r => r.data),
  get: (id: number) =>
    client.get<JuzgadoDto>(`/juzgados/${id}`).then(r => r.data),
  create: (data: JuzgadoRequest) =>
    client.post<JuzgadoDto>('/juzgados', data).then(r => r.data),
  update: (id: number, data: JuzgadoRequest) =>
    client.put<JuzgadoDto>(`/juzgados/${id}`, data).then(r => r.data),
};

// ── Puestos de Trabajo ────────────────────────────
export const puestosApi = {
  list: (params?: object) =>
    client.get<PageResponse<PuestoTrabajoDto>>('/puestos', { params }).then(r => r.data),
  get: (id: number) =>
    client.get<PuestoTrabajoDto>(`/puestos/${id}`).then(r => r.data),
  create: (data: PuestoTrabajoRequest) =>
    client.post<PuestoTrabajoDto>('/puestos', data).then(r => r.data),
  update: (id: number, data: PuestoTrabajoRequest) =>
    client.put<PuestoTrabajoDto>(`/puestos/${id}`, data).then(r => r.data),
};

// ── Seguridad ─────────────────────────────────────
export const funcionesApi = {
  list: () => client.get<FuncionDto[]>('/seguridad/funciones').then(r => r.data),
};

export const rolesApi = {
  list: (params?: object) =>
    client.get<PageResponse<RolDto>>('/seguridad/roles', { params }).then(r => r.data),
  get: (id: number) =>
    client.get<RolDto>(`/seguridad/roles/${id}`).then(r => r.data),
  create: (data: RolRequest) =>
    client.post<RolDto>('/seguridad/roles', data).then(r => r.data),
  update: (id: number, data: RolRequest) =>
    client.put<RolDto>(`/seguridad/roles/${id}`, data).then(r => r.data),
  activar: (id: number) =>
    client.patch<RolDto>(`/seguridad/roles/${id}/activar`).then(r => r.data),
  desactivar: (id: number) =>
    client.patch<RolDto>(`/seguridad/roles/${id}/desactivar`).then(r => r.data),
};

export const usuariosApi = {
  list: (params?: object) =>
    client.get<PageResponse<UsuarioDto>>('/seguridad/usuarios', { params }).then(r => r.data),
  get: (id: number) =>
    client.get<UsuarioDto>(`/seguridad/usuarios/${id}`).then(r => r.data),
  create: (data: UsuarioRequest) =>
    client.post<UsuarioDto>('/seguridad/usuarios', data).then(r => r.data),
  update: (id: number, data: Partial<UsuarioRequest>) =>
    client.put<UsuarioDto>(`/seguridad/usuarios/${id}`, data).then(r => r.data),
  activar: (id: number) =>
    client.patch<UsuarioDto>(`/seguridad/usuarios/${id}/activar`).then(r => r.data),
  desactivar: (id: number) =>
    client.patch<UsuarioDto>(`/seguridad/usuarios/${id}/desactivar`).then(r => r.data),
  cambiarPassword: (id: number, data: CambioPasswordRequest) =>
    client.patch(`/seguridad/usuarios/${id}/password`, data),
  asignarRoles: (id: number, data: AsignarRolesRequest) =>
    client.put<UsuarioDto>(`/seguridad/usuarios/${id}/roles`, data).then(r => r.data),
};
