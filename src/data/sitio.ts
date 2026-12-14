// Datos del sitio y de su titular. Es el único lugar donde se definen: los usan
// la cabecera de cada página (SEO), los datos estructurados, el aviso legal y la
// política de privacidad. Si cambia algo aquí, cambia en todas partes a la vez.
//
// Campos legales:
// - `nombre` y `email` son obligatorios para publicar (RGPD art. 13: identidad y
//   contacto del responsable). scripts/check-seo.mjs hace fallar la publicación en
//   main si alguno queda vacío.
// - `nif` y `domicilio` solo son obligatorios si la web pasa a ser una actividad
//   económica (publicidad, venta, servicios profesionales): LSSI-CE art. 10.
//   Mientras sea un proyecto personal sin ingresos, pueden quedar vacíos.

export const sitio = {
  nombre: 'Observatorio Económico',
  descripcion:
    'Visualizaciones sobre la economía de Canarias y España con datos oficiales: vivienda, salarios, pensiones, turismo, población e inversión pública.',
  idioma: 'es-ES',
  // Fecha de la última revisión de los textos legales (AAAA-MM-DD).
  textosLegalesRevisados: '2026-12-14',
  // Licencia de los textos y gráficos propios. Los datos de origen mantienen la suya.
  licencia: {
    nombre: 'Creative Commons Reconocimiento 4.0 Internacional (CC BY 4.0)',
    url: 'https://creativecommons.org/licenses/by/4.0/deed.es',
  },
  repositorios: {
    web: 'https://github.com/dmaching/observatorio-web',
    datos: 'https://github.com/dmaching/pipelines-indicadores',
  },
} as const;

export const titular = {
  nombre: 'Daniel Machín González',
  // Correo de contacto público para el aviso legal y para ejercer derechos RGPD.
  // Pendiente de decidir: conviene una dirección dedicada al proyecto.
  email: '',
  descripcion: 'Ingeniero de datos con formación matemática.',
  // Perfiles públicos del autor (se usan en schema.org como sameAs).
  perfiles: ['https://github.com/dmaching'] as string[],
  nif: '',
  domicilio: '',
};

export const faltanDatosLegales = !titular.nombre.trim() || !titular.email.trim();
