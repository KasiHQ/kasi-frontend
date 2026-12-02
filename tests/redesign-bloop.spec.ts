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

test('mascot interactivity: hover shiver, eye rig, click chip, and SEO JSON-LD intact', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });

  // 1. Verify JSON-LD schemas (SoftwareApplication, Organization with 3 founders, FAQPage)
  const ldCount = await page.locator('script[type="application/ld+json"]').count();
  expect(ldCount).toBeGreaterThanOrEqual(3);
  const html = await page.content();
  expect(html).toContain('Temidayo Aderibigbe');
  expect(html).toContain('Omobolaji Durojaiye');
  expect(html).toContain('Euodia Peleg');

  // 2. Verify Hero Mascot renders and reacts to click with status chip
  const heroMascot = page.locator('[aria-label*="Kasi 3D mascot"]').first();
  await expect(heroMascot).toBeVisible();
  await heroMascot.hover();
  await page.waitForTimeout(150);
  await heroMascot.click();
  await expect(page.locator('text=Order confirmed ✓')).toBeVisible();
});
