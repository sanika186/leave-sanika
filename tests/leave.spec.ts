import { test, expect } from "@playwright/test";

test("employee requests leave, manager approves, employee sees Approved", async ({ page }) => {
  const uniqueName = `TestUser_${Date.now()}`;
  const uniqueReason = `Family function ${Date.now()}`;

  await page.goto("http://localhost:3000");

  // Enter employee name in header
  const nameInput = page.getByLabel("Name:");
  await nameInput.fill(uniqueName);
  await nameInput.blur();

  // Fill out and submit leave request
  await page.getByLabel("First day").fill("2026-12-10");
  await page.getByLabel("Last day").fill("2026-12-12");
  await page.getByLabel("Reason").fill(uniqueReason);
  await page.getByRole("button", { name: "Submit Request" }).click();

  // Verify Pending status on employee page
  const employeeRow = page.locator("tr", { hasText: uniqueReason });
  await expect(employeeRow).toBeVisible();
  await expect(employeeRow.getByText("Pending")).toBeVisible();

  // Switch to Manager and go to Approvals
  await page.getByRole("button", { name: "Manager" }).click();
  await page.getByRole("link", { name: "Approvals" }).click();
  await expect(page).toHaveURL(/\/approvals/);

  // Approve the request
  const managerRow = page.locator("tr", { hasText: uniqueName });
  await managerRow.getByRole("button", { name: "Approve" }).click();

  // Switch back to Employee and verify Approved status
  await page.getByRole("button", { name: "Employee" }).click();
  await expect(page).toHaveURL("http://localhost:3000/");
  await expect(employeeRow.getByText("Approved")).toBeVisible();
});
