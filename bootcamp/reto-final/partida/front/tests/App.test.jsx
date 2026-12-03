import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createSocio, fetchSocios } from '../src/api.js';
import App from '../src/App.jsx';

// El cliente HTTP se reemplaza: estos tests no usan red ni backend
vi.mock('../src/api.js');

const ana = { id: 1, nombre: 'Ana', cedula: '123', saldo_ahorro: 100 };

beforeEach(() => {
  vi.resetAllMocks();
});

describe('App', () => {
  it('should show the loading message while the list loads', () => {
    fetchSocios.mockReturnValue(new Promise(() => {}));

    render(<App />);

    expect(screen.getByText('Cargando…')).toBeInTheDocument();
  });

  it('should show the empty state when there are no socios', async () => {
    fetchSocios.mockResolvedValue([]);

    render(<App />);

    expect(await screen.findByText('Aún no hay registros.')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Socios' })).not.toBeInTheDocument();
    expect(screen.queryByText('Cargando…')).not.toBeInTheDocument();
  });

  it('should show each socio with its three fields', async () => {
    const luis = { id: 2, nombre: 'Luis', cedula: '456', saldo_ahorro: 0 };
    fetchSocios.mockResolvedValue([ana, luis]);

    render(<App />);

    const list = await screen.findByRole('list', { name: 'Socios' });
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Ana — 123 (100)');
    expect(items[1]).toHaveTextContent('Luis — 456 (0)');
    expect(list).toBeInTheDocument();
    expect(screen.queryByText('Aún no hay registros.')).not.toBeInTheDocument();
  });

  it('should show an alert when the list cannot be loaded', async () => {
    fetchSocios.mockRejectedValue(new Error('No se pudo cargar la lista'));

    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar la lista');
    expect(screen.queryByText('Aún no hay registros.')).not.toBeInTheDocument();
  });

  it('should add the created socio to the list', async () => {
    const user = userEvent.setup();
    const luis = { id: 2, nombre: 'Luis', cedula: '456', saldo_ahorro: 50 };
    fetchSocios.mockResolvedValue([ana]);
    createSocio.mockResolvedValue(luis);
    render(<App />);
    await screen.findByRole('list', { name: 'Socios' });

    await user.type(screen.getByLabelText('Nombre'), 'Luis');
    await user.type(screen.getByLabelText('Cedula'), '456');
    await user.type(screen.getByLabelText('Saldo ahorro'), '50');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(createSocio).toHaveBeenCalledExactlyOnceWith({ nombre: 'Luis', cedula: '456', saldo_ahorro: 50 });
    const items = await screen.findAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Ana — 123 (100)');
    expect(items[1]).toHaveTextContent('Luis — 456 (50)');
  });

  it('should keep a socio created while the list was still loading', async () => {
    const user = userEvent.setup();
    const luis = { id: 2, nombre: 'Luis', cedula: '456', saldo_ahorro: 50 };
    let cargar;
    fetchSocios.mockReturnValue(new Promise((resolve) => (cargar = resolve)));
    createSocio.mockResolvedValue(luis);
    render(<App />);

    await user.type(screen.getByLabelText('Nombre'), 'Luis');
    await user.type(screen.getByLabelText('Cedula'), '456');
    await user.type(screen.getByLabelText('Saldo ahorro'), '50');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));
    await screen.findByText('Luis — 456 (50)');
    cargar([ana, luis]);

    await screen.findByText('Ana — 123 (100)');
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[1]).toHaveTextContent('Luis — 456 (50)');
  });
});
