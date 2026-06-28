import { test, expect } from '@playwright/test'

test('dashboard and builder experience are reachable', async ({ page }) => {
  await page.goto('http://localhost:5173')
  await expect(page.getByRole('heading', { name: /design, explain, and execute automations/i })).toBeVisible()
  await page.getByRole('button', { name: /create workflow/i }).click()
  await expect(page.getByRole('heading', { name: /node palette/i })).toBeVisible()
})
