import { test, expect } from '@playwright/test';

test.describe('Responsive Design', () => {
  test.beforeEach(async ({ page }) => {
    // Mock authentication state
    await page.addInitScript(() => {
      localStorage.setItem('accessToken', 'mock-access-token');
      localStorage.setItem('refreshToken', 'mock-refresh-token');
      localStorage.setItem('user', JSON.stringify({
        id: 'user-1',
        email: 'test@example.com',
        subscription: {
          tier: 'free',
          status: 'active'
        }
      }));
    });
  });

  test.describe('Mobile (375x667)', () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
    });

    test('should display mobile navigation on dashboard', async ({ page }) => {
      await page.goto('/dashboard');
      
      // Check mobile header
      await expect(page.locator('h1')).toContainText('SizeVault');
      
      // Global search should be visible but may be hidden on very small screens
      const searchInput = page.locator('input[placeholder*="Search"]');
      await expect(searchInput).toBeVisible();
      
      // Stats should be in single column
      const statsGrid = page.locator('.grid').first();
      await expect(statsGrid).toHaveClass(/grid-cols-1/);
    });

    test('should display mobile navigation on profile pages', async ({ page }) => {
      await page.goto('/profile/sizes');
      
      // Check mobile header with hamburger menu
      await expect(page.locator('text=SizeVault')).toBeVisible();
      
      // Hamburger menu button should be visible
      await expect(page.locator('button[aria-label="Open main menu"]')).toBeVisible();
      
      // Sidebar should be hidden
      await expect(page.locator('aside')).toHaveClass(/hidden/);
    });

    test('should open mobile navigation menu', async ({ page }) => {
      await page.goto('/profile/sizes');
      
      // Click hamburger menu
      await page.click('button[aria-label="Open main menu"]');
      
      // Mobile menu should be visible
      await expect(page.locator('[role="dialog"]')).toBeVisible();
      
      // Check navigation items
      await expect(page.locator('text=Size Management')).toBeVisible();
      await expect(page.locator('text=Categories & Brands')).toBeVisible();
      await expect(page.locator('text=Profile Settings')).toBeVisible();
    });

    test('should display forms in single column on mobile', async ({ page }) => {
      await page.goto('/profile/sizes');
      
      // Open add form
      await page.click('text=Add Size Entry');
      
      // Form should be in single column
      const formGrid = page.locator('.grid').first();
      await expect(formGrid).toHaveClass(/grid-cols-1/);
    });

    test('should display buttons in full width on mobile', async ({ page }) => {
      await page.goto('/profile/sizes');
      
      // Open add form
      await page.click('text=Add Size Entry');
      
      // Buttons should be full width
      const buttons = page.locator('button[type="submit"], button:has-text("Cancel")');
      await expect(buttons.first()).toHaveClass(/w-full/);
    });
  });

  test.describe('Tablet (768x1024)', () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
    });

    test('should display tablet layout on dashboard', async ({ page }) => {
      await page.goto('/dashboard');
      
      // Check tablet layout
      await expect(page.locator('h1')).toContainText('SizeVault');
      
      // Stats should be in 2 columns
      const statsGrid = page.locator('.grid').first();
      await expect(statsGrid).toHaveClass(/md:grid-cols-2/);
    });

    test('should display tablet layout on profile pages', async ({ page }) => {
      await page.goto('/profile/sizes');
      
      // Check tablet layout
      await expect(page.locator('h1')).toContainText('Size Management');
      
      // Sidebar should be visible
      await expect(page.locator('aside')).toHaveClass(/lg:block/);
      
      // Stats should be in 2 columns
      const statsGrid = page.locator('.grid').first();
      await expect(statsGrid).toHaveClass(/md:grid-cols-2/);
    });

    test('should display forms in two columns on tablet', async ({ page }) => {
      await page.goto('/profile/sizes');
      
      // Open add form
      await page.click('text=Add Size Entry');
      
      // Form should be in two columns
      const formGrid = page.locator('.grid').first();
      await expect(formGrid).toHaveClass(/sm:grid-cols-2/);
    });
  });

  test.describe('Desktop (1280x720)', () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 });
    });

    test('should display desktop layout on dashboard', async ({ page }) => {
      await page.goto('/dashboard');
      
      // Check desktop layout
      await expect(page.locator('h1')).toContainText('SizeVault');
      
      // Stats should be in 4 columns
      const statsGrid = page.locator('.grid').first();
      await expect(statsGrid).toHaveClass(/lg:grid-cols-4/);
    });

    test('should display desktop layout on profile pages', async ({ page }) => {
      await page.goto('/profile/sizes');
      
      // Check desktop layout
      await expect(page.locator('h1')).toContainText('Size Management');
      
      // Sidebar should be visible
      await expect(page.locator('aside')).toHaveClass(/lg:block/);
      
      // Stats should be in 4 columns
      const statsGrid = page.locator('.grid').first();
      await expect(statsGrid).toHaveClass(/md:grid-cols-4/);
      
      // Size entries should be in 3 columns
      const entriesGrid = page.locator('.grid').last();
      await expect(entriesGrid).toHaveClass(/lg:grid-cols-3/);
    });

    test('should display forms in multiple columns on desktop', async ({ page }) => {
      await page.goto('/profile/sizes');
      
      // Open add form
      await page.click('text=Add Size Entry');
      
      // Form should be in multiple columns
      const formGrid = page.locator('.grid').first();
      await expect(formGrid).toHaveClass(/sm:grid-cols-2/);
    });
  });

  test.describe('Large Desktop (1920x1080)', () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 1920, height: 1080 });
    });

    test('should display large desktop layout', async ({ page }) => {
      await page.goto('/dashboard');
      
      // Check large desktop layout
      await expect(page.locator('h1')).toContainText('SizeVault');
      
      // Stats should be in 4 columns
      const statsGrid = page.locator('.grid').first();
      await expect(statsGrid).toHaveClass(/lg:grid-cols-4/);
    });

    test('should display large desktop layout on profile pages', async ({ page }) => {
      await page.goto('/profile/sizes');
      
      // Check large desktop layout
      await expect(page.locator('h1')).toContainText('Size Management');
      
      // Sidebar should be visible
      await expect(page.locator('aside')).toHaveClass(/lg:block/);
      
      // Size entries should be in 3 columns
      const entriesGrid = page.locator('.grid').last();
      await expect(entriesGrid).toHaveClass(/lg:grid-cols-3/);
    });
  });

  test.describe('Cross-device Navigation', () => {
    test('should maintain navigation state across devices', async ({ page }) => {
      // Start on mobile
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/profile/sizes');
      
      // Navigate to categories
      await page.click('button[aria-label="Open main menu"]');
      await page.click('text=Categories & Brands');
      
      // Should be on categories page
      await expect(page).toHaveURL('/profile/categories');
      
      // Switch to desktop
      await page.setViewportSize({ width: 1280, height: 720 });
      
      // Should still be on categories page
      await expect(page).toHaveURL('/profile/categories');
      
      // Sidebar should be visible
      await expect(page.locator('aside')).toHaveClass(/lg:block/);
    });

    test('should handle responsive tables', async ({ page }) => {
      await page.goto('/profile/categories');
      
      // Switch to conversions tab
      await page.click('text=Conversions');
      
      // Test on mobile
      await page.setViewportSize({ width: 375, height: 667 });
      
      // Table should have horizontal scroll
      const tableContainer = page.locator('.overflow-x-auto');
      await expect(tableContainer).toBeVisible();
      
      // Some columns should be hidden
      await expect(page.locator('th:has-text("Measurements")')).toHaveClass(/hidden/);
      await expect(page.locator('th:has-text("Notes")')).toHaveClass(/hidden/);
      
      // Test on desktop
      await page.setViewportSize({ width: 1280, height: 720 });
      
      // All columns should be visible
      await expect(page.locator('th:has-text("Measurements")')).toHaveClass(/sm:table-cell/);
      await expect(page.locator('th:has-text("Notes")')).toHaveClass(/md:table-cell/);
    });
  });

  test.describe('Touch Interactions', () => {
    test('should handle touch interactions on mobile', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/profile/sizes');
      
      // Test touch on add button
      await page.tap('text=Add Size Entry');
      
      // Modal should open
      await expect(page.locator('text=Add New Size Entry')).toBeVisible();
      
      // Test touch on cancel button
      await page.tap('text=Cancel');
      
      // Modal should close
      await expect(page.locator('text=Add New Size Entry')).not.toBeVisible();
    });

    test('should handle touch interactions on tablet', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.goto('/profile/sizes');
      
      // Test touch on add button
      await page.tap('text=Add Size Entry');
      
      // Modal should open
      await expect(page.locator('text=Add New Size Entry')).toBeVisible();
    });
  });
});

