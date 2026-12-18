import { expect, test } from '@playwright/test'
import { consoleMessages } from './support'

test.beforeEach(async () => {
  test.skip(process.env.PACKAGE !== 'solid', 'Solid-only test')
})

test('a reload updates the mounted page instead of rendering it again', async ({ page }) => {
  consoleMessages.listen(page)

  await page.goto('/solid/fine-grained')

  await expect(page.locator('#foo')).toHaveText('foo prop is default')
  await expect(page.locator('#page-foo')).toHaveText('page.props.foo is default')
  await expect(consoleMessages.messages).toEqual([
    '[setup] foo prop is default',
    '[effect] foo prop is default',
    '[effect] untouched prop is same',
  ])

  // Local state and the DOM nodes have to survive the reload
  await page.locator('#count').click()
  await expect(page.locator('#count')).toHaveText('Count is 1')
  await page.locator('#foo').evaluate((element) => ((element as any).__marker = true))

  consoleMessages.messages = []
  await page.getByRole('button', { name: 'Reload', exact: true }).click()

  await expect(page.locator('#foo')).toHaveText('foo prop is bar')
  await expect(page.locator('#page-foo')).toHaveText('page.props.foo is bar')
  await expect(page.locator('#url')).toHaveText('page.url is /solid/fine-grained?foo=bar')
  await expect(page.locator('#count')).toHaveText('Count is 1')
  await expect(page.locator('#foo').evaluate((element) => (element as any).__marker)).resolves.toBe(true)

  // Only the effect that reads the changed prop runs
  await expect(consoleMessages.messages).toEqual(['[effect] foo prop is bar'])

  consoleMessages.messages = []
  await page.getByRole('button', { name: 'Partial reload', exact: true }).click()

  await expect(page.locator('#foo')).toHaveText('foo prop is baz')
  await expect(page.locator('#page-foo')).toHaveText('page.props.foo is baz')
  await expect(page.locator('#count')).toHaveText('Count is 1')
  await expect(consoleMessages.messages).toEqual(['[effect] foo prop is baz'])
})

test('list rows keep their elements when the server reorders them', async ({ page }) => {
  await page.goto('/solid/fine-grained')

  const rows = page.locator('li')

  await expect(rows).toHaveText(['One', 'Two', 'Three'])
  await rows.evaluateAll((elements) => elements.forEach((element) => ((element as any).__marker = element.textContent)))

  await page.getByRole('button', { name: 'Reverse items', exact: true }).click()

  await expect(rows).toHaveText(['Three', 'Two', 'One'])
  await expect(rows.evaluateAll((elements) => elements.map((element) => (element as any).__marker))).resolves.toEqual([
    'Three',
    'Two',
    'One',
  ])
})

test('an arrow function component as the layout is reported', async ({ page }) => {
  const errors: string[] = []

  page.on('pageerror', (error) => errors.push(error.message))

  await page.goto('/solid/arrow-layout')

  await expect.poll(() => errors.join('\n')).toContain('wrap it in an array: `Page.layout = [Layout]`')
})

test('an arrow function component works as a layout inside an array', async ({ page }) => {
  await page.goto('/solid/array-layout')

  await expect(page.locator('#layout h1')).toHaveText('Arrow layout in an array')
  await expect(page.locator('#layout #page')).toHaveText('Array layout page')
})

test('a form input whose value attribute changes without events updates the dirty state', async ({ page }) => {
  await page.goto('/form-component/controlled-input')

  await expect(page.getByText('Form is clean')).toBeVisible()

  await page.getByRole('button', { name: 'Select Netherlands' }).click()
  await expect(page.locator('#country')).toHaveValue('nl')
  await expect(page.getByText('Form is dirty')).toBeVisible()

  await page.getByRole('button', { name: 'Clear country' }).click()
  await expect(page.locator('#country')).toHaveValue('')
  await expect(page.getByText('Form is clean')).toBeVisible()
})
