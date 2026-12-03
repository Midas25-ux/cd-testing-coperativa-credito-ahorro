// Lógica pura del formulario: sin React, sin DOM.
// Devuelve el mensaje de error, o una cadena vacía si los datos son válidos.
export function validateSocioForm({ nombre, cedula }) {
  if (!nombre.trim()) return 'Nombre es obligatorio';
  if (!cedula.trim()) return 'Cedula es obligatorio';
  return '';
}
