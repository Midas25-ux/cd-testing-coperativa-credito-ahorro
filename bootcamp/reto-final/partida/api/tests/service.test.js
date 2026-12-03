import { describe, expect, it } from 'vitest';
import {
  createSociosService,
  MAX_SALDO_AHORRO,
  NotFoundError,
  validateSocio,
  ValidationError,
} from '../src/socios-service.js';
import { createMemoryRepository } from './memory-repository.js';

// Un socio válido que se reutiliza en cada test, cambiando solo el campo que se prueba
const valid = { nombre: 'Ana', cedula: '123', saldo_ahorro: 100 };

describe('validateSocio - saldo_ahorro (valores límite)', () => {
  it('should reject a negative saldo_ahorro', () => {
    // Arrange
    const data = { ...valid, saldo_ahorro: -1 };
    // Act + Assert
    expect(() => validateSocio(data)).toThrow(ValidationError);
  });

  it('should accept a saldo_ahorro of zero', () => {
    const data = { ...valid, saldo_ahorro: 0 };

    const result = validateSocio(data);

    expect(result.saldo_ahorro).toBe(0);
  });

  it('should accept the maximum saldo_ahorro', () => {
    const data = { ...valid, saldo_ahorro: MAX_SALDO_AHORRO };

    const result = validateSocio(data);

    expect(result.saldo_ahorro).toBe(MAX_SALDO_AHORRO);
  });

  it('should reject a saldo_ahorro above the maximum', () => {
    const data = { ...valid, saldo_ahorro: MAX_SALDO_AHORRO + 1 };

    expect(() => validateSocio(data)).toThrow(ValidationError);
  });

  it('should reject a saldo_ahorro that is not an integer', () => {
    const data = { ...valid, saldo_ahorro: 10.5 };

    expect(() => validateSocio(data)).toThrow(ValidationError);
  });
});

describe.each(['nombre', 'cedula'])('validateSocio - %s', (campo) => {
  it(`should reject an empty ${campo}`, () => {
    const data = { ...valid, [campo]: '' };

    expect(() => validateSocio(data)).toThrow(ValidationError);
  });

  it(`should reject a ${campo} with only spaces`, () => {
    const data = { ...valid, [campo]: '   ' };

    expect(() => validateSocio(data)).toThrow(ValidationError);
  });

  it(`should trim the spaces around ${campo}`, () => {
    const data = { ...valid, [campo]: '  Valor  ' };

    const result = validateSocio(data);

    expect(result[campo]).toBe('Valor');
  });
});

describe('validateSocio - registro válido', () => {
  it('should return exactly the three fields of a valid socio', () => {
    const result = validateSocio(valid);

    expect(result).toEqual({ nombre: 'Ana', cedula: '123', saldo_ahorro: 100 });
  });
});

describe('createSociosService', () => {
  // Notificador que no hace nada: aquí solo interesan las reglas del servicio
  const silentNotifier = { socioCreated: async () => {} };
  const existing = { id: 1, nombre: 'Ana', cedula: '123', saldo_ahorro: 100 };

  it('should list the socios of the repository', async () => {
    const service = createSociosService(createMemoryRepository([existing]), silentNotifier);

    const socios = await service.list();

    expect(socios).toEqual([existing]);
  });

  it('should get a socio by id', async () => {
    const service = createSociosService(createMemoryRepository([existing]), silentNotifier);

    const socio = await service.get(1);

    expect(socio).toEqual(existing);
  });

  it('should throw NotFoundError when getting an id that does not exist', async () => {
    const service = createSociosService(createMemoryRepository(), silentNotifier);

    await expect(service.get(99)).rejects.toThrow(NotFoundError);
  });

  it('should create a validated and trimmed socio', async () => {
    const repository = createMemoryRepository();
    const service = createSociosService(repository, silentNotifier);

    const created = await service.create({ nombre: '  Luis  ', cedula: ' 456 ', saldo_ahorro: 0 });

    expect(created).toEqual({ id: 1, nombre: 'Luis', cedula: '456', saldo_ahorro: 0 });
    expect(await repository.findById(created.id)).toEqual(created);
  });

  it('should not save a socio that breaks a rule', async () => {
    const repository = createMemoryRepository();
    const service = createSociosService(repository, silentNotifier);

    await expect(
      service.create({ nombre: 'Luis', cedula: '456', saldo_ahorro: MAX_SALDO_AHORRO + 1 }),
    ).rejects.toThrow(ValidationError);
    expect(await repository.findAll()).toEqual([]);
  });

  it('should remove an existing socio', async () => {
    const repository = createMemoryRepository([existing]);
    const service = createSociosService(repository, silentNotifier);

    await service.remove(1);

    expect(await repository.findById(1)).toBeNull();
  });

  it('should throw NotFoundError when removing an id that does not exist', async () => {
    const service = createSociosService(createMemoryRepository(), silentNotifier);

    await expect(service.remove(99)).rejects.toThrow(NotFoundError);
  });
});
