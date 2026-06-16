# PlaneTracker — Specification

> A flight-logging system for small flying schools to manage pilots, aircraft, and flight hours.

---

## 1. Overview

PlaneTracker helps flying schools record and report on flight activity. It replaces paper logbooks with a digital system where staff can:

- Register pilots and aircraft
- Assign transponder codes (Mode‑S or ADSB) to aircraft
- Log completed flights (which pilot flew which aircraft, when, and for how long)
- View summary reports of total hours and flight counts per pilot and per aircraft

The system is accessed through a web browser. No installation is required beyond starting the server.

---

## 2. Domain Model

The system is built around four core entities.

### 2.1 Pilot

A person who flies aircraft.

| Field | Type          | Description                                   |
| ----- | ------------- | --------------------------------------------- |
| ID    | UUID (string) | Unique identifier, auto-generated on creation |
| Name  | string        | Full name of the pilot                        |

**Constraints:**

- Each pilot must have a unique name within the system.

### 2.2 Aircraft / Plane

A physical aircraft that can be flown.

| Field            | Type              | Description                                                                 |
| ---------------- | ----------------- | --------------------------------------------------------------------------- |
| ID               | UUID (string)     | Unique identifier, auto-generated on creation                               |
| Name             | string            | Aircraft registration or friendly name (e.g., "N172 Cessna")                |
| Transponder Code | string (optional) | 6-character hexadecimal code (000000–FFFFFF) for Mode‑S or ADSB transponder |

**Constraints:**

- Each aircraft must have a unique name.
- A transponder code, if provided, must be exactly 6 hex characters (0–9, A–F).
- Transponder type is either **Mode‑S** or **ADSB** — both use the same code format (24-bit ICAO address).

### 2.3 Transponder Code

A device on an aircraft that broadcasts its identity to air traffic control and other aircraft.

| Type                                              | Description                                                                                                                              |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Mode‑S (Mode Select)                              | Secondary radar transponder; supports both ATC interrogation and ADS‑B Out. Uses 6‑character hex codes.                                  |
| ADSB (Automatic Dependent Surveillance–Broadcast) | Modern surveillance technology; aircraft automatically broadcast position, velocity, and identity. Uses the same 6‑character hex format. |

Both types are structurally identical in the system — the distinction is semantic and reserved for future differentiation.

### 2.4 Flight Log

A record of a single completed flight.

| Field           | Type          | Description                                   |
| --------------- | ------------- | --------------------------------------------- |
| ID              | UUID (string) | Unique identifier, auto-generated on creation |
| Pilot ID        | UUID (string) | Reference to the pilot who flew               |
| Aircraft ID     | UUID (string) | Reference to the aircraft that was flown      |
| Start Timestamp | datetime      | When the flight departed (engine start)       |
| End Timestamp   | datetime      | When the flight landed (engine shutdown)      |

**Derived Properties:**

- **Duration** — calculated as `end − start` (available as a time interval or decimal hours).

**Constraints:**

- End time must be after start time.
- Deleting a pilot or aircraft sets the corresponding foreign key to `NULL` in existing flight logs (historical records are preserved, not deleted).

### 2.5 Flying School (Organizational Entity)

Represents a flying school organization that owns pilots and aircraft.

| Field    | Type          | Description                       |
| -------- | ------------- | --------------------------------- |
| ID       | UUID (string) | Unique identifier, auto-generated |
| Name     | string        | School name                       |
| Pilots   | collection    | Pilots belonging to this school   |
| Aircraft | collection    | Aircraft operated by this school  |

**Note:** The Flying School entity is defined in the domain model and database schema but is not yet wired into the application UI or business logic. It is a placeholder for future multi‑tenancy.

---

## 3. Entity Relationships

```
FlyingSchool (1) ──has many──> (N) Pilot
FlyingSchool (1) ──has many──> (N) Aircraft
       Pilot (1) ──has many──> (N) FlightLog
     Aircraft (1) ──has many──> (N) FlightLog
```

- A **Pilot** can have many **Flight Logs**.
- An **Aircraft** can have many **Flight Logs**.
- A **Flight Log** belongs to exactly one **Pilot** and one **Aircraft**.
- When a **Pilot** or **Aircraft** is deleted, associated **Flight Logs** are preserved (the foreign key is set to null).

