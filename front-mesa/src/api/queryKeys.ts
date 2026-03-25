export const queryKeys = {
  // Auth / profile
  me: () => ['me'] as const,

  // Dashboard
  dashboard: () => ['dashboard'] as const,

  // Casos
  casos: {
    all: () => ['casos'] as const,
    list: (params?: object) => ['casos', 'list', params] as const,
    detail: (id: number) => ['casos', 'detail', id] as const,
    bitacora: (id: number) => ['casos', id, 'bitacora'] as const,
  },

  // Hardware catalogs
  clases: {
    all: () => ['clases'] as const,
    list: (params?: object) => ['clases', 'list', params] as const,
  },
  tipos: {
    all: () => ['tipos'] as const,
    list: (params?: object) => ['tipos', 'list', params] as const,
  },
  marcas: {
    all: () => ['marcas'] as const,
    list: (params?: object) => ['marcas', 'list', params] as const,
  },
  modelos: {
    all: () => ['modelos'] as const,
    list: (params?: object) => ['modelos', 'list', params] as const,
  },

  // Equipos
  equipos: {
    all: () => ['equipos'] as const,
    list: (params?: object) => ['equipos', 'list', params] as const,
    detail: (id: number) => ['equipos', 'detail', id] as const,
    historial: (id: number) => ['equipos', id, 'historial'] as const,
  },

  // Software
  productos: {
    all: () => ['productos'] as const,
    list: (params?: object) => ['productos', 'list', params] as const,
  },
  licencias: {
    all: () => ['licencias'] as const,
    list: (params?: object) => ['licencias', 'list', params] as const,
  },
  instalaciones: {
    list: (params?: object) => ['instalaciones', 'list', params] as const,
  },

  // Contratos & Proveedores
  proveedores: {
    all: () => ['proveedores'] as const,
    list: (params?: object) => ['proveedores', 'list', params] as const,
    detail: (id: number) => ['proveedores', 'detail', id] as const,
  },
  contratos: {
    all: () => ['contratos'] as const,
    list: (params?: object) => ['contratos', 'list', params] as const,
    detail: (id: number) => ['contratos', 'detail', id] as const,
    alertas: () => ['contratos', 'alertas'] as const,
  },

  // Organización
  circunscripciones: (params?: object) => ['circunscripciones', params] as const,
  distritos: (params?: object) => ['distritos', params] as const,
  ciudades: (params?: object) => ['ciudades', params] as const,
  edificios: (params?: object) => ['edificios', params] as const,
  juzgados: {
    all: () => ['juzgados'] as const,
    list: (params?: object) => ['juzgados', 'list', params] as const,
  },

  // Puestos
  puestos: {
    list: (params?: object) => ['puestos', 'list', params] as const,
    detail: (id: number) => ['puestos', 'detail', id] as const,
  },

  // Seguridad
  funciones: () => ['funciones'] as const,
  roles: {
    all: () => ['roles'] as const,
    list: (params?: object) => ['roles', 'list', params] as const,
    detail: (id: number) => ['roles', 'detail', id] as const,
  },
  usuarios: {
    all: () => ['usuarios'] as const,
    list: (params?: object) => ['usuarios', 'list', params] as const,
    detail: (id: number) => ['usuarios', 'detail', id] as const,
  },
};
