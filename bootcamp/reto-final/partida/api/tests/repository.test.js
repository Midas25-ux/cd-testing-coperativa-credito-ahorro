import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createDb, createKnexRepository, ensureSchema } from '../src/repository.js';

// Integración con la BD real de compose.yaml (DATABASE_URL en vitest.config.js)
const db = createDb();
const repository = createKnexRepository(db);

beforeAll(() => ensureSchema(db));
afterAll(() => db.destroy());

// La tabla es compartida (E2E, registros a mano, el fantasma): cada test crea sus
// propios datos con un valor único y solo mira los suyos. Nunca se cuentan filas.
let seq = 0;
const unico = () => `Int ${Date.now()}-${++seq}`;
const socio = (saldo = 100) => ({ nombre: unico(), cedula: unico(), saldo_ahorro: saldo });

describe('createKnexRepository', () => {
  it('should create a socio and return it with a numeric id', async () => {
    const data = socio(0);

    const created = await repository.create(data);

    expect(created).toEqual({ id: expect.any(Number), ...data });
  });

  it('should find a created socio by its id', async () => {
    const created = await repository.create(socio());

    const found = await repository.findById(created.id);

    expect(found).toEqual(created);
  });

  it('should return null for an id that does not exist', async () => {
    const found = await repository.findById(2_000_000_000);

    expect(found).toBeNull();
  });

  it('should list the created socios in creation order', async () => {
    const first = await repository.create(socio());
    const second = await repository.create(socio());

    const all = await repository.findAll();
    const ids = all.map((s) => s.id);

    expect(all).toContainEqual(first);
    expect(all).toContainEqual(second);
    expect(ids.indexOf(first.id)).toBeLessThan(ids.indexOf(second.id));
  });

  it('should delete an existing socio and return true', async () => {
    const created = await repository.create(socio());

    const deleted = await repository.delete(created.id);

    expect(deleted).toBe(true);
    expect(await repository.findById(created.id)).toBeNull();
  });

  it('should return false when deleting an id that does not exist', async () => {
    const deleted = await repository.delete(2_000_000_000);

    expect(deleted).toBe(false);
  });

  it('should only delete the requested socio', async () => {
    const keep = await repository.create(socio());
    const remove = await repository.create(socio());

    await repository.delete(remove.id);

    expect(await repository.findById(keep.id)).toEqual(keep);
  });
});