---

## 4. Data Storage

### 4.1 Storage Engine

The system uses an embedded, file‑based relational database (SQLite). The entire database lives in a single file (`database.db`).

### 4.2 Schema

**Table: `pilots`**

| Column    | Type | Constraints      |
| --------- | ---- | ---------------- |
| pilotID   | TEXT | PRIMARY KEY      |
| pilotName | TEXT | UNIQUE, NOT NULL |

**Table: `planes`**

| Column          | Type | Constraints      |
| --------------- | ---- | ---------------- |
| planeID         | TEXT | PRIMARY KEY      |
| planeName       | TEXT | UNIQUE, NOT NULL |
| transponderCode | TEXT | nullable         |

**Table: `flight_logs`**

| Column        | Type | Constraints                                      |
| ------------- | ---- | ------------------------------------------------ |
| logID         | TEXT | PRIMARY KEY                                      |
| pilotID       | TEXT | FOREIGN KEY → pilots(pilotID) ON DELETE SET NULL |
| planeID       | TEXT | FOREIGN KEY → planes(planeID) ON DELETE SET NULL |
| startDatetime | TEXT | NOT NULL (ISO 8601 format)                       |
| endDatetime   | TEXT | NOT NULL (ISO 8601 format)                       |

**Table: `flyingschools`**

| Column         | Type | Constraints                   |
| -------------- | ---- | ----------------------------- |
| flyingschoolID | TEXT | — (placeholder, not yet used) |

### 4.3 Schema Rules

- All timestamps are stored as ISO 8601 strings (e.g., `2024-01-15T09:00:00`).
- `endDatetime > startDatetime` is enforced by application logic, not the database schema.
- Foreign key enforcement is enabled at runtime (`PRAGMA foreign_keys = ON`).
- `ON DELETE SET NULL` ensures that deleting a pilot or aircraft does not destroy historical flight records.

---

## 5. Interfaces

### 5.1 Web UI (Primary Interface)

The system provides a browser‑based single‑page application with four tabs. All interactions use AJAX requests; there are no full-page reloads.

**Tab: Pilots**

- View a list of all registered pilots (shown as avatar circles with initials and truncated UUIDs).
- Add a new pilot by entering a name.
- Delete an existing pilot.

**Tab: Aircraft**

- View a list of all registered aircraft, each showing its transponder status.
- Add a new aircraft (name + optional transponder code).
- Delete an existing aircraft.

**Tab: Flight Logs**

- View a chronological table of all logged flights showing:
  - Date and time of departure
  - Pilot (initial + name)
  - Aircraft name
  - Duration in hours
  - Delete action
- Log a new flight by selecting a pilot, aircraft, start date/time, and end date/time.

**Tab: Reports**

- View a pilot summary table (name, total hours, number of flights).
- View an aircraft summary table (name, total hours, number of flights).

**UI Features:**

- Dark mode toggle (persisted across sessions)
- Responsive layout (works on desktop and tablet)
- Toast notifications for success actions
- Loading indicator during AJAX requests
- Keyboard-accessible controls and skip-to-content link
- Empty states with helpful prompts when no data exists

### 5.2 Web API (HTTP Endpoints)

All data endpoints require the `HX-Request` header (they are designed for HTMX and will redirect to `/` if accessed directly).

| Method | Path                 | Description                                         | Returns                      |
| ------ | -------------------- | --------------------------------------------------- | ---------------------------- |
| `GET`  | `/`                  | Serve the main application shell                    | `index.html`                 |
| `GET`  | `/pilots`            | Fetch the pilots management view                    | HTML partial                 |
| `POST` | `/add-pilot`         | Create a new pilot                                  | HTML partial + toast trigger |
| `POST` | `/delete-pilot/<id>` | Delete a pilot                                      | HTML partial + toast trigger |
| `GET`  | `/aircraft`          | Fetch the aircraft management view                  | HTML partial                 |
| `POST` | `/add-plane`         | Create a new aircraft                               | HTML partial + toast trigger |
| `POST` | `/update-plane/<id>` | Update an aircraft's details                        | HTML partial + toast trigger |
| `POST` | `/delete-plane/<id>` | Delete an aircraft                                  | HTML partial + toast trigger |
| `GET`  | `/logs`              | Fetch the flight log view (table + form)            | HTML partial                 |
| `POST` | `/add-log`           | Create a new flight log entry                       | HTML partial + toast trigger |
| `POST` | `/delete-log/<id>`   | Delete a flight log                                 | HTML partial + toast trigger |
| `GET`  | `/reports`           | Fetch the reports view (pilot & aircraft summaries) | HTML partial                 |
| `GET`  | `/static/<path>`     | Serve static assets (CSS, JS, images)               | Static file                  |

