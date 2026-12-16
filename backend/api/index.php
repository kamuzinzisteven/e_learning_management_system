<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/response.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/lms.php';

// ── CORS ──────────────────────────────────────────────
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin === APP_ORIGIN) {
    header('Access-Control-Allow-Origin: ' . APP_ORIGIN);
    header('Vary: Origin');
}
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ── Parse request ─────────────────────────────────────
$method   = $_SERVER['REQUEST_METHOD'];
$path     = trim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/');
$base     = trim(API_BASE_PATH, '/');
$path     = preg_replace('#^' . preg_quote($base, '#') . '/?#', '', $path);
$parts    = array_values(array_filter(explode('/', $path)));
$resource = $parts[0] ?? '';
$id       = isset($parts[1]) ? (int)$parts[1] : 0;
$data     = request_data();

try {
    // ── Health ──
    if ($resource === 'health' && $method === 'GET') {
        db()->query('SELECT 1');
        json_response(['success' => true, 'message' => 'LearnHub API and database are connected.']);
    }

    // ── Auth: register (public, Student only) ──
    if ($resource === 'auth' && ($parts[1] ?? '') === 'register' && $method === 'POST') {
        $name     = required_string($data, 'name');
        $email    = strtolower(required_string($data, 'email'));
        $password = (string)($data['password'] ?? '');
        $role     = required_string($data, 'role');

        if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
            json_response(['success' => false, 'message' => 'Enter a name, valid email and password of at least 8 characters.'], 422);
        }

        if ($role !== 'Student') {
            $role = 'Student';
        }

        $stmt = db()->prepare('SELECT id FROM users WHERE email = ?');
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            json_response(['success' => false, 'message' => 'An account with this email already exists.'], 409);
        }

        $stmt = db()->prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)');
        $stmt->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT), $role]);
        json_response(['success' => true, 'message' => 'Account created. Please log in.'], 201);
    }

    // ── Auth: login ──
    if ($resource === 'auth' && ($parts[1] ?? '') === 'login' && $method === 'POST') {
        $email    = strtolower(required_string($data, 'email'));
        $password = (string)($data['password'] ?? '');

        $stmt = db()->prepare('SELECT id, name, email, password, role, photo FROM users WHERE email = ? AND status = "Active"');
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        if (!$user || !password_verify($password, $user['password'])) {
            json_response(['success' => false, 'message' => 'Invalid email or password.'], 401);
        }

        $token = create_token($user['id']);
        unset($user['password']);
        json_response(['success' => true, 'token' => $token, 'user' => $user]);
    }

    // ── Auth: me ──
    if ($resource === 'auth' && ($parts[1] ?? '') === 'me' && $method === 'GET') {
        $user = require_user();
        json_response(['success' => true, 'user' => $user]);
    }

    // ── Auth: logout ──
    if ($resource === 'auth' && ($parts[1] ?? '') === 'logout' && $method === 'POST') {
        $header = authorization_header();
        if (preg_match('/Bearer\s+([a-f0-9]{64})/i', $header, $m)) {
            $stmt = db()->prepare('DELETE FROM user_tokens WHERE token_hash = ?');
            $stmt->execute([hash('sha256', $m[1])]);
        }
        json_response(['success' => true]);
    }

    // ── Profile ──
    if ($resource === 'profile' && $method === 'PUT') {
        $user   = require_user();
        $name   = required_string($data, 'name');
        $photo  = isset($data['photo']) && is_string($data['photo']) ? $data['photo'] : null;

        if ($name === '') {
            json_response(['success' => false, 'message' => 'Name is required.'], 422);
        }
        if ($photo !== null && strlen($photo) > 2800000) {
            json_response(['success' => false, 'message' => 'Profile image is too large.'], 422);
        }

        $stmt = db()->prepare('UPDATE users SET name = ?, photo = ? WHERE id = ?');
        $stmt->execute([$name, $photo ?? '', $user['id']]);

        $stmt = db()->prepare('SELECT id, name, email, role, photo FROM users WHERE id = ?');
        $stmt->execute([$user['id']]);
        json_response(['success' => true, 'user' => $stmt->fetch()]);
    }

    if (handle_lms_route($method, $parts, $resource, $id, $data)) {
        exit;
    }

    // ── Generic CRUD for courses, assignments, exams ──
    $tables = ['courses' => 'courses', 'assignments' => 'assignments', 'exams' => 'exams'];
    if (isset($tables[$resource])) {
        $user   = require_user();
        $table  = $tables[$resource];

        if ($method === 'GET' && !$id) {
            if ($resource === 'courses') {
                $rows = db()->query(
                    'SELECT c.*, u.name AS teacher_name FROM courses c
                     LEFT JOIN users u ON u.id = c.teacher_id
                     ORDER BY c.id DESC'
                )->fetchAll();
            } else {
                $stmt = db()->prepare("SELECT * FROM $table ORDER BY id DESC");
                $stmt->execute();
                $rows = $stmt->fetchAll();
            }
            json_response(['success' => true, 'data' => $rows]);
        }

        if ($method === 'POST') {
            if (!in_array($user['role'], ['Admin', 'Teacher'], true)) {
                require_role(['Admin', 'Teacher']);
            }
            $title = required_string($data, 'title');
            if ($title === '') {
                json_response(['success' => false, 'message' => 'Title is required.'], 422);
            }
            if ($resource === 'courses') {
                $stmt = db()->prepare(
                    'INSERT INTO courses (title, description, category, level, teacher_id) VALUES (?, ?, ?, ?, ?)'
                );
                $stmt->execute([
                    $title,
                    required_string($data, 'description'),
                    required_string($data, 'category'),
                    required_string($data, 'level'),
                    $user['id'],
                ]);
            } elseif ($resource === 'assignments') {
                $stmt = db()->prepare(
                    'INSERT INTO assignments (title, description, due_date, max_grade, course_id, created_by)
                     VALUES (?, ?, ?, ?, ?, ?)'
                );
                $stmt->execute([
                    $title,
                    required_string($data, 'description'),
                    $data['due_date'] ?? null,
                    (int)($data['max_grade'] ?? 100),
                    (int)($data['course_id'] ?? 0),
                    $user['id'],
                ]);
            } else {
                $stmt = db()->prepare(
                    'INSERT INTO exams (title, description, duration_minutes, course_id, created_by)
                     VALUES (?, ?, ?, ?, ?)'
                );
                $stmt->execute([
                    $title,
                    required_string($data, 'description'),
                    (int)($data['duration_minutes'] ?? 20),
                    (int)($data['course_id'] ?? 0),
                    $user['id'],
                ]);
            }
            json_response(['success' => true, 'id' => (int)db()->lastInsertId()], 201);
        }

        if ($method === 'DELETE' && $id) {
            $user = require_role(['Admin', 'Teacher']);
            // Teachers can only delete resources they created; Admins can delete anything.
            if ($user['role'] === 'Teacher') {
                $ownerColumn = ($resource === 'courses') ? 'teacher_id' : 'created_by';
                $stmt = db()->prepare("SELECT id FROM $table WHERE id = ? AND $ownerColumn = ?");
                $stmt->execute([$id, $user['id']]);
                if (!$stmt->fetch()) {
                    json_response(['success' => false, 'message' => 'You can only delete resources you created.'], 403);
                }
            }
            $stmt = db()->prepare("DELETE FROM $table WHERE id = ?");
            $stmt->execute([$id]);
            json_response(['success' => true]);
        }
    }

    // ── Users list (Admin only) ──
    if ($resource === 'users' && $method === 'GET') {
        require_role(['Admin']);
        $rows = db()->query('SELECT id, name, email, role, status, created_at FROM users ORDER BY id DESC')->fetchAll();
        json_response(['success' => true, 'data' => $rows]);
    }

    // ── Enrollments: GET ──
    if ($resource === 'enrollments' && $method === 'GET') {
        $user = require_role(['Admin', 'Teacher', 'Student']);
        $studentId = isset($data['student_id']) ? (int)$data['student_id'] : 0;
        $courseId  = isset($data['course_id']) ? (int)$data['course_id'] : 0;
        if ($user['role'] === 'Student') {
            $studentId = $user['id'];
        }
        $sql = 'SELECT e.id, e.student_id, e.course_id, e.enrolled_at, e.status,
                       u.name AS student_name, u.email AS student_email,
                       c.title AS course_title
                FROM enrollments e
                JOIN users u ON u.id = e.student_id
                JOIN courses c ON c.id = e.course_id
                WHERE 1=1';
        $params = [];
        if ($studentId) { $sql .= ' AND e.student_id = ?'; $params[] = $studentId; }
        if ($courseId)  { $sql .= ' AND e.course_id = ?';  $params[] = $courseId; }
        if ($user['role'] === 'Teacher') {
            $sql .= ' AND c.teacher_id = ?';
            $params[] = $user['id'];
        }
        $sql .= ' ORDER BY e.enrolled_at DESC';
        $stmt = db()->prepare($sql);
        $stmt->execute($params);
        json_response(['success' => true, 'data' => $stmt->fetchAll()]);
    }

    // ── Enrollments: POST ──
    if ($resource === 'enrollments' && $method === 'POST') {
        $user = require_role(['Admin', 'Teacher', 'Student']);
        $studentId = isset($data['student_id']) ? (int)$data['student_id'] : 0;
        $courseId  = isset($data['course_id']) ? (int)$data['course_id'] : 0;
        if ($studentId === 0 || $courseId === 0) {
            json_response(['success' => false, 'message' => 'student_id and course_id are required.'], 422);
        }
        if ($user['role'] === 'Student' && $studentId !== $user['id']) {
            json_response(['success' => false, 'message' => 'Students can only enroll themselves.'], 403);
        }
        $stmt = db()->prepare('SELECT id, role FROM users WHERE id = ?');
        $stmt->execute([$studentId]);
        $target = $stmt->fetch();
        if (!$target) {
            json_response(['success' => false, 'message' => 'Student not found.'], 404);
        }
        if ($target['role'] !== 'Student') {
            json_response(['success' => false, 'message' => 'Only students can be enrolled.'], 422);
        }
        $stmt = db()->prepare('SELECT id, teacher_id FROM courses WHERE id = ?');
        $stmt->execute([$courseId]);
        $course = $stmt->fetch();
        if (!$course) {
            json_response(['success' => false, 'message' => 'Course not found.'], 404);
        }
        if ($user['role'] === 'Teacher' && (int)$course['teacher_id'] !== (int)$user['id']) {
            json_response(['success' => false, 'message' => 'You can only enroll students in your assigned courses.'], 403);
        }
        $stmt = db()->prepare('SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?');
        $stmt->execute([$studentId, $courseId]);
        if ($stmt->fetch()) {
            json_response(['success' => false, 'message' => 'Already enrolled in this course.'], 409);
        }
        $stmt = db()->prepare('INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)');
        $stmt->execute([$studentId, $courseId]);
        json_response(['success' => true, 'id' => (int)db()->lastInsertId()], 201);
    }

    // ── Enrollments: DELETE ──
    if ($resource === 'enrollments' && $method === 'DELETE' && $id) {
        $user = require_role(['Admin', 'Teacher', 'Student']);
        if ($user['role'] === 'Student') {
            $stmt = db()->prepare(
                'SELECT e.student_id, c.teacher_id FROM enrollments e
                 JOIN courses c ON c.id = e.course_id WHERE e.id = ?'
            );
            $stmt->execute([$id]);
            $row = $stmt->fetch();
            if (!$row || (int)$row['student_id'] !== (int)$user['id']) {
                json_response(['success' => false, 'message' => 'You can only unenroll yourself.'], 403);
            }
        } elseif ($user['role'] === 'Teacher') {
            $stmt = db()->prepare(
                'SELECT c.teacher_id FROM enrollments e
                 JOIN courses c ON c.id = e.course_id WHERE e.id = ?'
            );
            $stmt->execute([$id]);
            $row = $stmt->fetch();
            if (!$row || (int)$row['teacher_id'] !== (int)$user['id']) {
                json_response(['success' => false, 'message' => 'You can only manage enrollments in your assigned courses.'], 403);
            }
        }
        $stmt = db()->prepare('DELETE FROM enrollments WHERE id = ?');
        $stmt->execute([$id]);
        json_response(['success' => true]);
    }

    // ── Submissions: GET ──
    if ($resource === 'submissions' && $method === 'GET') {
        $user = require_role(['Admin', 'Teacher', 'Student']);
        $assignmentId = isset($data['assignment_id']) ? (int)$data['assignment_id'] : 0;
        $studentId    = isset($data['student_id']) ? (int)$data['student_id'] : 0;
        if ($user['role'] === 'Student') {
            $studentId = $user['id'];
        }
        $sql = 'SELECT s.id, s.assignment_id, s.student_id, s.file_url, s.content,
                       s.submitted_at, s.grade, s.feedback,
                       u.name AS student_name, u.email AS student_email,
                       a.title AS assignment_title
                FROM submissions s
                JOIN users u ON u.id = s.student_id
                JOIN assignments a ON a.id = s.assignment_id
                JOIN courses c ON c.id = a.course_id
                WHERE 1=1';
        $params = [];
        if ($assignmentId) { $sql .= ' AND s.assignment_id = ?'; $params[] = $assignmentId; }
        if ($studentId)    { $sql .= ' AND s.student_id = ?';   $params[] = $studentId; }
        if ($user['role'] === 'Teacher') {
            $sql .= ' AND c.teacher_id = ?';
            $params[] = $user['id'];
        }
        $sql .= ' ORDER BY s.submitted_at DESC';
        $stmt = db()->prepare($sql);
        $stmt->execute($params);
        json_response(['success' => true, 'data' => $stmt->fetchAll()]);
    }

    // ── Submissions: POST ──
    if ($resource === 'submissions' && $method === 'POST') {
        $user = require_role(['Student']);
        $assignmentId = isset($data['assignment_id']) ? (int)$data['assignment_id'] : 0;
        if ($assignmentId === 0) {
            json_response(['success' => false, 'message' => 'assignment_id is required.'], 422);
        }
        $studentId = $user['id'];
        $stmt = db()->prepare('SELECT id, course_id, due_date FROM assignments WHERE id = ?');
        $stmt->execute([$assignmentId]);
        $assignment = $stmt->fetch();
        if (!$assignment) {
            json_response(['success' => false, 'message' => 'Assignment not found.'], 404);
        }
        $stmt = db()->prepare('SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?');
        $stmt->execute([$studentId, $assignment['course_id']]);
        if (!$stmt->fetch()) {
            json_response(['success' => false, 'message' => 'You must be enrolled in this course to submit its assignment.'], 403);
        }
        $stmt = db()->prepare('SELECT id FROM submissions WHERE assignment_id = ? AND student_id = ?');
        $stmt->execute([$assignmentId, $studentId]);
        if ($stmt->fetch()) {
            json_response(['success' => false, 'message' => 'You already submitted this assignment.'], 409);
        }
        $stmt = db()->prepare(
            'INSERT INTO submissions (assignment_id, student_id, file_url, content, file_data) VALUES (?, ?, ?, ?, ?)'
        );
        $fileData = null;
        if (isset($data['file_data']) && is_string($data['file_data']) && $data['file_data'] !== '') {
            $decodedFile = base64_decode($data['file_data'], true);
            if ($decodedFile === false || strlen($decodedFile) > 2 * 1024 * 1024) {
                json_response(['success' => false, 'message' => 'Uploaded file is invalid or exceeds 2MB.'], 422);
            }
            $fileData = $decodedFile;
        }
        $stmt->execute([
            $assignmentId,
            $studentId,
            required_string($data, 'file_url'),
            required_string($data, 'content'),
            $fileData,
        ]);
        json_response(['success' => true, 'id' => (int)db()->lastInsertId()], 201);
    }

    // ── Submissions: PUT (grade) ──
    if ($resource === 'submissions' && $method === 'PUT' && $id) {
        $user = require_role(['Admin', 'Teacher']);
        $grade = isset($data['grade']) && is_numeric($data['grade']) ? (float)$data['grade'] : null;
        $feedback = required_string($data, 'feedback');
        $stmt = db()->prepare(
            'SELECT s.id, a.max_grade, c.teacher_id
             FROM submissions s
             JOIN assignments a ON a.id = s.assignment_id
             JOIN courses c ON c.id = a.course_id
             WHERE s.id = ?'
        );
        $stmt->execute([$id]);
        $submission = $stmt->fetch();
        if (!$submission) {
            json_response(['success' => false, 'message' => 'Submission not found.'], 404);
        }
        if ($user['role'] === 'Teacher' && (int)$submission['teacher_id'] !== (int)$user['id']) {
            json_response(['success' => false, 'message' => 'You can only grade submissions for your assigned courses.'], 403);
        }
        if ($grade === null || !is_finite($grade) || $grade < 0 || $grade > (float)$submission['max_grade']) {
            json_response(['success' => false, 'message' => 'Grade must be a valid number between 0 and the assignment maximum.'], 422);
        }
        $stmt = db()->prepare('UPDATE submissions SET grade = ?, feedback = ? WHERE id = ?');
        $stmt->execute([$grade, $feedback, $id]);
        json_response(['success' => true]);
    }

    json_response(['success' => false, 'message' => 'API endpoint not found.'], 404);

} catch (PDOException $e) {
    error_log($e->getMessage());
    json_response(['success' => false, 'message' => 'Database operation failed. Check database setup and input values.'], 500);
} catch (Throwable $e) {
    error_log($e->getMessage());
    json_response(['success' => false, 'message' => 'Server error.'], 500);
}

