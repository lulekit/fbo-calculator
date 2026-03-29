import { test, expect } from "@playwright/test";

test("calculator shows results after clicking Oblicz", async ({ page }) => {
  await page.goto("/kalkulator-obligacji");

  // Results should not be visible before calculation
  await expect(
    page.getByText("Najlepszy wynik", { exact: true }),
  ).not.toBeVisible();

  await page.getByRole("button", { name: /oblicz/i }).click();

  await expect(
    page.getByText("Najlepszy wynik", { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("table")).toBeVisible();
});

test("advanced params panel expands on click", async ({ page }) => {
  await page.goto("/kalkulator-obligacji");
  await expect(page.getByLabel("Stopa referencyjna NBP")).not.toBeVisible();
  await page.getByRole("button", { name: /parametry zaawansowane/i }).click();
  await expect(page.getByLabel(/stopa referencyjna/i)).toBeVisible();
});

test("results auto-recalculate after horizon change", async ({ page }) => {
  await page.goto("/kalkulator-obligacji");
  await page.getByRole("button", { name: /oblicz/i }).click();
  await expect(
    page.getByText("Najlepszy wynik", { exact: true }),
  ).toBeVisible();

  // Change horizon — results should still be visible (auto-recalc fires)
  await page.getByRole("combobox").selectOption("5");
  await expect(
    page.getByText("Najlepszy wynik", { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("table")).toBeVisible();
});
