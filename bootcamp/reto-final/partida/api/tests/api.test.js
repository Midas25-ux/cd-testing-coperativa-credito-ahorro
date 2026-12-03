import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createMemoryRepository } from './memory-repository.js';

const existing = { id: 1, nombre: 'Ana', cedula: '123', saldo_ahorro: 100 };
const nuevo = { nombre: 'Luis', cedula: '456', saldo_ahorro: 10 };

// Cada test monta su propia app: así ninguno ve los cambios de otro
const appWith = (items = []) => createApp(createMemoryRepository(items));

describe('GET /api/socios', () => {
  it('should respond 200 with the list as JSON', async () => {
    const app = appWith([existing]);

    const res = await request(app).get('/api/socios');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body).toEqual([existing]);
  });
});

describe('GET /api/socios/:id', () => {
  it('should respond 200 with the socio', async () => {
    const app = appWith([existing]);

    const res = await request(app).get('/api/socios/1');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body).toEqual(existing);
  });

  it('should respond 404 with detail for an unknown id', async () => {
    // Arrange
    const app = appWith();
    // Act
    const res = await request(app).get('/api/socios/99');
    // Assert
    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body).toEqual({ detail: 'socio not found' });
  });
});

describe('POST /api/socios', () => {
  it('should respond 201 with the created socio', async () => {
    const app = appWith();

    const res = await request(app).post('/api/socios').send(nuevo);

    expect(res.status).toBe(201);
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body).toEqual({ id: 1, ...nuevo });
  });

  it('should respond 422 with detail when saldo_ahorro is above the maximum', async () => {
    const app = appWith();

    const res = await request(app).post('/api/socios').send({ ...nuevo, saldo_ahorro: 50001 });

    expect(res.status).toBe(422);
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body).toEqual({ detail: expect.any(String) });
  });

  it('should respond 422 with detail when nombre is missing', async () => {
    const app = appWith();

    const res = await request(app).post('/api/socios').send({ ...nuevo, nombre: '' });

    expect(res.status).toBe(422);
    expect(res.body).toEqual({ detail: 'nombre is required' });
  });

  it.each([
    ['cedula is empty', { cedula: '' }, 'cedula is required'],
    ['nombre has only spaces', { nombre: '   ' }, 'nombre is required'],
    ['saldo_ahorro is negative', { saldo_ahorro: -1 }, 'saldo_ahorro cannot be negative'],
    ['saldo_ahorro is above the maximum', { saldo_ahorro: 50001 }, 'saldo_ahorro cannot be greater than 50000'],
    ['saldo_ahorro is not an integer', { saldo_ahorro: 10.5 }, 'saldo_ahorro must be an integer'],
    ['saldo_ahorro is a string', { saldo_ahorro: '10' }, 'saldo_ahorro must be an integer'],
  ])('should respond 422 with the exact detail when %s', async (_, cambio, detail) => {
    const app = appWith();

    const res = await request(app).post('/api/socios').send({ ...nuevo, ...cambio });

    expect(res.status).toBe(422);
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body).toEqual({ detail });
  });

  it('should respond 422 with detail when the body is missing', async () => {
    const app = appWith();

    const res = await request(app).post('/api/socios');

    expect(res.status).toBe(422);
    expect(res.body).toEqual({ detail: 'nombre is required' });
  });

  it('should respond 201 with the trimmed socio', async () => {
    const app = appWith();

    const res = await request(app)
      .post('/api/socios')
      .send({ nombre: '  Luis  ', cedula: ' 456 ', saldo_ahorro: 50000 });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: 1, nombre: 'Luis', cedula: '456', saldo_ahorro: 50000 });
  });

  it('should not list a socio that was rejected', async () => {
    const app = appWith();

    await request(app).post('/api/socios').send({ ...nuevo, saldo_ahorro: -1 });
    const res = await request(app).get('/api/socios');

    expect(res.body).toEqual([]);
  });
});

describe('DELETE /api/socios/:id', () => {
  it('should respond 204 without body and remove the socio', async () => {
    const app = appWith([existing]);

    const res = await request(app).delete('/api/socios/1');

    expect(res.status).toBe(204);
    expect(res.text).toBe('');
    const after = await request(app).get('/api/socios/1');
    expect(after.status).toBe(404);
  });

  it('should respond 404 with detail for an unknown id', async () => {
    const app = appWith();

    const res = await request(app).delete('/api/socios/99');

    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body).toEqual({ detail: 'socio not found' });
  });

  it('should keep the other socios when deleting one', async () => {
    const otro = { id: 2, nombre: 'Luis', cedula: '456', saldo_ahorro: 10 };
    const app = appWith([existing, otro]);

    await request(app).delete('/api/socios/1');
    const res = await request(app).get('/api/socios');

    expect(res.body).toEqual([otro]);
  });
});

describe('GET /api/socios with several socios', () => {
  it('should respond 200 with all the socios', async () => {
    const otro = { id: 2, nombre: 'Luis', cedula: '456', saldo_ahorro: 10 };
    const app = appWith([existing, otro]);

    const res = await request(app).get('/api/socios');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([existing, otro]);
  });

  it('should respond 200 with an empty list when there are no socios', async () => {
    const app = appWith();

    const res = await request(app).get('/api/socios');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body).toEqual([]);
  });
});
