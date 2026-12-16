# LearnHub PHP API (procedural PHP + MySQL)

## Requirements
- XAMPP (or WAMP/MAMP) with Apache, MySQL/MariaDB and PHP 8+
- Node.js 18+ for the React frontend

## Install
1. Keep this project under `C:\xampp\htdocs\learnhub-v2` so Apache serves `backend` at `http://localhost/learnhub-v2/backend`.
2. Start Apache and MySQL in XAMPP. Apache must allow `.htaccess` overrides and have `mod_rewrite` enabled.
3. Open `http://localhost/phpmyadmin`.
4. Import `C:\xampp\htdocs\learnhub-v2\backend\database\learnhub_db.sql`.
5. Visit `http://localhost/learnhub-v2/backend/setup/create_admin.php` once to create the default admin.
6. Remove `C:\xampp\htdocs\learnhub-v2\backend\setup` after the admin is created.
7. Test `http://localhost/learnhub-v2/backend/api/health`.

For an existing database, apply `database/learnhub_lms_migration.sql` after the original schema. Optionally import `database/learnhub_demo_seed.sql` to add the former frontend examples (courses/modules, teachers/students/enrollments, assignments/submissions, and exams/questions). Demo accounts have disabled passwords and cannot sign in. To remove the demo records, import `database/learnhub_demo_cleanup.sql`.

Default admin account:
- Email: `adminlearnhub@gmail.com`
- Temporary password: `Admin@123`
Change this before real use.

## API endpoints
- `GET    /api/health`
- `POST   /api/auth/register`   JSON `{name, email, password, role}` (public → Student only)
- `POST   /api/auth/login`      JSON `{email, password}`
- `GET    /api/auth/me`         (Authorization: Bearer TOKEN)
- `POST   /api/auth/logout`     (Authorization: Bearer TOKEN)
- `PUT    /api/profile`         (Authorization: Bearer TOKEN) JSON `{name, photo}`
- `GET/POST /api/courses`
- `GET/POST /api/assignments`
- `GET/POST /api/exams`
- `DELETE /api/courses/:id`, `/api/assignments/:id`, `/api/exams/:id` (Admin/Teacher; Teacher = own only)
- `GET    /api/users`           (Admin only)
- `POST   /api/users`           (Admin: create a Student or Teacher)
- `DELETE /api/users/:id`       (Admin: remove a Student or Teacher)
- `GET/POST/DELETE /api/enrollments` (All roles; Student = self only)
- `GET /api/submissions`             (All roles; Students see their own)
- `POST /api/submissions`            (Student only)
- `PUT    /api/submissions/:id`      (Teacher/Admin: grade a submission)
- `GET    /api/dashboard`
- `GET    /api/analytics`
- `POST   /api/courses/:id/modules`
- `POST   /api/exam-questions`         (Admin/Teacher: add a question to an exam they manage)
- `PUT    /api/exam-questions/:id`
- `GET/POST /api/attempts`            (Exam results are graded and stored by the API)
- `GET /api/attempts/active`, `POST /api/attempts/start`, `PUT /api/attempts/:id` (Student exam progress; timer uses server start time)

## Notes
- All PHP is procedural (no classes). PDO is used with prepared statements.
- Public registration is Student-only so users cannot self-assign Teacher/Admin privileges.
- Exam answer keys are sent to staff for management and to students only after they submit an attempt.
- Apply `database/learnhub_lms_migration.sql` to existing databases to add persistent in-progress exam attempts. Admins and teachers manage exams; only students can start or submit attempts.
- The frontend no longer contains seeded LMS demo records. Sample data is optional and stored in `database/learnhub_demo_seed.sql`; remove it with `database/learnhub_demo_cleanup.sql`.
- This is a local-development starter, not production-ready. Add HTTPS, CSRF, rate limiting, email verification, upload storage, ownership checks, logging and backups before public hosting.
