# TransitCore — AITAM Development Data Plan

**Institution:** Aditya Institute of Technology and Management (AITAM)  
**Location:** K. Kotturu, Tekkali, Srikakulam District, Andhra Pradesh, India (`18.56599° N, 84.19628° E`)  
**Official Transport Reference:** https://www.adityatekkali.edu.in/transport.php  
**Data Policy:** All profiles, IDs, schedules, and GPS movements in development are **synthetic and fictional**. No real student identities, roll numbers, driver identities, phone numbers, or personal records are used.

---

## 1. Phase 1 Authentication Accounts (Active Now)

Only these four institutional accounts exist for Phase 1 authentication and role-based dashboard testing:

| Institutional ID | Role | Display Name | Department / Unit | Status |
|---|---|---|---|---|
| `ADMIN001` | `admin` | Existing Transport Admin | Central Transport Office | Preserved (untouched) |
| `STU001` | `student` | Demo Student (AITAM) | `CSE` | Provisioned (Dev) |
| `DRV001` | `driver` | Demo Driver (AITAM) | Transport Operations | Provisioned (Dev) |
| `INC001` | `incharge` | Demo Bus Incharge (AITAM) | Transport Operations | Provisioned (Dev) |

> [!NOTE]
> Transport modules (vehicles, routes, stops, trips, manifests) will be seeded into Firestore only after Phase 1 authentication and dashboard verification are complete.

---

## 2. Approved AITAM Academic Departments

- `CSE`
- `ECE`
- `EEE`
- `Mechanical`
- `Civil`
- `IT`
- `CSE-AIML`
- `CSE-Data Science`
- `CSE-Cyber Security`

---

## 3. Planned Synthetic Passenger Profiles (Fictional Telugu Names)

| Dev ID | Name (Fictional) | Category | Department | Year / Sem / Sec | Hometown | Planned Route |
|---|---|---|---|---|---|---|
| `AITAM-STU-001` | Sai Kiran Reddy | `student` | `CSE` | Year 3 / Sem 6 / Sec A | Tekkali | `R001` |
| `AITAM-STU-002` | Venkata Lakshmi Prasanna | `student` | `ECE` | Year 2 / Sem 4 / Sec B | Srikakulam | `R004` |
| `AITAM-STU-003` | Naga Harish Varma | `student` | `CSE-AIML` | Year 4 / Sem 7 / Sec A | Palasa | `R002` |
| `AITAM-STU-004` | Sravani Devi Koteswara | `student` | `IT` | Year 2 / Sem 4 / Sec A | Narasannapeta | `R003` |
| `AITAM-STU-005` | Bhargav Teja Naidu | `student` | `Mechanical` | Year 3 / Sem 6 / Sec B | Pathapatnam | `R005` |
| `AITAM-STU-006` | Divya Madhuri Rao | `student` | `CSE-Data Science` | Year 1 / Sem 2 / Sec A | Kotabommali | `R003` |
| `AITAM-STU-007` | Karthikeya Chowdary | `student` | `EEE` | Year 3 / Sem 5 / Sec A | Srikakulam | `R004` |
| `AITAM-STU-008` | Ananya Sri Padmavathi | `student` | `CSE-Cyber Security` | Year 2 / Sem 4 / Sec A | Tekkali | `R001` |
| `AITAM-FAC-001` | Dr. Srinivasa Rao M | `faculty` | `CSE` | — | Srikakulam | `R004` |
| `AITAM-FAC-002` | Prof. Padma Kumari B | `faculty` | `ECE` | — | Tekkali | `R001` |

*(Note: Current Phase 1 Firestore `users` schema stores `uid`, `institutionalId`, `authEmail`, `displayName`, `role`, `status`, `passengerCategory`, `department`, `phone`, `assignedVehicleId`, `createdAt`, `updatedAt`, `createdBy`. Additional academic fields—`academicYear`, `semester`, `section`, `hometown`—will be stored in the `students` / `faculty` collections during transport module seeding.)*

---

## 4. Planned AITAM Transport Routes (`R001` – `R005`)

All coordinates below represent verified town/campus reference points in Srikakulam District, Andhra Pradesh. Future GPS simulation must follow actual road geometry between stops and clearly label simulated vehicle movement.

| Route Code | Route Name | Origin Coordinates | Destination (AITAM, K. Kotturu) | Key Surrounding Stages |
|---|---|---|---|---|
| `R001` | Tekkali to AITAM | `18.6167° N, 84.2333° E` | `18.56599° N, 84.19628° E` | Tekkali, K. Kotturu, AITAM Campus |
| `R002` | Palasa to AITAM | `18.7731° N, 84.4078° E` | `18.56599° N, 84.19628° E` | Palasa, Haripuram, Tekkali Jn, AITAM Campus |
| `R003` | Narasannapeta to AITAM | `18.4167° N, 84.0500° E` | `18.56599° N, 84.19628° E` | Narasannapeta, Kotabommali, AITAM Campus |
| `R004` | Srikakulam to AITAM | `18.3000° N, 83.9000° E` | `18.56599° N, 84.19628° E` | Srikakulam, Singupuram, Narasannapeta, Kotabommali, AITAM Campus |
| `R005` | Pathapatnam to AITAM | `18.7500° N, 84.0833° E` | `18.56599° N, 84.19628° E` | Pathapatnam, Temburu, Tekkali, AITAM Campus |
