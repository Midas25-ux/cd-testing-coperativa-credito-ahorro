import { useEffect, useState } from 'react';
import { createSocio, fetchSocios } from './api.js';
import SocioForm from './SocioForm.jsx';

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSocios()
      // Combina en lugar de reemplazar: conserva lo creado mientras la lista cargaba
      .then(
        (loaded) =>
          setItems((current) => [
            ...loaded,
            ...current.filter((item) => !loaded.some((x) => x.id === item.id)),
          ]),
        (err) => setError(err.message),
      )
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(socio) {
    const created = await createSocio(socio);
    setItems((current) => [...current, created]);
  }

  return (
    <main>
      <h1>Cooperativa de Ahorro y Credito — Socios</h1>
      {error && <p role="alert">{error}</p>}
      {loading && <p>Cargando…</p>}
      {!loading && !error && items.length === 0 && <p>Aún no hay registros.</p>}
      {items.length > 0 && (
        <ul aria-label="Socios">
          {items.map((item) => (
            <li key={item.id}>
              {item.nombre} — {item.cedula} ({item.saldo_ahorro})
            </li>
          ))}
        </ul>
      )}
      <SocioForm onSubmit={handleCreate} />
    </main>
  );
}
