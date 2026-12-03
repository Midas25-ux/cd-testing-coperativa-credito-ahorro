import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Los tests de integración (misión 6) usan esta BD: la de compose.yaml
    env: {
      DATABASE_URL: process.env.DATABASE_URL ?? 'postgres://reto:reto@localhost:5737/socios',
    },
    // Los tests de integración comparten la BD: un archivo a la vez
    fileParallelism: false,
    coverage: {
      // Se mide la lógica de negocio. Quedan fuera el arranque y el notificador,
      // que representa un servicio externo.
      include: ['src/**'],
      exclude: ['src/server.js', 'src/notifier.js'],
      // Misión 2: la suite falla si la cobertura baja de 80 %
      thresholds: { lines: 80, branches: 80, functions: 80, statements: 80 },
    },
  },
});
