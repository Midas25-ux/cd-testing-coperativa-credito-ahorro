import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSociosService } from '../src/socios-service.js';
import { createMemoryRepository } from './memory-repository.js';

// Regla de ficha.md: al crear, el servicio avisa al notificador con el registro guardado;
// si el notificador falla, el registro se guarda igual.
const nuevo = { nombre: 'Ana', cedula: '123', saldo_ahorro: 100 };

afterEach(() => {
  vi.restoreAllMocks();
});

describe('SociosService + notificador (dobles de prueba)', () => {
  it('should notify once with the saved socio', async () => {
    // Arrange: mock que registra cómo lo llaman
    const notifier = { socioCreated: vi.fn() };
    const service = createSociosService(createMemoryRepository(), notifier);
    // Act
    const created = await service.create(nuevo);
    // Assert: una sola vez y con el registro guardado (con su id), no con los datos de entrada
    expect(notifier.socioCreated).toHaveBeenCalledExactlyOnceWith(created);
    expect(created).toEqual({ id: 1, ...nuevo });
  });

  it('should notify with the trimmed data that was saved', async () => {
    const notifier = { socioCreated: vi.fn() };
    const service = createSociosService(createMemoryRepository(), notifier);

    await service.create({ nombre: '  Ana  ', cedula: ' 123 ', saldo_ahorro: 100 });

    expect(notifier.socioCreated).toHaveBeenCalledExactlyOnceWith({ id: 1, ...nuevo });
  });

  it('should notify only after the socio is saved', async () => {
    const repository = createMemoryRepository();
    let guardadoAlNotificar = null;
    const notifier = {
      socioCreated: vi.fn(async (socio) => {
        guardadoAlNotificar = await repository.findById(socio.id);
      }),
    };
    const service = createSociosService(repository, notifier);

    const created = await service.create(nuevo);

    expect(guardadoAlNotificar).toEqual(created);
  });

  it('should not notify when the data is invalid', async () => {
    const notifier = { socioCreated: vi.fn() };
    const service = createSociosService(createMemoryRepository(), notifier);

    await expect(service.create({ ...nuevo, saldo_ahorro: 50001 })).rejects.toThrow();

    expect(notifier.socioCreated).not.toHaveBeenCalled();
  });

  it('should save the socio anyway when the notifier fails', async () => {
    // Arrange: stub que simula un servicio externo caído
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const repository = createMemoryRepository();
    const notifier = { socioCreated: vi.fn().mockRejectedValue(new Error('caído')) };
    const service = createSociosService(repository, notifier);
    // Act
    const created = await service.create(nuevo);
    // Assert: create termina bien y el registro quedó guardado
    expect(created).toEqual({ id: 1, ...nuevo });
    expect(await repository.findById(created.id)).toEqual(created);
    expect(notifier.socioCreated).toHaveBeenCalledOnce();
  });

  it('should log the error when the notifier fails', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const notifier = { socioCreated: vi.fn().mockRejectedValue(new Error('caído')) };
    const service = createSociosService(createMemoryRepository(), notifier);

    await service.create(nuevo);

    expect(consoleError).toHaveBeenCalledOnce();
    expect(consoleError.mock.calls[0][0]).toContain('caído');
  });

  it('should save the socio anyway when the notifier throws synchronously', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const repository = createMemoryRepository();
    const notifier = {
      socioCreated: vi.fn(() => {
        throw new Error('caído');
      }),
    };
    const service = createSociosService(repository, notifier);

    const created = await service.create(nuevo);

    expect(await repository.findById(created.id)).toEqual(created);
  });
});