### 5.3 Programmatic API (Persistence Layer)

The system exposes a data-access interface with these operations:

**Pilots:**

- `add_pilot(pilot)` — Insert a new pilot.
- `get_pilots()` — Retrieve all pilots.
- `get_pilot_by_id(id)` — Retrieve a single pilot by UUID.
- `delete_pilot(id)` — Remove a pilot by UUID.

**Aircraft:**

- `add_plane(plane)` — Insert a new aircraft.
- `get_planes()` — Retrieve all aircraft.
- `get_plane_by_id(id)` — Retrieve a single aircraft by UUID.
- `update_plane(id, name, transponder)` — Update an aircraft's name and/or transponder code.
- `delete_plane(id)` — Remove an aircraft by UUID.

**Flight Logs:**

- `add_log(log)` — Record a completed flight.
- `get_logs()` — Retrieve all flight logs.
- `get_log_by_id(id)` — Retrieve a single flight log by UUID.
- `get_logs_by_pilot(pilot_id)` — Retrieve all logs for a specific pilot.
- `get_logs_by_plane(plane_id)` — Retrieve all logs for a specific aircraft.
- `update_log(id, pilot_id, plane_id, start, end)` — Update a log entry.
- `delete_log(id)` — Remove a log entry by UUID.

**Reporting (derived queries):**

- `get_pilot_total_hours(pilot_id)` — Sum of all flight durations for a pilot.
- `get_plane_total_hours(plane_id)` — Sum of all flight durations for an aircraft.

### 5.4 CLI Demo (Secondary Interface)

A command-line script exists that demonstrates the system's capabilities by:

1. Creating sample pilots and aircraft.
2. Recording a few sample flights.
3. Querying and printing flight data and totals.

This is intended as a functional demonstration, not a production interface.

---

## 6. Architecture

```
┌─────────────────────────────────────────────────┐
│                   Browser                        │
│          (HTMX + Tailwind CSS + Lucide)          │
└──────────────────────┬──────────────────────────┘
                       │  HTTP (AJAX)
                       ▼
┌─────────────────────────────────────────────────┐
│              Web Server                          │
│         Handles routing, auth (future),          │
│         serves templates and static files        │
└──────────────────────┬──────────────────────────┘
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
   ┌──────────┐ ┌──────────┐ ┌──────────┐
   │ Jinja2   │ │  Data    │ │  Static  │
   │Templates │ │  Access  │ │  Files   │
   │(partials)│ │  Layer   │ │ (CSS/JS) │
   └──────────┘ └────┬─────┘ └──────────┘
                     │
                     ▼
            ┌────────────────┐
            │    SQLite DB    │
            │  (database.db)  │
            └────────────────┘
```

### 6.1 Architectural Patterns

| Pattern                            | Where Used                                                                                                                                                                                            |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Repository / Data Access Layer** | All database operations are encapsulated behind a single interface. The rest of the system never writes raw SQL.                                                                                      |
| **Domain Model / Data Mapper**     | Domain objects (Pilot, Aircraft, Log) are pure data containers with business logic (e.g., duration calculation, time validation). The data-access layer maps between these objects and database rows. |
| **Template Partials**              | The UI is composed of small, reusable HTML fragments. The server renders only the fragment needed and sends it over the wire — no full-page re-renders.                                               |
| **Event-Driven UI**                | After mutating operations, the server fires client-side events (toast notifications) via custom HTTP response headers.                                                                                |
| **One Connection Per Request**     | Each HTTP request opens a fresh database connection and closes it when done.                                                                                                                          |

### 6.2 Data Flow

