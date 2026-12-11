# CampusFlow API contract

This is the contract expected by the React frontend. The repository contains no API server; configure `VITE_API_BASE_URL` to a separately deployed service implementing these routes. The default base URL is `http://localhost:5000/api`.

| Collection | Collection route | Item route | Operations |
|---|---|---|---|
| Departments | `/departments` | `/departments/:dept_id` | GET, POST, PUT, DELETE |
| Students | `/students` | `/students/:student_id` | GET, POST, PUT, DELETE |
| Faculty | `/faculty` | `/faculty/:faculty_id` | GET, POST, PUT, DELETE |
| Courses | `/courses` | `/courses/:course_id` | GET, POST, PUT, DELETE |
| Subjects | `/subjects` | `/subjects/:subject_id` | GET, POST, PUT, DELETE |
| Classrooms | `/classrooms` | `/classrooms/:class_id` | GET, POST, PUT, DELETE |
| Enrollments | `/enrollments` | `/enrollments/:enrollment_id` | GET, POST, PUT, DELETE |
| Fees | `/fees` | `/fees/:fees_id` | GET, POST, PUT, DELETE |
| Examinations | `/examinations` | `/examinations/:exam_id` | GET, POST, PUT, DELETE |
| Results | `/results` | `/results/:result_id` | GET, POST, PUT, DELETE |
| Library | `/library` | `/library/:issue_id` | GET, POST, PUT, DELETE |
| Attendance | `/attendance` | `/attendance/:attendance_id` | GET, POST, PUT, DELETE |
| Assignments | `/assignments` | `/assignments/:assignment_id` | GET, POST, PUT, DELETE |
| Hostel | `/hostels` | `/hostels/:hostel_id` | GET, POST, PUT, DELETE |

Collection GET requests must return an array, optionally wrapped in `{ "data": [...] }`. Successful writes may return the created/updated record wrapped in `{ "data": {...} }`; a successful empty response is also supported, in which case the frontend reloads the collection. DELETE may return HTTP 204. Return JSON with a `message` or `error` and a non-2xx status when a request fails.

## Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Create an account with `{ "name", "email", "password" }` |
| POST | `/auth/login` | Verify `{ "email", "password" }` and issue a session cookie |
| GET | `/auth/me` | Restore the current authenticated user |
| POST | `/auth/logout` | Invalidate the session and clear its cookie |

Successful authentication responses should return `{ "data": { "user": { "name", "email" } } }`. The frontend sends credentialed requests and expects an HttpOnly secure session cookie; configure CORS for the exact frontend origin with credentials enabled. Never return passwords or password hashes. Enforce authorization on every protected collection route.

## Record fields

The client form fields in `src/data/modules.js` follow the supplied SQL column names. The backend should validate field types and relationships against its schema. Foreign-key identifiers are currently entered as IDs in the UI.
