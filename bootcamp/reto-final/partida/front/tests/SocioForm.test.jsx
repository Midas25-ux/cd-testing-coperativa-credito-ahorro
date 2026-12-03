import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import SocioForm from '../src/SocioForm.jsx';

// Llena el formulario como una persona: solo los campos que se le pasan
async function llenar(user, { nombre, cedula, saldo }) {
  if (nombre !== undefined) await user.type(screen.getByLabelText('Nombre'), nombre);
  if (cedula !== undefined) await user.type(screen.getByLabelText('Cedula'), cedula);
  if (saldo !== undefined) await user.type(screen.getByLabelText('Saldo ahorro'), saldo);
  await user.click(screen.getByRole('button', { name: 'Guardar' }));
}

describe('SocioForm', () => {
  it('should not submit and show the message when nombre is empty', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SocioForm onSubmit={onSubmit} />);

    await llenar(user, { cedula: '123', saldo: '100' });

    expect(screen.getByRole('alert')).toHaveTextContent('Nombre es obligatorio');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('should not submit and show the message when nombre has only spaces', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SocioForm onSubmit={onSubmit} />);

    await llenar(user, { nombre: '   ', cedula: '123', saldo: '100' });

    expect(screen.getByRole('alert')).toHaveTextContent('Nombre es obligatorio');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('should not submit and show the message when cedula is empty', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SocioForm onSubmit={onSubmit} />);

    await llenar(user, { nombre: 'Ana', saldo: '100' });

    expect(screen.getByRole('alert')).toHaveTextContent('Cedula es obligatorio');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('should submit the trimmed data with saldo_ahorro as a number', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<SocioForm onSubmit={onSubmit} />);

    await llenar(user, { nombre: '  Ana  ', cedula: ' 123 ', saldo: '100' });

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ nombre: 'Ana', cedula: '123', saldo_ahorro: 100 });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('should clear the fields after a successful save', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<SocioForm onSubmit={onSubmit} />);

    await llenar(user, { nombre: 'Ana', cedula: '123', saldo: '100' });

    expect(screen.getByLabelText('Nombre')).toHaveValue('');
    expect(screen.getByLabelText('Cedula')).toHaveValue('');
    expect(screen.getByLabelText('Saldo ahorro')).toHaveValue(null);
  });

  it('should show the error and keep the data when saving fails', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValue(new Error('cedula duplicada'));
    render(<SocioForm onSubmit={onSubmit} />);

    await llenar(user, { nombre: 'Ana', cedula: '123', saldo: '100' });

    expect(await screen.findByRole('alert')).toHaveTextContent('cedula duplicada');
    expect(screen.getByLabelText('Nombre')).toHaveValue('Ana');
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeEnabled();
  });

  it('should disable the button while saving', async () => {
    const user = userEvent.setup();
    let terminar;
    const onSubmit = vi.fn(() => new Promise((resolve) => (terminar = resolve)));
    render(<SocioForm onSubmit={onSubmit} />);

    await llenar(user, { nombre: 'Ana', cedula: '123', saldo: '100' });

    expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled();
    terminar();
    expect(await screen.findByRole('button', { name: 'Guardar' })).toBeEnabled();
  });
});
