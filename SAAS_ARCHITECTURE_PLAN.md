# Learners SaaS - Multi-Tenant Architecture Plan

## Objective
Transform the existing single-tenant Learners System into a highly scalable, multi-tenant SaaS application supporting up to 1000 branches on an 8GB server.

## Architecture: Single Database Multi-Tenancy
To optimize server resources (RAM/CPU) and avoid the overhead of managing 1000+ databases, we are using a **Single Database Architecture** with strict row-level data isolation.

### Core Concept
- Every table belonging to a branch (e.g., users, finances, expenses, sessions, dsr_reports) will have a `branch_id` column.
- A central `branches` table will store branch details.

### Strict Data Isolation (Anti-Data Mix Rule)
**CRITICAL:** Data from one branch MUST NEVER be accessible by another branch (e.g., DSR Reports will never mix).
- **Implementation:** We will use **Laravel Global Scopes** on all branch-specific Eloquent Models.
- When a Branch Admin or Branch Manager logs in, their `branch_id` is stored in the session/context.
- The Global Scope will automatically append `WHERE branch_id = X` to **every single database query**. 
- This guarantees that even if a developer forgets to add a where clause, data will never leak or mix between branches.

## User Roles & Permissions
1. **SaaS Admin**: 
   - Manages the entire SaaS platform.
   - Can create new branches and assign the initial Branch Admin.
2. **Branch Admin** (Branch Owner):
   - Access to: Dashboard, Staff view, Student Portal, License Categories, Financials, Expenses, Vehicles, Sessions, Reports & Analysis, DSR Reports, Settings.
3. **Branch Manager**:
   - Access to: Dashboard, Student Portal, Financials, Expenses, Vehicles, Sessions, DSR Reports.
4. **Removed Roles**:
   - Students and Instructors will **NOT** have system access. All related login codes and routes will be removed.

## Login Flow
- A single unified login interface for all users.
- Upon authentication, the system checks the user's role and `branch_id`.
- SaaS Admins are routed to the Super Admin Dashboard.
- Branch Admins/Managers are routed to their isolated Branch Dashboard.

## Implementation Steps
* **Phase 1: Code Cleanup** - Remove all code, routes, controllers, and views related to Student and Instructor logins/portals.
* **Phase 2: Database Restructuring** - Create `branches` table. Add `branch_id` foreign keys to all necessary tables via migrations.
* **Phase 3: Data Isolation Layer** - Implement Global Scopes and Middleware to enforce strict tenant isolation.
* **Phase 4: Roles & Auth** - Update the authentication logic to handle SaaS Admin vs Branch users.
* **Phase 5: UI/Routing** - Update dashboards and navigation menus based on the new roles and permissions.
