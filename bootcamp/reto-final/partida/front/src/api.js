// Cliente HTTP del API. En los tests de componentes se reemplaza con vi.mock.
export async function fetchSocios() {
  const res = await fetch('/api/socios');
  if (!res.ok) throw new Error('No se pudo cargar la lista');
  return res.json();
}

export async function createSocio(socio) {
  const res = await fetch('/api/socios', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(socio),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.detail ?? 'No se pudo guardar');
  return body;
}
