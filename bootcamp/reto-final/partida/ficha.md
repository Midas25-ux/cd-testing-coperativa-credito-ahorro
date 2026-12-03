# Ficha — Cooperativa de Ahorro y Credito

| Dato | Valor |
|---|---|
| Dominio | Cooperativa de Ahorro y Credito |
| Entidad | Socio (`socio`), plural Socios (`socios`) |
| Campos | `nombre` (texto, obligatorio), `cedula` (texto, obligatorio), `saldo_ahorro` (entero de 0 a 50000) |
| Backend | express |
| API | http://localhost:8337 |
| Frontend | http://localhost:4437 |
| BD PostgreSQL | `localhost:5737`, base `socios`, usuario y contraseña `reto` |

## Contrato del API

| Método | Ruta | Respuestas |
|---|---|---|
| `GET` | `/api/socios` | 200 con la lista, ordenada por `id` |
| `GET` | `/api/socios/{id}` | 200 con el registro · 404 `{"detail": "socio not found"}` |
| `POST` | `/api/socios` | 201 con el registro creado · 422 `{"detail": "..."}` |
| `DELETE` | `/api/socios/{id}` | 204 · 404 |

Reglas: `nombre` y `cedula` son obligatorios y se guardan sin espacios al inicio ni al final;
`saldo_ahorro` es un entero entre 0 y 50000, ambos incluidos. Al crear, el servicio avisa al notificador
con el registro guardado; si el notificador falla, el registro se guarda igual.

## Comandos (desde partida/)

| Para | Comando |
|---|---|
| Levantar la BD | `docker compose up -d --wait db` |
| Arrancar el backend | `cd api && pnpm start` |
| Tests del backend | `cd api && pnpm test` |
| Tests del front | `cd front && pnpm test` |
| Abrir el front | `cd front && pnpm dev --port 4437` |
| E2E (con el backend arriba) | `cd e2e && pnpm test` |
