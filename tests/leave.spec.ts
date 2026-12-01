import { test, expect } from "@playwright/test";

test("Employee signs in with Keycloak, submits leave, and Manager approves", async ({
  page,
}) => {
  const uniqueReason = `Family trip ${Date.now()}`;

  // 1. Open app and sign in as Riya (employee)
  await page.goto("http://localhost:3000/");
  await page.getByRole("button", { name: /sign in with keycloak/i }).first().click();

  await page.locator("#username").fill("riya");
  await page.locator("#password").fill("riya123");
  await page.locator("#kc-login").click();

  // Verify Riya is signed in as Employee and Approvals link is hidden
  await expect(page.getByText("Riya Sharma").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Approvals" })).toHaveCount(0);

  // 2. Submit a leave request
  await page.getByLabel("First day").fill("2026-12-10");
  await page.getByLabel("Last day").fill("2026-12-12");
  await page.getByLabel("Reason").fill(uniqueReason);
  await page.getByRole("button", { name: /submit request/i }).click();

  const myRow = page.getByRole("row").filter({ hasText: uniqueReason });
  await expect(myRow).toContainText("3 days");
  await expect(myRow).toContainText("Pending");

  // 3. Sign out (federated logout from app and Keycloak)
  await page.getByRole("link", { name: /sign out/i }).click();
  await expect(
    page.getByRole("button", { name: /sign in with keycloak/i }).first()
  ).toBeVisible();

  // 4. Sign in as Meera (manager)
  await page.getByRole("button", { name: /sign in with keycloak/i }).first().click();
  await page.locator("#username").fill("meera");
  await page.locator("#password").fill("meera123");
  await page.locator("#kc-login").click();

  await expect(page.getByText("Meera Nair").first()).toBeVisible();
  await page.getByRole("link", { name: "Approvals" }).click();
  await expect(page).toHaveURL(/\/approvals/);

  // 5. Approve Riya's request
  const pendingRow = page.getByRole("row").filter({ hasText: uniqueReason });
  await pendingRow.getByRole("button", { name: /approve/i }).click();

  const decidedRow = page.getByRole("row").filter({ hasText: uniqueReason });
  await expect(decidedRow).toContainText("Approved");

  // 6. Sign out and verify as Riya
  await page.getByRole("link", { name: /sign out/i }).click();
  await page.getByRole("button", { name: /sign in with keycloak/i }).first().click();
  await page.locator("#username").fill("riya");
  await page.locator("#password").fill("riya123");
  await page.locator("#kc-login").click();

  const updatedRow = page.getByRole("row").filter({ hasText: uniqueReason });
  await expect(updatedRow).toContainText("Approved");
});
