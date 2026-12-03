import { expect, test } from '@playwright/test';

test('should show the new member in the list after saving the form', async ({ page }) => {
  // Arrange: nombre único para no chocar con datos de ejecuciones anteriores
  const name = `Socio E2E ${Date.now()}`;
  await page.goto('/');

  // Act: la persona llena el formulario y guarda
  await page.getByLabel('Nombre').fill(name);
  await page.getByLabel('Cedula').fill('numero de cedula');
  await page.getByLabel('Saldo ahorro').fill('50000');
  await page.getByRole('button', { name: 'Guardar' }).click();

  // Assert: el socio aparece en la lista con sus tres campos (Playwright espera solo, sin sleeps)
  await expect(page.getByRole('list', { name: 'Socios' })).toContainText(`${name} — numero de cedula (50000)`);
});

test('should show an error when name is empty', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('Cedula').fill('numero de cedula');
  await page.getByLabel('Saldo ahorro').fill('50000');
  await page.getByRole('button', { name: 'Guardar' }).click();

  await expect(page.getByRole('alert')).toHaveText('Nombre es obligatorio');
});

test('should show an error when cedula is empty', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('Nombre').fill('Socio sin cédula');
  await page.getByLabel('Saldo ahorro').fill('50000');
  await page.getByRole('button', { name: 'Guardar' }).click();

  await expect(page.getByRole('alert')).toHaveText('Cedula es obligatorio');
});
    