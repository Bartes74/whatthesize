import { test, expect } from '@playwright/test';

test.describe('Categories and Brands Management', () => {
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

  test('should display categories and brands page with tabs', async ({ page }) => {
    await page.goto('/profile/categories');
    
    // Check page title
    await expect(page.locator('h1')).toContainText('Category Management');
    
    // Check tabs
    await expect(page.locator('text=Categories')).toBeVisible();
    await expect(page.locator('text=Brands')).toBeVisible();
    await expect(page.locator('text=Conversions')).toBeVisible();
    
    // Check tab counts
    await expect(page.locator('text=3')).toBeVisible(); // Categories count
    await expect(page.locator('text=3')).toBeVisible(); // Brands count
    await expect(page.locator('text=2')).toBeVisible(); // Conversions count
  });

  test('should switch between tabs', async ({ page }) => {
    await page.goto('/profile/categories');
    
    // Default should be categories tab
    await expect(page.locator('text=Category Management')).toBeVisible();
    
    // Switch to brands tab
    await page.click('text=Brands');
    await expect(page.locator('text=Brand Management')).toBeVisible();
    
    // Switch to conversions tab
    await page.click('text=Conversions');
    await expect(page.locator('text=Size Conversion Manager')).toBeVisible();
    
    // Switch back to categories tab
    await page.click('text=Categories');
    await expect(page.locator('text=Category Management')).toBeVisible();
  });

  test('should display categories with correct data', async ({ page }) => {
    await page.goto('/profile/categories');
    
    // Check categories are displayed
    await expect(page.locator('text=Basic T-Shirts')).toBeVisible();
    await expect(page.locator('text=Denim Jeans')).toBeVisible();
    await expect(page.locator('text=Casual Shoes')).toBeVisible();
    
    // Check category types
    await expect(page.locator('text=Shirts')).toBeVisible();
    await expect(page.locator('text=Pants')).toBeVisible();
    await expect(page.locator('text=Shoes')).toBeVisible();
  });

  test('should add new category', async ({ page }) => {
    await page.goto('/profile/categories');
    
    // Click add category button
    await page.click('text=Add Category');
    
    // Fill form
    await page.fill('input[placeholder*="Category Name"]', 'Test Category');
    await page.selectOption('select[name="type"]', 'shirts');
    await page.fill('textarea[placeholder*="Description"]', 'Test description');
    
    // Submit form
    await page.click('text=Add Category');
    
    // New category should appear
    await expect(page.locator('text=Test Category')).toBeVisible();
  });

  test('should edit category', async ({ page }) => {
    await page.goto('/profile/categories');
    
    // Click edit button on first category
    await page.click('[data-testid="edit-category"]:first-of-type');
    
    // Check edit form is open
    await expect(page.locator('text=Edit Category')).toBeVisible();
    
    // Form should be pre-filled
    await expect(page.locator('input[name="name"]')).toHaveValue('Basic T-Shirts');
  });

  test('should delete category', async ({ page }) => {
    await page.goto('/profile/categories');
    
    // Get initial count
    const initialCount = await page.locator('[data-testid="category-card"]').count();
    
    // Click delete button on first category
    await page.click('[data-testid="delete-category"]:first-of-type');
    
    // Confirm deletion
    await page.click('text=Delete');
    
    // Category should be removed
    const newCount = await page.locator('[data-testid="category-card"]').count();
    expect(newCount).toBe(initialCount - 1);
  });

  test('should display brands with correct data', async ({ page }) => {
    await page.goto('/profile/categories');
    
    // Switch to brands tab
    await page.click('text=Brands');
    
    // Check brands are displayed
    await expect(page.locator('text=Nike')).toBeVisible();
    await expect(page.locator('text=Zara')).toBeVisible();
    await expect(page.locator('text=H&M')).toBeVisible();
    
    // Check brand descriptions
    await expect(page.locator('text=Sportswear and athletic apparel')).toBeVisible();
    await expect(page.locator('text=Fast fashion and trendy clothing')).toBeVisible();
  });

  test('should add new brand', async ({ page }) => {
    await page.goto('/profile/categories');
    
    // Switch to brands tab
    await page.click('text=Brands');
    
    // Click add brand button
    await page.click('text=Add Brand');
    
    // Fill form
    await page.fill('input[placeholder*="Brand Name"]', 'Test Brand');
    await page.fill('textarea[placeholder*="Description"]', 'Test brand description');
    await page.fill('input[placeholder*="Website"]', 'https://testbrand.com');
    
    // Submit form
    await page.click('text=Add Brand');
    
    // New brand should appear
    await expect(page.locator('text=Test Brand')).toBeVisible();
  });

  test('should display size conversions', async ({ page }) => {
    await page.goto('/profile/categories');
    
    // Switch to conversions tab
    await page.click('text=Conversions');
    
    // Check conversion groups are displayed
    await expect(page.locator('text=Nike - Shirts')).toBeVisible();
    await expect(page.locator('text=Zara - Pants')).toBeVisible();
    
    // Check conversion details
    await expect(page.locator('text=S')).toBeVisible();
    await expect(page.locator('text=M')).toBeVisible();
    await expect(page.locator('text=L')).toBeVisible();
  });

  test('should add new size conversion', async ({ page }) => {
    await page.goto('/profile/categories');
    
    // Switch to conversions tab
    await page.click('text=Conversions');
    
    // Click add conversion button
    await page.click('text=Add Conversion');
    
    // Fill form
    await page.selectOption('select[name="brand"]', 'Nike');
    await page.selectOption('select[name="category"]', 'shirts');
    await page.fill('input[name="fromSize"]', 'S');
    await page.fill('input[name="toSize"]', 'M');
    
    // Submit form
    await page.click('text=Add Conversion');
    
    // New conversion should appear
    await expect(page.locator('text=S')).toBeVisible();
    await expect(page.locator('text=M')).toBeVisible();
  });

  test('should display stats correctly', async ({ page }) => {
    await page.goto('/profile/categories');
    
    // Check stats
    await expect(page.locator('text=Active Categories')).toBeVisible();
    await expect(page.locator('text=Active Brands')).toBeVisible();
    await expect(page.locator('text=Size Conversions')).toBeVisible();
    
    // Check stats values
    await expect(page.locator('text=3')).toBeVisible(); // Active Categories
    await expect(page.locator('text=3')).toBeVisible(); // Active Brands
    await expect(page.locator('text=2')).toBeVisible(); // Size Conversions
  });

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/profile/categories');
    
    // Check mobile layout
    await expect(page.locator('h1')).toContainText('Category Management');
    
    // Tabs should be responsive
    await expect(page.locator('text=Categories')).toBeVisible();
    await expect(page.locator('text=Brands')).toBeVisible();
    await expect(page.locator('text=Conversions')).toBeVisible();
    
    // Stats should be in single column
    const statsGrid = page.locator('.grid').last();
    await expect(statsGrid).toHaveClass(/grid-cols-1/);
  });

  test('should be responsive on tablet', async ({ page }) => {
    // Set tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/profile/categories');
    
    // Check tablet layout
    await expect(page.locator('h1')).toContainText('Category Management');
    
    // Stats should be in 3 columns
    const statsGrid = page.locator('.grid').last();
    await expect(statsGrid).toHaveClass(/md:grid-cols-3/);
  });

  test('should be responsive on desktop', async ({ page }) => {
    // Set desktop viewport
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/profile/categories');
    
    // Check desktop layout
    await expect(page.locator('h1')).toContainText('Category Management');
    
    // Stats should be in 3 columns
    const statsGrid = page.locator('.grid').last();
    await expect(statsGrid).toHaveClass(/md:grid-cols-3/);
  });

  test('should handle empty state for categories', async ({ page }) => {
    // Mock empty categories
    await page.route('**/api/categories', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([])
      });
    });
    
    await page.goto('/profile/categories');
    
    // Should show empty state
    await expect(page.locator('text=No categories found')).toBeVisible();
    await expect(page.locator('text=Get started by adding your first category')).toBeVisible();
  });

  test('should handle empty state for brands', async ({ page }) => {
    // Mock empty brands
    await page.route('**/api/brands', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([])
      });
    });
    
    await page.goto('/profile/categories');
    
    // Switch to brands tab
    await page.click('text=Brands');
    
    // Should show empty state
    await expect(page.locator('text=No brands found')).toBeVisible();
    await expect(page.locator('text=Get started by adding your first brand')).toBeVisible();
  });

  test('should handle empty state for conversions', async ({ page }) => {
    // Mock empty conversions
    await page.route('**/api/conversions', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([])
      });
    });
    
    await page.goto('/profile/categories');
    
    // Switch to conversions tab
    await page.click('text=Conversions');
    
    // Should show empty state
    await expect(page.locator('text=No size conversions found')).toBeVisible();
    await expect(page.locator('text=Get started by adding your first conversion')).toBeVisible();
  });
});

