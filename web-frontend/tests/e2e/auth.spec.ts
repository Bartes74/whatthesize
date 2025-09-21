import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear any existing authentication state
    await page.context().clearCookies();
    await page.context().clearPermissions();
  });

  test('should redirect unauthenticated user to login page', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Should redirect to login page
    await expect(page).toHaveURL('/login');
    await expect(page.locator('h2')).toContainText('Sign in to your account');
  });

  test('should display login form with required fields', async ({ page }) => {
    await page.goto('/login');
    
    // Check form elements
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
    
    // Check form labels
    await expect(page.locator('label[for="email"]')).toContainText('Email address');
    await expect(page.locator('label[for="password"]')).toContainText('Password');
  });

  test('should validate email format', async ({ page }) => {
    await page.goto('/login');
    
    // Enter invalid email
    await page.fill('input[type="email"]', 'invalid-email');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Should show validation error
    await expect(page.locator('text=Invalid email address')).toBeVisible();
  });

  test('should validate password length', async ({ page }) => {
    await page.goto('/login');
    
    // Enter short password
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', '123');
    await page.click('button[type="submit"]');
    
    // Should show validation error
    await expect(page.locator('text=Password must be at least 8 characters')).toBeVisible();
  });

  test('should navigate to register page', async ({ page }) => {
    await page.goto('/login');
    
    // Click register link
    await page.click('text=Create your SizeVault account');
    
    // Should navigate to register page
    await expect(page).toHaveURL('/register');
    await expect(page.locator('h2')).toContainText('Create your SizeVault account');
  });

  test('should display register form with required fields', async ({ page }) => {
    await page.goto('/register');
    
    // Check form elements
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('input[name="confirmPassword"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
    
    // Check form labels
    await expect(page.locator('label[for="email"]')).toContainText('Email address');
    await expect(page.locator('label[for="password"]')).toContainText('Password');
    await expect(page.locator('label[for="confirmPassword"]')).toContainText('Confirm password');
  });

  test('should validate password confirmation', async ({ page }) => {
    await page.goto('/register');
    
    // Enter mismatched passwords
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.fill('input[name="confirmPassword"]', 'different123');
    await page.click('button[type="submit"]');
    
    // Should show validation error
    await expect(page.locator('text=Passwords don\'t match')).toBeVisible();
  });

  test('should navigate back to login from register', async ({ page }) => {
    await page.goto('/register');
    
    // Click login link
    await page.click('text=sign in to your existing account');
    
    // Should navigate to login page
    await expect(page).toHaveURL('/login');
    await expect(page.locator('h2')).toContainText('Sign in to your account');
  });

  test('should handle successful login (mock)', async ({ page }) => {
    await page.goto('/login');
    
    // Mock successful login response
    await page.route('**/auth/login', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          accessToken: 'mock-access-token',
          refreshToken: 'mock-refresh-token',
          expiresIn: 3600,
          user: {
            id: 'user-1',
            email: 'test@example.com',
            subscription: {
              tier: 'free',
              status: 'active'
            }
          }
        })
      });
    });
    
    // Fill login form
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Should redirect to dashboard
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('h1')).toContainText('SizeVault');
  });

  test('should handle successful registration (mock)', async ({ page }) => {
    await page.goto('/register');
    
    // Mock successful registration response
    await page.route('**/auth/register', async route => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          accessToken: 'mock-access-token',
          refreshToken: 'mock-refresh-token',
          expiresIn: 3600,
          user: {
            id: 'user-1',
            email: 'newuser@example.com',
            subscription: {
              tier: 'free',
              status: 'active'
            }
          }
        })
      });
    });
    
    // Fill registration form
    await page.fill('input[type="email"]', 'newuser@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.fill('input[name="confirmPassword"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Should redirect to dashboard
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('h1')).toContainText('SizeVault');
  });

  test('should handle login error', async ({ page }) => {
    await page.goto('/login');
    
    // Mock login error response
    await page.route('**/auth/login', async route => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Invalid credentials'
        })
      });
    });
    
    // Fill login form
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');
    
    // Should show error message
    await expect(page.locator('text=Invalid credentials')).toBeVisible();
  });
});

