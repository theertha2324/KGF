import { test, expect } from '@playwright/test';

test.describe('Rocky Bhai Portfolio Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Navigate to the portfolio site served by Vite
    await page.goto('/');
  });

  test('should display the correct SEO title and description', async ({ page }) => {
    // Verify Page Title
    await expect(page).toHaveTitle(/Rocky Bhai | The Emperor of KGF/i);

    // Verify Meta Description
    const metaDescription = await page.locator('meta[name="description"]').getAttribute('content');
    expect(metaDescription).toContain('Kolar Gold Fields');
    expect(metaDescription).toContain('CEO of India');
    expect(metaDescription).toContain('Reena Desai');
  });

  test('should present accurate biographical timeline of Rocky Bhai', async ({ page }) => {
    // Verify sections and key story beats of Rocky Bhai from KGF Chapter 1 & 2
    const bodyText = await page.innerText('body');
    
    // Check Bombay childhood/street fighter phase
    expect(bodyText).toContain('BOMBAY');
    expect(bodyText).toContain('Street Fighter');
    expect(bodyText).toContain('If you think you are bad... I am your dad');

    // Check Narachi infiltration and Garuda slaying phase
    expect(bodyText).toContain('INFILTRATING NARACHI');
    expect(bodyText).toContain('THE FALL OF GARUDA');
    expect(bodyText).toContain('Garuda');

    // Check Emperor phase
    expect(bodyText).toContain('THE EMPEROR OF KGF');
    expect(bodyText).toContain('Ramika Sen');
    expect(bodyText).toContain('Inayat Khalil');
    expect(bodyText).toContain('CEO of India');
  });

  test('should display accurate information on Reena Desai & Rocky\'s love life', async ({ page }) => {
    // Verify Reena Desai section exists and has the correct details
    const reenaSection = page.locator('#reena');
    await expect(reenaSection).toBeVisible();

    const reenaText = await reenaSection.innerText();
    expect(reenaText).toContain('REENA DESAI');
    expect(reenaText.toUpperCase()).toContain('THE QUEEN OF KGF');
    
    // Check key love life story points
    expect(reenaText).toContain('Kamal'); // Her father
    expect(reenaText).toContain('captive'); // She was brought to KGF as captive
    expect(reenaText).toContain('royal wedding'); // Celebrated marriage
    expect(reenaText).toContain('I don\'t offer you safety, Reena. I offer you the world.');
  });

  test('should have a working dialogue soundboard/quote cards', async ({ page }) => {
    // Locate the quotes grid
    const quotesSection = page.locator('#soundboard');
    await expect(quotesSection).toBeVisible();

    // Verify famous quotes are present
    const bodyText = await page.innerText('#soundboard');
    expect(bodyText).toContain('Violence... Violence... Violence! I don\'t like it');
    expect(bodyText).toContain('Gangsters come with a gang... A monster comes alone!');

    // Click the Violence quote card to trigger the screen shake visual effect
    const violenceCard = page.locator('[data-dialogue="violence"]');
    await expect(violenceCard).toBeVisible();
    
    await violenceCard.click();

    // The click should add the "shake" class to body
    const bodyClass = await page.locator('body').getAttribute('class');
    expect(bodyClass).toContain('shake');
  });

  test('should operate the Narachi Gold Mine clicker game and update rank', async ({ page }) => {
    const mineSection = page.locator('#goldmine');
    await expect(mineSection).toBeVisible();

    // Verify initial game status
    const goldCounter = page.locator('#gold-counter');
    const rockyRank = page.locator('#rocky-rank');
    const heroStatus = page.locator('#hero-status');

    await expect(goldCounter).toHaveText('0.00');
    await expect(rockyRank).toHaveText('Bombay Street Fighter');
    await expect(heroStatus).toHaveText('Bombay Street Fighter');

    // Locate the gold nugget button
    const nugget = page.locator('#gold-nugget');
    await expect(nugget).toBeVisible();

    // Click nugget to mine gold: each click gives 2.5 tonnes.
    // 5 clicks = 12.5 tonnes (should exceed 10 tonnes rank threshold: "Garuda's Slayer")
    for (let i = 0; i < 5; i++) {
      await nugget.click();
    }

    // Verify new gold value (12.50 tonnes)
    await expect(goldCounter).toHaveText('12.50');

    // Verify rank updated to "Garuda's Slayer"
    await expect(rockyRank).toHaveText("Garuda's Slayer");
    await expect(heroStatus).toHaveText("Garuda's Slayer");

    // Click it further to reach "Ruler of Narachi" (needs 50 tonnes limit = 20 clicks total)
    // We already clicked 5 times. Let's click 15 more times.
    for (let i = 0; i < 15; i++) {
      await nugget.click();
    }

    await expect(goldCounter).toHaveText('50.00');
    await expect(rockyRank).toHaveText('Ruler of Narachi');
    await expect(heroStatus).toHaveText('Ruler of Narachi');
  });

  test('should display contacts section and support proposal submissions', async ({ page }) => {
    const contactSection = page.locator('#contact');
    await expect(contactSection).toBeVisible();

    // Locate form fields
    const nameInput = page.locator('#sender-name');
    const messageInput = page.locator('#sender-message');
    const form = page.locator('#empire-form');

    await nameInput.fill('Ramika Sen');
    await messageInput.fill('Give up Kolar Gold Fields, this is an official order!');

    // We can verify form structure and presence of inputs
    await expect(nameInput).toHaveValue('Ramika Sen');
    await expect(messageInput).toHaveValue('Give up Kolar Gold Fields, this is an official order!');
  });
});
