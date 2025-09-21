import { test, expect } from '@playwright/test';

test.describe('Dashboard', () => {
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

  test('should display dashboard with all components', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Check header
    await expect(page.locator('h1')).toContainText('SizeVault');
    await expect(page.locator('text=Welcome back, test@example.com')).toBeVisible();
    
    // Check global search
    await expect(page.locator('input[placeholder*="Search"]')).toBeVisible();
    
    // Check stats cards
    await expect(page.locator('text=Size Entries')).toBeVisible();
    await expect(page.locator('text=Trusted Circles')).toBeVisible();
    await expect(page.locator('text=Secret Giver Tokens')).toBeVisible();
    await expect(page.locator('text=Brands Tracked')).toBeVisible();
    
    // Check quick actions
    await expect(page.locator('text=Quick Actions')).toBeVisible();
    await expect(page.locator('text=Add Size Entry')).toBeVisible();
    await expect(page.locator('text=Create Trusted Circle')).toBeVisible();
    await expect(page.locator('text=Secret Giver')).toBeVisible();
    
    // Check recent activity
    await expect(page.locator('text=Recent Activity')).toBeVisible();
    
    // Check size chart
    await expect(page.locator('text=Size Distribution')).toBeVisible();
  });

  test('should display stats with correct values', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Check stats values (from mock data)
    await expect(page.locator('text=12')).toBeVisible(); // Size Entries
    await expect(page.locator('text=2')).toBeVisible(); // Trusted Circles
    await expect(page.locator('text=5')).toBeVisible(); // Secret Giver Tokens
    await expect(page.locator('text=8')).toBeVisible(); // Brands Tracked
  });

  test('should handle quick action clicks', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Test Add Size Entry quick action
    await page.click('text=Add Size Entry');
    await expect(page).toHaveURL('/profile/sizes');
    
    // Go back to dashboard
    await page.goto('/dashboard');
    
    // Test Create Trusted Circle quick action
    await page.click('text=Create Trusted Circle');
    await expect(page).toHaveURL('/sharing/circles');
  });

  test('should display recent activity items', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Check recent activity items
    await expect(page.locator('text=Added Nike Air Max size')).toBeVisible();
    await expect(page.locator('text=Created "Family" circle')).toBeVisible();
    await expect(page.locator('text=Received Secret Giver request')).toBeVisible();
  });

  test('should display size distribution chart', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Check chart categories
    await expect(page.locator('text=Tops')).toBeVisible();
    await expect(page.locator('text=Bottoms')).toBeVisible();
    await expect(page.locator('text=Shoes')).toBeVisible();
    await expect(page.locator('text=Accessories')).toBeVisible();
  });

  test('should handle global search', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Type in global search
    await page.fill('input[placeholder*="Search"]', 'Nike');
    
    // Should show search results dropdown
    await expect(page.locator('[role="listbox"]')).toBeVisible();
    
    // Should show search results
    await expect(page.locator('text=Nike Air Max')).toBeVisible();
  });

  test('should handle logout', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Click logout button
    await page.click('text=Sign Out');
    
    // Should redirect to login page
    await expect(page).toHaveURL('/login');
  });

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard');
    
    // Check mobile layout
    await expect(page.locator('h1')).toContainText('SizeVault');
    
    // Global search should be visible but may be hidden on very small screens
    const searchInput = page.locator('input[placeholder*="Search"]');
    await expect(searchInput).toBeVisible();
    
    // Stats should be in single column on mobile
    const statsGrid = page.locator('.grid').first();
    await expect(statsGrid).toHaveClass(/grid-cols-1/);
  });

  test('should be responsive on tablet', async ({ page }) => {
    // Set tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/dashboard');
    
    // Check tablet layout
    await expect(page.locator('h1')).toContainText('SizeVault');
    
    // Stats should be in 2 columns on tablet
    const statsGrid = page.locator('.grid').first();
    await expect(statsGrid).toHaveClass(/md:grid-cols-2/);
  });

  test('should be responsive on desktop', async ({ page }) => {
    // Set desktop viewport
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/dashboard');
    
    // Check desktop layout
    await expect(page.locator('h1')).toContainText('SizeVault');
    
    // Stats should be in 4 columns on desktop
    const statsGrid = page.locator('.grid').first();
    await expect(statsGrid).toHaveClass(/lg:grid-cols-4/);
  });
});

