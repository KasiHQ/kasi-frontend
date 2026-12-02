import { test, expect } from '@playwright/test';

const PUBLIC_ROUTES = [
  '/',
  '/how-it-works',
  '/features',
  '/features/sales-engine',
  '/features/fulfilment',
  '/features/delivery',
  '/features/payments',
  '/features/chats',
  '/features/customers',
  '/features/analytics',
  '/platforms',
  '/try',
  '/pricing',
  '/about',
  '/contact',
  '/market',
  '/privacy',
  '/terms',
  '/data-deletion',
  '/login',
  '/signup',
];

const BREAKPOINTS = [
  { name: 'mobile-375', width: 375, height: 812 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1280', width: 1280, height: 900 },
];

for (const bp of BREAKPOINTS) {
  test(`responsive overflow & forbidden branding check at ${bp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: bp.width, height: bp.height });

    for (const route of PUBLIC_ROUTES) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(180);

      const metrics = await page.evaluate(() => {
        const docWidth = document.documentElement.clientWidth;
        const scrollWidth = document.documentElement.scrollWidth;
        const bodyText = document.body.innerText || '';
        return {
          docWidth,
          scrollWidth,
          hasOverflow: scrollWidth > docWidth + 1,
          hasBloop: /\bBloop\b/i.test(bodyText),
          hasFramer: /Made in Framer/i.test(bodyText),
        };
      });

      expect(
        metrics.hasOverflow,
        `Horizontal overflow on ${route} at ${bp.width}px: scrollWidth=${metrics.scrollWidth}, clientWidth=${metrics.docWidth}`
      ).toBe(false);
      expect(metrics.hasBloop, `Forbidden "Bloop" branding found on ${route}`).toBe(false);
      expect(metrics.hasFramer, `Forbidden "Made in Framer" badge found on ${route}`).toBe(false);
    }
  });
}

test('mascot interactivity, hero LCP optimization, zero /auth/me on /, and SEO JSON-LD intact', async ({ page }) => {
  const authRequests: string[] = [];
  page.on('request', (req) => {
    if (req.url().includes('/api/auth/me')) {
      authRequests.push(req.url());
    }
  });

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });

  // 0. Zero blocking /api/auth/me calls on public landing page
  expect(authRequests).toEqual([]);

  // 1. Verify Hero LCP mascot is eager + fetchpriority=high + optimized sm WebP
  const heroMascotImg = page.locator('img[alt="Kasi 3D mascot"]');
  await expect(heroMascotImg).toHaveAttribute('loading', 'eager');
  await expect(heroMascotImg).toHaveAttribute('fetchpriority', 'high');
  await expect(heroMascotImg).toHaveAttribute('src', '/mascot/mascot-rig-base-sm.webp');

  // 2. Verify JSON-LD schemas (SoftwareApplication, Organization with 3 founders, FAQPage)
  const ldCount = await page.locator('script[type="application/ld+json"]').count();
  expect(ldCount).toBeGreaterThanOrEqual(3);
  const html = await page.content();
  expect(html).toContain('Temidayo Aderibigbe');
  expect(html).toContain('Omobolaji Durojaiye');
  expect(html).toContain('Euodia Peleg');

  // 3. Verify Hero Mascot renders and reacts to click with "Sale closed ✓" chip
  const heroMascot = page.locator('[aria-label*="Kasi 3D mascot"]').first();
  await expect(heroMascot).toBeVisible();
  await heroMascot.hover();
  await page.waitForTimeout(150);
  await heroMascot.click();
  await expect(page.locator('text=Sale closed ✓')).toBeVisible();
});

test('Navbar links, dropdowns (hover+click), and mobile menu switch pages quickly', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(err.message));

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/', { waitUntil: 'networkidle' });

  // Direct link: How it works (eager marketing bundle -> instant transition)
  await page.locator('header a', { hasText: 'How it works' }).first().click();
  await expect(page).toHaveURL(/\/how-it-works$/);
  await expect(page.locator('h1').first()).toContainText('See a real order happen');

  // Direct link: Pricing
  await page.locator('header a', { hasText: 'Pricing' }).first().click();
  await expect(page).toHaveURL(/\/pricing$/);
  await expect(page.locator('h1').first()).toContainText('pricing');

  // Features dropdown: clicking button right after hover must keep menu open, not close it
  const featuresBtn = page.locator('header button', { hasText: 'Features' }).first();
  await featuresBtn.click();
  await page.waitForTimeout(200);
  const salesEngineLink = page.locator('header a[href="/features/sales-engine"]').first();
  await expect(salesEngineLink).toBeVisible();
  await salesEngineLink.click();
  await expect(page).toHaveURL(/\/features\/sales-engine$/);

  // About dropdown: clicking button then picking Contact
  const aboutBtn = page.locator('header button', { hasText: 'About' }).first();
  await aboutBtn.click();
  await page.waitForTimeout(200);
  const contactLink = page.locator('header a[href="/contact"]').first();
  await expect(contactLink).toBeVisible();
  await contactLink.click();
  await expect(page).toHaveURL(/\/contact$/);

  // Mobile menu navigation at 375px
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.locator('button[aria-label="Toggle navigation menu"]').click();
  await page.locator('nav[aria-label="Mobile navigation"] a[href="/pricing"]').click();
  await expect(page).toHaveURL(/\/pricing$/);

  expect(consoleErrors).toEqual([]);
});

test('/mascot-lab enforces noindex, not linked in nav, and toggles states & reduced motion', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(err.message));

  await page.setViewportSize({ width: 1280, height: 860 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('a[href="/mascot-lab"]')).toHaveCount(0);

  await page.goto('/mascot-lab', { waitUntil: 'networkidle' });
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await expect(page.locator('[data-testid="surface-hero"]')).toBeVisible();
  await expect(page.locator('[data-testid="surface-footer"]')).toBeVisible();

  await page.locator('[data-testid="state-working"]').click();
  await expect(page.locator('[data-mascot-state="working"]').first()).toBeVisible();

  await page.locator('[data-testid="state-sleeping"]').click();
  await expect(page.locator('[data-mascot-state="sleeping"]').first()).toBeVisible();

  await page.locator('[data-testid="toggle-reduced-motion"]').click();
  await expect(page.locator('[data-testid="toggle-reduced-motion"]')).toHaveAttribute('aria-pressed', 'true');

  expect(consoleErrors).toEqual([]);
});