1. User interacts with the browser UI (click, form submit).
2. HTMX intercepts the interaction and sends an AJAX request to the server.
3. Server validates input, performs business logic, and interacts with the database.
4. Server renders the relevant HTML partial with updated data.
5. Server may also include an `HX-Trigger` header to fire client-side events.
6. Browser receives the HTML fragment and swaps it into the DOM at the targeted location.

---

## 7. Quality Attributes

### 7.1 Security

- All database queries use parameterized statements (no SQL injection risk).
- Data-modifying endpoints require the `HX-Request` header (prevents direct external access, but is not a strong security measure — CSRF protection would be needed for production).
- No authentication or authorization is currently implemented.

### 7.2 Data Integrity

- Flight log times are validated (end must be after start) at the domain-object level.
- Pilot names and aircraft names are enforced as unique at the database level.
- Deleting a pilot or aircraft does not destroy historical flight logs (ON DELETE SET NULL).

### 7.3 Audit Trail

- All database operations are logged to a file (`tracker.log`) with timestamps, operation type, and affected entities.

### 7.4 Accessibility

- Semantic ARIA attributes are used throughout.
- Skip-to-content navigation is provided.
- Keyboard-accessible controls with visible focus indicators.
- Screen-reader-friendly labels on all interactive elements.

---

## 8. Configuration

| Setting        | Default            | Description                                                             |
| -------------- | ------------------ | ----------------------------------------------------------------------- |
| Database file  | `database.db`      | SQLite database file in the server working directory                    |
| Log file       | `tracker.log`      | Append-mode audit log (created automatically)                           |
| Server host    | `0.0.0.0`          | Listen on all network interfaces                                        |
| Server port    | `8080`             | HTTP port                                                               |
| Debug mode     | `true`             | Enable verbose error output (should be disabled in production)          |
| FR24 API token | (from environment) | Bearer token for FlightRadar24 API (for optional live-tracking feature) |

---

## 9. Known Issues & Future Work

### Known Issues

1. **Environment variable mismatch.** The live-tracking module expects environment variable `FT24KEY`, but the project's `.env` file contains `FR24_API_TOKEN`. The module will silently send an invalid bearer token.
2. **No automated tests.** The project relies on manual testing via the web UI and CLI demo script.
3. **No authentication.** Anyone with network access to the server can read and modify all data.
4. **No pagination.** Long lists of pilots, aircraft, or flight logs are loaded entirely into memory.
5. **Transponder type is semantic only.** The Mode‑S and ADSB types are structurally identical in the current code — there is no runtime differentiation or validation beyond the 6‑character hex pattern.

### Planned / Future Work

1. **Multi-tenancy.** The `FlyingSchool` entity and `flyingschools` table are prepared but not yet integrated into the UI or business logic.
2. **Live flight tracking.** The `tracker.py` module is a skeleton for integrating with the FlightRadar24 API to pull real-time aircraft positions and potentially auto-log flights.
3. **Aircraft editing.** The `update-plane` endpoint exists but has no corresponding UI affordance in the current interface.
4. **Pilot editing.** No update operation exists for pilots — they can only be created or deleted.
5. **Flight log editing.** Update capability exists in the data layer but is not exposed through the web UI.
6. **Export / reporting.** Enhanced reporting (PDF logbooks, CSV exports, maintenance interval tracking) could be built on top of the existing reporting queries.
7. **Persistent connection pool.** Currently a new database connection is opened per request; a connection pool would improve performance under load.

---

## 10. Glossary

| Term         | Definition                                                                                                                                                        |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ADSB         | Automatic Dependent Surveillance–Broadcast. An aircraft surveillance technology where the aircraft automatically broadcasts its position, velocity, and identity. |
| Mode‑S       | Mode Select. A secondary surveillance radar system that allows selective interrogation of aircraft transponders.                                                  |
| Transponder  | A radio transmitter on an aircraft that responds to ground radar interrogation with identification information.                                                   |
| ICAO Address | A unique 24-bit hexadecimal identifier assigned to each aircraft, used in Mode‑S and ADSB systems.                                                                |
| UUID         | Universally Unique Identifier. A 128-bit label used to uniquely identify entities across the system.                                                              |
| HTMX         | A library that allows web pages to make AJAX requests directly from HTML attributes, enabling dynamic updates without JavaScript.                                 |
| Partial      | A reusable HTML template fragment rendered on the server and swapped into the browser DOM by HTMX.                                                                |
