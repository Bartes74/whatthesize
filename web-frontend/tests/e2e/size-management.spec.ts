import { test, expect } from '@playwright/test';

test.describe('Size Management', () => {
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

  test('should display size management page with all components', async ({ page }) => {
    await page.goto('/profile/sizes');
    
    // Check page title
    await expect(page.locator('h1')).toContainText('Size Management');
    
    // Check add button
    await expect(page.locator('text=Add Size Entry')).toBeVisible();
    
    // Check filters
    await expect(page.locator('text=Filters & Search')).toBeVisible();
    await expect(page.locator('input[placeholder*="Search"]')).toBeVisible();
    
    // Check sort controls
    await expect(page.locator('text=Sort by')).toBeVisible();
    
    // Check stats
    await expect(page.locator('text=Total Entries')).toBeVisible();
    await expect(page.locator('text=Brands')).toBeVisible();
    await expect(page.locator('text=Categories')).toBeVisible();
    await expect(page.locator('text=Filtered Results')).toBeVisible();
  });

  test('should display existing size entries', async ({ page }) => {
    await page.goto('/profile/sizes');
    
    // Check mock size entries
    await expect(page.locator('text=Nike')).toBeVisible();
    await expect(page.locator('text=Levi\'s')).toBeVisible();
    await expect(page.locator('text=Adidas')).toBeVisible();
    
    // Check categories
    await expect(page.locator('text=Shirts')).toBeVisible();
    await expect(page.locator('text=Pants')).toBeVisible();
    await expect(page.locator('text=Shoes')).toBeVisible();
  });

  test('should open add size entry form', async ({ page }) => {
    await page.goto('/profile/sizes');
    
    // Click add button
    await page.click('text=Add Size Entry');
    
    // Check modal is open
    await expect(page.locator('text=Add New Size Entry')).toBeVisible();
    
    // Check form fields
    await expect(page.locator('select[name="category"]')).toBeVisible();
    await expect(page.locator('input[name="brand"]')).toBeVisible();
    await expect(page.locator('input[name="size"]')).toBeVisible();
    await expect(page.locator('textarea[name="notes"]')).toBeVisible();
  });

  test('should validate required fields in add form', async ({ page }) => {
    await page.goto('/profile/sizes');
    
    // Open add form
    await page.click('text=Add Size Entry');
    
    // Try to submit without filling required fields
    await page.click('text=Add Size Entry');
    
    // Should show validation errors
    await expect(page.locator('text=Category is required')).toBeVisible();
    await expect(page.locator('text=Brand is required')).toBeVisible();
    await expect(page.locator('text=Size is required')).toBeVisible();
  });

  test('should add new size entry', async ({ page }) => {
    await page.goto('/profile/sizes');
    
    // Open add form
    await page.click('text=Add Size Entry');
    
    // Fill form
    await page.selectOption('select[name="category"]', 'shirts');
    await page.fill('input[name="brand"]', 'Test Brand');
    await page.fill('input[name="size"]', 'L');
    await page.fill('textarea[name="notes"]', 'Test notes');
    
    // Submit form
    await page.click('text=Add Size Entry');
    
    // Modal should close
    await expect(page.locator('text=Add New Size Entry')).not.toBeVisible();
    
    // New entry should appear in list
    await expect(page.locator('text=Test Brand')).toBeVisible();
  });

  test('should filter size entries by category', async ({ page }) => {
    await page.goto('/profile/sizes');
    
    // Expand filters
    await page.click('text=Expand');
    
    // Select category filter
    await page.selectOption('select[name="category"]', 'shirts');
    
    // Should show only shirts
    await expect(page.locator('text=Nike')).toBeVisible();
    await expect(page.locator('text=Levi\'s')).not.toBeVisible();
    await expect(page.locator('text=Adidas')).not.toBeVisible();
  });

  test('should filter size entries by brand', async ({ page }) => {
    await page.goto('/profile/sizes');
    
    // Expand filters
    await page.click('text=Expand');
    
    // Select brand filter
    await page.selectOption('select[name="brand"]', 'Nike');
    
    // Should show only Nike entries
    await expect(page.locator('text=Nike')).toBeVisible();
    await expect(page.locator('text=Levi\'s')).not.toBeVisible();
    await expect(page.locator('text=Adidas')).not.toBeVisible();
  });

  test('should search size entries', async ({ page }) => {
    await page.goto('/profile/sizes');
    
    // Type in search
    await page.fill('input[placeholder*="Search"]', 'Nike');
    
    // Should show only Nike entries
    await expect(page.locator('text=Nike')).toBeVisible();
    await expect(page.locator('text=Levi\'s')).not.toBeVisible();
    await expect(page.locator('text=Adidas')).not.toBeVisible();
  });

  test('should sort size entries', async ({ page }) => {
    await page.goto('/profile/sizes');
    
    // Change sort order
    await page.selectOption('select[name="sortBy"]', 'brand');
    await page.selectOption('select[name="sortOrder"]', 'asc');
    
    // Entries should be sorted by brand (Adidas, Levi's, Nike)
    const entries = page.locator('[data-testid="size-entry"]');
    await expect(entries.first()).toContainText('Adidas');
  });

  test('should edit size entry', async ({ page }) => {
    await page.goto('/profile/sizes');
    
    // Click edit button on first entry
    await page.click('[data-testid="edit-button"]:first-of-type');
    
    // Check edit modal is open
    await expect(page.locator('text=Edit Size Entry')).toBeVisible();
    
    // Check form is pre-filled
    await expect(page.locator('input[name="brand"]')).toHaveValue('Nike');
  });

  test('should delete size entry', async ({ page }) => {
    await page.goto('/profile/sizes');
    
    // Get initial count
    const initialCount = await page.locator('[data-testid="size-entry"]').count();
    
    // Click delete button on first entry
    await page.click('[data-testid="delete-button"]:first-of-type');
    
    // Confirm deletion
    await page.click('text=Delete');
    
    // Entry should be removed
    const newCount = await page.locator('[data-testid="size-entry"]').count();
    expect(newCount).toBe(initialCount - 1);
  });

  test('should display empty state when no entries', async ({ page }) => {
    // Mock empty state
    await page.route('**/api/size-entries', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([])
      });
    });
    
    await page.goto('/profile/sizes');
    
    // Should show empty state
    await expect(page.locator('text=No size entries found')).toBeVisible();
    await expect(page.locator('text=Get started by adding your first size entry')).toBeVisible();
    await expect(page.locator('text=Add Your First Size Entry')).toBeVisible();
  });

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/profile/sizes');
    
    // Check mobile layout
    await expect(page.locator('h1')).toContainText('Size Management');
    
    // Stats should be in single column
    const statsGrid = page.locator('.grid').first();
    await expect(statsGrid).toHaveClass(/grid-cols-1/);
    
    // Size entries should be in single column
    const entriesGrid = page.locator('.grid').last();
    await expect(entriesGrid).toHaveClass(/grid-cols-1/);
  });

  test('should be responsive on tablet', async ({ page }) => {
    // Set tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/profile/sizes');
    
    // Check tablet layout
    await expect(page.locator('h1')).toContainText('Size Management');
    
    // Stats should be in 2 columns
    const statsGrid = page.locator('.grid').first();
    await expect(statsGrid).toHaveClass(/md:grid-cols-2/);
    
    // Size entries should be in 2 columns
    const entriesGrid = page.locator('.grid').last();
    await expect(entriesGrid).toHaveClass(/md:grid-cols-2/);
  });

  test('should be responsive on desktop', async ({ page }) => {
    // Set desktop viewport
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/profile/sizes');
    
    // Check desktop layout
    await expect(page.locator('h1')).toContainText('Size Management');
    
    // Stats should be in 4 columns
    const statsGrid = page.locator('.grid').first();
    await expect(statsGrid).toHaveClass(/md:grid-cols-4/);
    
    // Size entries should be in 3 columns
    const entriesGrid = page.locator('.grid').last();
    await expect(entriesGrid).toHaveClass(/lg:grid-cols-3/);
  });
});

