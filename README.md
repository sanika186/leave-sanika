# **LeaveTrack — Leave Requests & Approval App**

An Employee Leave Request and Manager Approval web application built with **Next.js 16**, **React 19**, **Tailwind CSS 4**, **shadcn/ui**, **Prisma 7**, **Zod 4**, and **Playwright**.

---

## **1. Key Features**

1. **Role & Identity Switcher**
   a. Cookie-based switching between **Employee** and **Manager** views in the top header.
   b. Saves the employee's name in an HTTP cookie so it persists across page refreshes without requiring a heavy login system.

2. **Employee View (`/`)**
   a. Submit leave requests with a first day, last day, and reason (1–300 characters).
   b. Server-side validation using **Zod 4** (blocks submission if the last day is before the first day) and displays warnings for overlapping leave dates or requests exceeding remaining balance.
   c. Displays personal leave history with inclusive total day counts and status badges (**Pending**, **Approved**, **Rejected**).

3. **Manager View (`/approvals`)**
   a. Protected by a server-side role check so only users in the **Manager** role can access the page or execute approval actions.
   b. Separates **Pending Approvals** from **Decided Requests**.
   c. **Decide Once Rule:** Requests can only be approved or rejected once while in `PENDING` status (`where: { id, status: "PENDING" }`).

4. **Custom Feature 1 — Annual Leave Balance Tracker**
   a. **Problem:** Employees did not know how many leave days they had already used or had remaining before submitting a new request.
   b. **Solution:** Calculates total approved leave days from PostgreSQL and displays a live summary bar (**Annual Leave Quota**, **Used (Approved)**, and **Remaining Balance**) on the Employee dashboard, along with a warning if a new request exceeds the remaining days.

5. **Custom Feature 2 — Mandatory Rejection Note**
   a. **Problem:** Employees previously saw only a "Rejected" status without knowing why their request was declined.
   b. **Solution:** Managers must provide a short rejection note (1–200 characters) before rejecting a request on `/approvals`.
   c. **Visibility:** The note is validated on the server, saved in PostgreSQL (`rejectionNote`), and shown beneath the **Rejected** badge on both the Manager's decided table and the Employee's **My Requests** table.

---

## **2. Tech Stack**

1. **Frontend:** Next.js 16 (App Router, Server Actions), React 19, Tailwind CSS 4, shadcn/ui
2. **Backend & ORM:** PostgreSQL (Docker), Prisma 7 (`@prisma/adapter-pg`)
3. **Validation:** Zod 4
4. **End-to-End Testing:** Playwright

---

## **3. Prerequisites**

1. **Node.js** (v20 or later)
2. **Docker Desktop** (with a PostgreSQL container running)

---

## **4. Local Setup & Running the App**

1. **Clone the repository**
   a. Run the following commands in your terminal:
      ```bash
      git clone https://github.com
      cd leave-sanika
      ```

2. **Install dependencies**
   a. Install all required packages:
      ```bash
      npm install
      ```

3. **Start PostgreSQL and create the `leave` database**
   a. Ensure Docker Desktop is running, start your Postgres container (`notes-db`), and create the database:
      ```bash
      docker start notes-db
      docker exec -it notes-db createdb -U postgres leave
      ```

4. **Configure environment variables**
   a. Copy `.env.example` to `.env`:
      ```bash
      cp .env.example .env
      ```
   b. Confirm `DATABASE_URL` in `.env` is set to:
      ```env
      DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/leave"
      ```

5. **Run database migrations and generate Prisma Client**
   a. Apply the Prisma schema and generate types:
      ```bash
      npx prisma migrate dev
      npx prisma generate
      ```

6. **Start the development server**
   a. Launch the app locally:
      ```bash
      npm run dev
      ```
   b. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## **5. Running End-to-End Tests (Playwright)**

1. **Run tests in headless mode (terminal)**
   a. Execute the Playwright test suite:
      ```bash
      npx playwright test
      ```

2. **Run tests in headed mode (visible browser)**
   a. Watch the automated Employee -> Manager -> Approval flow in Chrome:
      ```bash
      npx playwright test --headed
      ```

3. **Open the HTML test report**
   a. View detailed test execution results:
      ```bash
      npx playwright show-report
      ```
