```python
prd_content = """# Product Requirement Document (PRD)

## Project Name: RetroSync (Team Availability & Alignment Tool)
**Author:** Team Manager  
**Target Tech Stack:** React / Next.js, Tailwind CSS (with custom retro themes/fonts), Supabase (PostgreSQL)  
**Status:** Approved for Implementation  
**Date:** June 16, 2026

---

## 1. Executive Summary & Objective

### 1.1 Problem Statement
Coordinating schedules across distributed or hybrid engineering teams often suffers from low participation rates due to tedious, corporate-looking availability interfaces. Traditional forms feel like administrative overhead, leading to incomplete or inaccurate team availability mapping.

### 1.2 Solution
**RetroSync** is a highly engaging, frictionless multi-step survey wizard designed to capture team member availability and preferred sync times. By breaking down cognitive load into macro-to-micro steps and rewarding users with an animated, stylized 8-bit/CLI retro summary screen, the tool maximizes form completion rates while guaranteeing clean, relational database writes for team management analytics.

---

## 2. User Flow Architecture

The user flow is systematically engineered to reduce drop-offs using progressive disclosure, concluding with a "sunk cost" completion mechanic where identity is requested only *after* the user interacts with the tailored experience.


```

```text
File generated successfully.


```

+---------------------+     +--------------------------+     +--------------------------+
|  1. Macro Capacity  | --> |  2. Micro Availability   | --> |    3. Meeting Target     |
| (Sliders & Filters) |     |  (Weekly Calendar Grid)  |     | (Day -> Hour Drill Down) |
+---------------------+     +--------------------------+     +--------------------------+
|
v
+---------------------+     +--------------------------+     +--------------------------+
|     Success State   | <-- |   5. Identity & Lock-In  | <-- |     4. Retro Summary     |
| (Mission Complete!) |     |    (Name, Email, Submit) |     |   (Animated Visuals)     |
+---------------------+     +--------------------------+     +--------------------------+

```

1. **Step 1: Macro Capacity:** The user sets high-level targets (number of days and desired hours per day). This pre-populates defaults to accelerate subsequent steps.
2. **Step 2: Micro Availability:** An interactive grid where the user refines specific daily windows. Includes bulk utilities like "Copy to all selected days".
3. **Step 3: Meeting Target:** A strict constraint stage forcing exactly **one** preferred team meeting slot per week.
4. **Step 4: Retro Summary:** A visual transition reward where user input is outputted as an old-school arcade/terminal status printout.
5. **Step 5: Identity & Lock-In:** Simple submission form capturing personal details to bind with the configured schedule.

---

## 3. Functional Requirements

### 3.1 Availability Setup Wizard
* **REQ-001 (Macro Inputs):** The system must present intuitive controls (sliders or click cards) to capture target working days count (1–7) and target daily working hours (1–12).
* **REQ-002 (Calendar Toggle):** The system must render a interactive weekly calendar overview allowing users to explicitly toggle active workdays (e.g., Monday through Friday).
* **REQ-003 (Granular Time Blocking):** For every active day selected, the interface must allow users to specify active time-ranges. The interface should support distinct time blocks per day (e.g., 09:00–12:00 and 14:00–17:00) or default to a single continuous window matching the macro preference from REQ-001.

### 3.2 Weekly Team Sync Selection
* **REQ-004 (Single Slot Restriction):** The system must restrict the user to selecting exactly **one** preferred team meeting slot per week.
* **REQ-005 (Two-Tier Drill Down):** The selection interface must follow a strict contextual sequence:
  1. **Phase 1:** Select the day of the week.
  2. **Phase 2:** Reveal an hourly/half-hourly calendar-style dropdown or time-strip mapping only to that selected day to specify the single choice.

### 3.3 Retro Performance & Summary State
* **REQ-006 (Visual Transformation):** Upon advancing past the meeting selector, the UI wrapper must transition into a stylized **retro arcade / CRT terminal layout**.
* **REQ-007 (Thematic Styling):** The retro layout must utilize green-phosphor or high-contrast monochromatic themes, monospaced typography, simulated screen-flicker scanlines, and dot-matrix panel decorations.
* **REQ-008 (Typewriter Animation):** The captured configurations (Days, Total Hours, Setup, Meeting preference) must be sequentially animated line-by-line using a typewriter/terminal compilation effect to build thematic immersion.

### 3.4 Identity Capture & Data Persistence
* **REQ-009 (Identification Gate):** The final interaction step must display fields for `Full Name` and `Email Address`.
* **REQ-010 (Validation Rules):** The form must enforce strict email pattern matching (`^[^\s@]+@[^\s@]+\.[^\s@]+$`) and require non-empty text strings for the name.
* **REQ-011 (Asynchronous Persistence):** The submit action must pack the wizard state into a clean payload and dispatch it asynchronously to the backend Supabase PostgreSQL layer.
* **REQ-012 (Success Realization):** On a successful `201 Created` payload return, the terminal must execute a final text confirmation sequence: `[SUCCESS]: Mission Complete. Data Logged to Mainframe.`

---

## 4. Database Schema (Supabase / Postgres)

To optimize query operations and guarantee relational integrity, the data model separates user identities, routine availabilities, and singular meeting reservations across three normalized tables.

```sql
-- Enable UUID extension if not present
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

