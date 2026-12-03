// Notificador de ejemplo: avisa que se registró un elemento. En un sistema real
// enviaría un correo o llamaría a un servicio externo. En los tests se reemplaza
// por un doble de prueba (misión 5).
export function createLogNotifier() {
  return {
    async socioCreated(socio) {
      console.log(`Nuevo registro de socio: ${socio.nombre}`);
    },
  };
}
