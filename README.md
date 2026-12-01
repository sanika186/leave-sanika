# Leave Tracker — Employee Leave & Manager Approval App

An Employee Leave Request and Manager Approval web application built with **Next.js 16**, **React 19**, **Tailwind CSS**, **shadcn/ui**, **Prisma 7**, **PostgreSQL**, **Auth.js**, **Keycloak**, **Zod**, and **Playwright**.

---

## 1. Key Features
* **a. Real Authentication (Keycloak OIDC):** Users sign in via Keycloak and have their own isolated leave records tied to their Keycloak user ID (`sub`).
* **b. Role-Based Access Control:**
  * `employee` role users can submit leave requests, view their own request history, and track their annual leave balance.
  * `manager` role users get access to the `/approvals` workspace to approve or reject pending requests.
* **c. Federated Sign-Out:** Signing out clears both the Next.js session and the Keycloak SSO session so the next user is prompted to log in fresh.
* **d. Custom Enhancements:**
  * **Annual Leave Balance Tracker:** Tracks the 12-day annual quota, approved used days, and remaining balance.
  * **Mandatory Rejection Note:** Managers must provide a reason when rejecting a leave request, which is stored in PostgreSQL and shown to the employee.

---

## 2. Why Username & Password Sign-In?
Using username/password authentication via a local Keycloak realm keeps the entire setup self-contained and reproducible without external OAuth providers or email delivery servers, while still providing real OpenID Connect authentication, JWT role claims, and federated logout.

---

## 3. Test Accounts (Realm: `leave`)

| Username | Full Name | Role | Password |
| :--- | :--- | :--- | :--- |
| `riya` | Riya Sharma | `employee` | `riya123` |
| `arjun` | Arjun Verma | `employee` | `arjun123` |
| `meera` | Meera Nair | `manager` | `meera123` |

---

## 4. Local Setup Instructions

### 1. Start PostgreSQL & Keycloak in Docker
* **a. Start PostgreSQL container:**
  ```bash
  docker run --name notes-db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:17
  ```
* **b. Create the `leave` database (if not already created):**
  ```bash
  docker exec -it notes-db createdb -U postgres leave
  ```
* **c. Start Keycloak container:**
  ```bash
  docker run --name leave-keycloak -p 8180:8080 -e KC_BOOTSTRAP_ADMIN_USERNAME=admin -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin -d quay.io/keycloak/keycloak:26.8 start-dev
  ```

### 2. Configure Keycloak Realm
* **a. Open Keycloak Admin Console:** Go to `http://localhost:8180` and sign in with `admin` / `admin`.
* **b. Import or Create Realm:** Create a realm named `leave` and import `keycloak/leave-realm.json` (or configure client `leave-app` with Client Authentication ON, redirect URI `http://localhost:3000/api/auth/callback/keycloak`, and realm roles `employee` and `manager`).
* **c. Copy Client Secret:** Open **Clients -> `leave-app` -> Credentials** and copy the **Client Secret**.

### 3. Configure Environment Variables
* **a. Copy the example environment file:**
  ```bash
  cp .env.example .env
  ```
* **b. Generate Auth.js secret:**
  ```bash
  npx auth secret
  ```
* **c. Update `.env` values:** Ensure `DATABASE_URL`, `AUTH_SECRET`, `AUTH_KEYCLOAK_ID="leave-app"`, `AUTH_KEYCLOAK_SECRET`, `AUTH_KEYCLOAK_ISSUER="http://localhost:8180/realms/leave"`, and `AUTH_URL="http://localhost:3000"` are set.

### 4. Install Dependencies & Apply Database Migrations
* **a. Install Node packages:**
  ```bash
  npm install
  ```
* **b. Run Prisma migrations and generate client:**
  ```bash
  npx prisma migrate dev
  npx prisma generate
  ```

### 5. Run the Application & Tests
* **a. Start the development server:**
  ```bash
  npm run dev
  ```
* **b. Open in browser:** Visit `http://localhost:3000` and sign in using any test account from Section 3.
* **c. Run automated Playwright end-to-end tests:**
  ```bash
  npx playwright test
  ```
