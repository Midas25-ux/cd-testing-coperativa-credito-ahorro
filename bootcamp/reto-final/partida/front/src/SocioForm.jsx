import { useState } from 'react';
import { validateSocioForm } from './validate-form.js';

// Formulario de registro. Valida con validateSocioForm y delega el envío en onSubmit.
export default function SocioForm({ onSubmit }) {
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const socio = {
      nombre: form.get('nombre').trim(),
      cedula: form.get('cedula').trim(),
      saldo_ahorro: Number(form.get('saldo_ahorro')),
    };

    const validationError = validateSocioForm(socio);
    setError(validationError);
    if (validationError) return;

    // Deshabilita el botón mientras guarda: un doble clic no envía dos veces
    setSaving(true);
    try {
      await onSubmit(socio);
      event.target.reset();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-label="Nuevo registro">
      <label>
        Nombre
        <input name="nombre" />
      </label>
      <label>
        Cedula
        <input name="cedula" />
      </label>
      <label>
        Saldo ahorro
        <input name="saldo_ahorro" type="number" required />
      </label>
      <button type="submit" disabled={saving}>
        Guardar
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