```

### 4.1 Table: `team_members`

Tracks individual unique profiles and registration milestones.

| Column Name | Data Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `UUID` | Primary Key, Default: `gen_random_uuid()` | Immutable internal identifier. |
| `email` | `VARCHAR(255)` | Unique, Not Null | Evaluated user email address. |
| `name` | `VARCHAR(100)` | Not Null | User primary identifier string. |
| `created_at` | `TIMESTAMPTZ` | Default: `NOW()` | Audit timestamp of when profile was registered. |

```sql
CREATE TABLE team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

```

### 4.2 Table: `member_availabilities`

Maintains daily operational boundaries. Contains a one-to-many relationship with `team_members`.

| Column Name | Data Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `BIGINT` | Primary Key, Generated Always As Identity | Auto-incrementing identifier. |
| `member_id` | `UUID` | Foreign Key -> `team_members(id)`, On Delete Cascade | Binds window directly to specific user. |
| `day_of_week` | `VARCHAR(9)` | Not Null, Check Constraint | Day value constraint ('Monday', 'Tuesday', etc.). |
| `start_time` | `TIME` | Not Null | Starting wall-clock limit of availability block. |
| `end_time` | `TIME` | Not Null | Ending wall-clock limit of availability block. |

```sql
CREATE TABLE member_availabilities (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    member_id UUID NOT NULL REFERENCES team_members(id) ON DELETE CASCADE,
    day_of_week VARCHAR(9) NOT NULL CHECK (day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    CONSTRAINT chk_time_window CHECK (start_time < end_time)
);

```

### 4.3 Table: `meeting_preferences`

Preserves the isolated preferred sync block. Structured as a strict one-to-one mapping using a `UNIQUE` index on the `member_id`.

| Column Name | Data Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `BIGINT` | Primary Key, Generated Always As Identity | Auto-incrementing identifier. |
| `member_id` | `UUID` | Foreign Key -> `team_members(id)`, Unique, On Delete Cascade | Enforces single preference block per user. |
| `preferred_day` | `VARCHAR(9)` | Not Null, Check Constraint | Target single sync day. |
| `start_time` | `TIME` | Not Null | Chosen sync slot start configuration. |

```sql
CREATE TABLE meeting_preferences (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    member_id UUID NOT NULL UNIQUE REFERENCES team_members(id) ON DELETE CASCADE,
    preferred_day VARCHAR(9) NOT NULL CHECK (preferred_day IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
    start_time TIME NOT NULL
);

```

---

## 5. UI/UX & Non-Functional Requirements

* **State Persistence Policy:** All form values across individual wizard steps must remain fully isolated within client-side React State/Context layers. Zero transactions or transient records are permitted inside the live database until validation succeeds on Step 5.
* **Adaptive Viewport Handling:** Complex components like the multi-tier calendar grid must stack neatly into standard single-column architectures under `768px` breakpoints without truncating text or clipping interactions.
* **Transactional Reliability:** Database writes across the three tables during final form submission must execute inside a single transactional block or single RPC invocation to guarantee database atomicity. If any constraint fails, all inserts must roll back completely.
"""

with open("retrosync_prd.md", "w") as f:
f.write(prd_content)

print("File generated successfully.")

```
Your Markdown file is ready
[file-tag: code-generated-file-0-1781617310489101638]

I have exported the **RetroSync Product Requirement Document (PRD)** into a clean, professional, and comprehensive markdown file. 

### Key Highlights Included in the Document:
* **The Structured User Flow:** Clearly details the architectural breakdown from macro capacity choices down to the "sunk-cost" identity collection mechanism.
* **Granular Functional Requirements:** Breaks down step-by-step features, detailing how the calendar grid interactions and the 8-bit retro/terminal summary sequences function.
* **Production-Ready PostgreSQL/Supabase Schemas:** Formatted table configurations accompanied by the exact SQL creation scripts (including unique indexes to enforce the *"only 1 meeting preference per team member"* constraint and `ON DELETE CASCADE` rules).
* **Non-Functional Guidelines:** Details atomicity requirements for the API call to guarantee that user data, custom windows, and meeting times write as an all-or-nothing transaction block.

```