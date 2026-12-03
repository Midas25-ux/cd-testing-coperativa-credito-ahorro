// Reglas de negocio de: Socios (Cooperativa de Ahorro y Credito).
// No sabe nada de HTTP ni de la BD: recibe el repositorio y el notificador por
// parámetro, así se pueden reemplazar por dobles de prueba.

export class ValidationError extends Error {}
export class NotFoundError extends Error {}

export const MAX_SALDO_AHORRO = 50000;

export function validateSocio(data) {
  if (typeof data?.nombre !== 'string' || data.nombre.trim() === '') {
    throw new ValidationError('nombre is required');
  }
  if (typeof data.cedula !== 'string' || data.cedula.trim() === '') {
    throw new ValidationError('cedula is required');
  }
  if (!Number.isInteger(data.saldo_ahorro)) {
    throw new ValidationError('saldo_ahorro must be an integer');
  }
  if (data.saldo_ahorro < 0) {
    throw new ValidationError('saldo_ahorro cannot be negative');
  }
  if (data.saldo_ahorro > MAX_SALDO_AHORRO) {
    throw new ValidationError(`saldo_ahorro cannot be greater than ${MAX_SALDO_AHORRO}`);
  }
  return { nombre: data.nombre.trim(), cedula: data.cedula.trim(), saldo_ahorro: data.saldo_ahorro };
}

export function createSociosService(repository, notifier) {
  return {
    list: () => repository.findAll(),

    async get(id) {
      const socio = await repository.findById(id);
      if (!socio) throw new NotFoundError('socio not found');
      return socio;
    },

    async create(data) {
      const socio = await repository.create(validateSocio(data));
      // Si la notificación falla, el registro ya quedó guardado: se registra el error y se sigue
      try {
        await notifier.socioCreated(socio);
      } catch (err) {
        console.error(`No se pudo notificar el registro ${socio.id}: ${err.message}`);
      }
      return socio;
    },

    async remove(id) {
      const deleted = await repository.delete(id);
      if (!deleted) throw new NotFoundError('socio not found');
    },
  };
}
