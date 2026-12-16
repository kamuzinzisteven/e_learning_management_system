<?php

function lms_course_modules($courseId) {
    $stmt = db()->prepare(
        'SELECT id, course_id, title, duration_hours AS duration, type
         FROM course_modules WHERE course_id = ? ORDER BY sort_order, id'
    );
    $stmt->execute([$courseId]);
    return $stmt->fetchAll();
}

function lms_exam_questions($examId, $includeAnswers) {
    $stmt = db()->prepare(
        'SELECT id, question, options_json, correct_option, explanation
         FROM exam_questions WHERE exam_id = ? ORDER BY sort_order, id'
    );
    $stmt->execute([$examId]);
    $questions = [];
    foreach ($stmt->fetchAll() as $row) {
        $question = [
            'id' => (int)$row['id'],
            'question' => $row['question'],
            'options' => json_decode($row['options_json'], true) ?: [],
        ];
        if ($includeAnswers) {
            $question['correct'] = (int)$row['correct_option'];
            $question['explanation'] = $row['explanation'] ?? '';
        }
        $questions[] = $question;
    }
    return $questions;
}

function lms_resource_owner($table, $ownerColumn, $id, $user) {
    if ($user['role'] === 'Admin') {
        return true;
    }
    $stmt = db()->prepare("SELECT id FROM $table WHERE id = ? AND $ownerColumn = ?");
    $stmt->execute([$id, $user['id']]);
    return (bool)$stmt->fetch();
}

function handle_lms_route($method, $parts, $resource, $id, $data) {
    if ($resource === 'dashboard' && $method === 'GET') {
        require_user();
        $stats = db()->query(
            "SELECT
                (SELECT COUNT(*) FROM courses) AS totalCourses,
                (SELECT COUNT(*) FROM users WHERE role = 'Student') AS totalStudents,
                (SELECT COUNT(*) FROM users WHERE role = 'Teacher') AS totalTeachers,
                (SELECT COUNT(*) FROM assignments) AS totalAssignments,
                (SELECT COUNT(*) FROM users WHERE role = 'Student' AND status = 'Active') AS activeStudents,
                COALESCE((SELECT ROUND(AVG(completion_rate)) FROM courses), 0) AS avgCompletion"
        )->fetch();
        $stats['progressData'] = db()->query(
            "SELECT DATE_FORMAT(submitted_at, '%b') AS month,
                    ROUND(AVG(CASE WHEN max_grade > 0 THEN grade / max_grade * 100 END)) AS progress
             FROM submissions s
             JOIN assignments a ON a.id = s.assignment_id
             WHERE s.grade IS NOT NULL
             GROUP BY YEAR(submitted_at), MONTH(submitted_at), DATE_FORMAT(submitted_at, '%b')
             ORDER BY YEAR(submitted_at) DESC, MONTH(submitted_at) DESC
             LIMIT 6"
        )->fetchAll();
        $stats['progressData'] = array_reverse($stats['progressData']);
        $stats['courses'] = db()->query(
            "SELECT c.id, c.title, c.level AS difficulty, c.completion_rate
             FROM courses c ORDER BY c.created_at DESC LIMIT 5"
        )->fetchAll();
        $stats['students'] = db()->query(
            "SELECT name, status FROM users WHERE role = 'Student' ORDER BY created_at DESC LIMIT 5"
        )->fetchAll();
        json_response(['success' => true, 'data' => $stats]);
    }

    if ($resource === 'analytics' && $method === 'GET') {
        require_user();
        $progress = db()->query(
            "SELECT DATE_FORMAT(submitted_at, '%b') AS month,
                    ROUND(AVG(CASE WHEN max_grade > 0 THEN grade / max_grade * 100 END)) AS progress
             FROM submissions s
             JOIN assignments a ON a.id = s.assignment_id
             WHERE s.grade IS NOT NULL
             GROUP BY YEAR(submitted_at), MONTH(submitted_at), DATE_FORMAT(submitted_at, '%b')
             ORDER BY YEAR(submitted_at) DESC, MONTH(submitted_at) DESC
             LIMIT 6"
        )->fetchAll();
        $popularity = db()->query(
            'SELECT c.title AS name, COUNT(e.id) AS students
             FROM courses c LEFT JOIN enrollments e ON e.course_id = c.id
             GROUP BY c.id ORDER BY students DESC, c.title'
        )->fetchAll();
        $completion = db()->query(
            'SELECT c.title AS name, c.completion_rate AS rate
             FROM courses c ORDER BY c.title'
        )->fetchAll();
        $activity = db()->query(
            "SELECT DATE_FORMAT(m.created_at, '%b') AS month,
                    SUM(m.duration_hours) AS hours
             FROM course_modules m
             GROUP BY YEAR(m.created_at), MONTH(m.created_at), DATE_FORMAT(m.created_at, '%b')
             ORDER BY YEAR(m.created_at) DESC, MONTH(m.created_at) DESC
             LIMIT 6"
        )->fetchAll();
        json_response(['success' => true, 'data' => [
            'progress' => array_reverse($progress),
            'popularity' => $popularity,
            'completion' => $completion,
            'instructorActivity' => array_reverse($activity),
        ]]);
    }

    if ($resource === 'users') {
        if ($method === 'GET' && !$id) {
            $user = require_user();
            $role = $_GET['role'] ?? '';
            if ($role !== '' && !in_array($role, ['Student', 'Teacher', 'Admin'], true)) {
                json_response(['success' => false, 'message' => 'Invalid user role.'], 422);
            }
            if ($role === 'Student' || $role === '') {
                require_role(['Admin', 'Teacher']);
            } elseif ($role === 'Admin') {
                require_role(['Admin']);
            }
            $sql = "SELECT u.id, u.name, u.email, u.role, u.status, u.subject, DATE(u.created_at) AS joinDate,
                        (SELECT COUNT(*) FROM courses c WHERE c.teacher_id = u.id) AS courses,
                        (SELECT COUNT(DISTINCT e.student_id) FROM enrollments e
                         JOIN courses c ON c.id = e.course_id WHERE c.teacher_id = u.id) AS students,
                        (SELECT COALESCE(ROUND(AVG(c.rating), 1), 0) FROM courses c WHERE c.teacher_id = u.id) AS rating,
                        u.learning_progress AS progress, u.grade_label AS grade,
                        (SELECT GROUP_CONCAT(e.course_id ORDER BY e.course_id)
                         FROM enrollments e WHERE e.student_id = u.id) AS course_ids
                     FROM users u";
            $params = [];
            if ($role !== '') {
                $sql .= ' WHERE u.role = ?';
                $params[] = $role;
            } else {
                $sql .= " WHERE u.role IN ('Student', 'Teacher')";
            }
            if ($role === 'Student' && $user['role'] === 'Teacher') {
                $sql .= ' AND EXISTS (
                    SELECT 1 FROM enrollments e
                    JOIN courses c ON c.id = e.course_id
                    WHERE e.student_id = u.id AND c.teacher_id = ?
                )';
                $params[] = $user['id'];
            }
            $sql .= ' ORDER BY u.id DESC';
            $stmt = db()->prepare($sql);
            $stmt->execute($params);
            $rows = $stmt->fetchAll();
            foreach ($rows as &$row) {
                $row['enrolledCourses'] = $row['course_ids'] ? array_map('intval', explode(',', $row['course_ids'])) : [];
                $row['progress'] = (int)$row['progress'];
                $row['courses'] = (int)$row['courses'];
                $row['students'] = (int)$row['students'];
                $row['rating'] = (float)$row['rating'];
                unset($row['course_ids']);
            }
            unset($row);
            json_response(['success' => true, 'data' => $rows]);
        }

        if ($method === 'POST' && !$id) {
            $user = require_role(['Admin']);
            $name = required_string($data, 'name');
            $email = strtolower(required_string($data, 'email'));
            $password = (string)($data['password'] ?? '');
            $role = required_string($data, 'role');
            $subject = required_string($data, 'subject');
            $courseId = (int)($data['course_id'] ?? 0);
            if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8 ||
                !in_array($role, ['Student', 'Teacher'], true)) {
                json_response(['success' => false, 'message' => 'Enter a name, valid email, password of at least 8 characters, and a valid role.'], 422);
            }
            if ($role === 'Teacher' && $subject === '') {
                json_response(['success' => false, 'message' => 'Teacher subject is required.'], 422);
            }
            if ($role === 'Student' && $courseId > 0) {
                $stmt = db()->prepare('SELECT id FROM courses WHERE id = ?');
                $stmt->execute([$courseId]);
                if (!$stmt->fetch()) {
                    json_response(['success' => false, 'message' => 'Course not found.'], 404);
                }
            }
            $enrollmentDate = required_string($data, 'enrollment_date');
            if ($enrollmentDate !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $enrollmentDate)) {
                json_response(['success' => false, 'message' => 'Enrollment date is invalid.'], 422);
            }
            $stmt = db()->prepare('SELECT id FROM users WHERE email = ?');
            $stmt->execute([$email]);
            if ($stmt->fetch()) {
                json_response(['success' => false, 'message' => 'An account with this email already exists.'], 409);
            }
            db()->beginTransaction();
            try {
                $stmt = db()->prepare(
                    'INSERT INTO users (name, email, password, role, status, subject, created_at)
                     VALUES (?, ?, ?, ?, ?, ?, COALESCE(?, NOW()))'
                );
                $stmt->execute([
                    $name,
                    $email,
                    password_hash($password, PASSWORD_DEFAULT),
                    $role,
                    in_array($data['status'] ?? 'Active', ['Active', 'Inactive'], true) ? $data['status'] ?? 'Active' : 'Active',
                    $role === 'Teacher' ? $subject : null,
                    $enrollmentDate !== '' ? $enrollmentDate : null,
                ]);
                $newUserId = (int)db()->lastInsertId();
                if ($role === 'Student' && $courseId > 0) {
                    $stmt = db()->prepare(
                        'INSERT INTO enrollments (student_id, course_id, enrolled_at) VALUES (?, ?, COALESCE(?, NOW()))'
                    );
                    $stmt->execute([$newUserId, $courseId, $enrollmentDate !== '' ? $enrollmentDate : null]);
                }
                db()->commit();
            } catch (Throwable $e) {
                db()->rollBack();
                throw $e;
            }
            json_response(['success' => true, 'id' => $newUserId], 201);
        }

        if ($method === 'DELETE' && $id) {
            $user = require_role(['Admin']);
            if ($id === (int)$user['id']) {
                json_response(['success' => false, 'message' => 'You cannot delete your own account.'], 403);
            }
            $stmt = db()->prepare("DELETE FROM users WHERE id = ? AND role IN ('Student', 'Teacher')");
            $stmt->execute([$id]);
            if (!$stmt->rowCount()) {
                json_response(['success' => false, 'message' => 'Student or teacher not found.'], 404);
            }
            json_response(['success' => true]);
        }
    }

    if ($resource === 'courses') {
        $user = require_user();
        if ($method === 'GET' && !$id) {
            $rows = db()->query(
                'SELECT c.*, c.level AS difficulty, c.duration_hours AS duration,
                        c.thumbnail_url AS thumbnailUrl, c.progress_percent AS progress, u.name AS instructor,
                        u.email AS instructorEmail,
                        (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS enrolled
                 FROM courses c LEFT JOIN users u ON u.id = c.teacher_id
                 ORDER BY c.id DESC'
            )->fetchAll();
            foreach ($rows as &$row) {
                $row['id'] = (int)$row['id'];
                $row['duration'] = (float)$row['duration'];
                $row['enrolled'] = (int)$row['enrolled'];
                $row['rating'] = (float)$row['rating'];
                $row['progress'] = (float)$row['progress'];
                $row['completionRate'] = (float)$row['completion_rate'];
                $row['modules'] = lms_course_modules($row['id']);
            }
            unset($row);
            json_response(['success' => true, 'data' => $rows]);
        }

        if ($method === 'POST' && !$id) {
            require_role(['Admin', 'Teacher']);
            $title = required_string($data, 'title');
            $category = required_string($data, 'category');
            $difficulty = required_string($data, 'difficulty');
            $duration = (float)($data['duration'] ?? 0);
            if ($title === '' || $category === '' || $difficulty === '' || $duration <= 0) {
                json_response(['success' => false, 'message' => 'Course title, category, difficulty, and positive duration are required.'], 422);
            }
            $teacherId = (int)$user['id'];
            if ($user['role'] === 'Admin') {
                $stmt = db()->prepare("SELECT id FROM users WHERE email = ? AND role = 'Teacher' AND status = 'Active'");
                $stmt->execute([strtolower(required_string($data, 'instructorEmail'))]);
                $teacherId = (int)$stmt->fetchColumn();
                if (!$teacherId) {
                    json_response(['success' => false, 'message' => 'Select an active teacher for this course.'], 422);
                }
            }
            $stmt = db()->prepare(
                'INSERT INTO courses (title, description, category, level, duration_hours, thumbnail_url, teacher_id)
                 VALUES (?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                $title,
                required_string($data, 'description'),
                $category,
                $difficulty,
                $duration,
                required_string($data, 'thumbnail_url'),
                $teacherId,
            ]);
            json_response(['success' => true, 'id' => (int)db()->lastInsertId()], 201);
        }

        if ($method === 'POST' && ($parts[2] ?? '') === 'modules' && $id) {
            if (!in_array($user['role'], ['Admin', 'Teacher'], true) ||
                !lms_resource_owner('courses', 'teacher_id', $id, $user)) {
                json_response(['success' => false, 'message' => 'You do not have permission to add modules to this course.'], 403);
            }
            $title = required_string($data, 'title');
            $duration = (float)($data['duration'] ?? 0);
            $type = required_string($data, 'type');
            if ($title === '' || $duration <= 0 || !in_array($type, ['Video', 'Assignment', 'Quiz', 'Reading'], true)) {
                json_response(['success' => false, 'message' => 'Enter a module title, positive duration, and valid module type.'], 422);
            }
            $stmt = db()->prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 FROM course_modules WHERE course_id = ?');
            $stmt->execute([$id]);
            $sortOrder = (int)$stmt->fetchColumn();
            $stmt = db()->prepare(
                'INSERT INTO course_modules (course_id, title, duration_hours, type, sort_order) VALUES (?, ?, ?, ?, ?)'
            );
            $stmt->execute([$id, $title, $duration, $type, $sortOrder]);
            json_response(['success' => true, 'id' => (int)db()->lastInsertId()], 201);
        }

        if ($method === 'DELETE' && $id) {
            $user = require_role(['Admin', 'Teacher']);
            if (!lms_resource_owner('courses', 'teacher_id', $id, $user)) {
                json_response(['success' => false, 'message' => 'You can only delete courses you created.'], 403);
            }
            $stmt = db()->prepare('DELETE FROM courses WHERE id = ?');
            $stmt->execute([$id]);
            json_response(['success' => true]);
        }
    }

    if ($resource === 'assignments') {
        $user = require_user();
        if ($method === 'GET' && !$id) {
            $sql =
                'SELECT a.*, a.due_date AS dueDate, a.max_grade AS maxGrade,
                        c.title AS courseName, u.name AS instructor, u.email AS instructorEmail
                 FROM assignments a
                 LEFT JOIN courses c ON c.id = a.course_id
                 LEFT JOIN users u ON u.id = a.created_by
                 WHERE 1 = 1';
            $params = [];
            if ($user['role'] === 'Teacher') {
                $sql .= ' AND c.teacher_id = ?';
                $params[] = $user['id'];
            } elseif ($user['role'] === 'Student') {
                $sql .= ' AND EXISTS (
                    SELECT 1 FROM enrollments e
                    WHERE e.course_id = a.course_id AND e.student_id = ?
                )';
                $params[] = $user['id'];
            }
            $sql .= ' ORDER BY a.id DESC';
            $stmt = db()->prepare($sql);
            $stmt->execute($params);
            $rows = $stmt->fetchAll();
            $submissionSql =
                'SELECT s.id, s.assignment_id, s.student_id AS studentId, s.file_url AS file,
                        s.grade, s.feedback, s.submitted_at, u.name AS studentName
                 FROM submissions s JOIN users u ON u.id = s.student_id
                 WHERE s.assignment_id = ?';
            if ($user['role'] === 'Student') {
                $submissionSql .= ' AND s.student_id = ?';
            }
            $submissionSql .= ' ORDER BY s.submitted_at DESC';
            $submissionQuery = db()->prepare($submissionSql);
            foreach ($rows as &$row) {
                $submissionParams = [$row['id']];
                if ($user['role'] === 'Student') {
                    $submissionParams[] = $user['id'];
                }
                $submissionQuery->execute($submissionParams);
                $row['submissions'] = $submissionQuery->fetchAll();
                foreach ($row['submissions'] as &$submission) {
                    $submission['status'] = $submission['grade'] === null ? 'Submitted' : 'Graded';
                }
                unset($submission);
            }
            unset($row);
            json_response(['success' => true, 'data' => $rows]);
        }

        if ($method === 'POST' && !$id) {
            $user = require_role(['Admin', 'Teacher']);
            $title = required_string($data, 'title');
            $courseId = (int)($data['course_id'] ?? 0);
            $dueDate = required_string($data, 'due_date');
            $maxGrade = (float)($data['max_grade'] ?? 100);
            if ($title === '' || !$courseId || $maxGrade <= 0 ||
                ($dueDate !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $dueDate))) {
                json_response(['success' => false, 'message' => 'Enter a title, valid course, positive maximum grade, and valid due date.'], 422);
            }
            $stmt = db()->prepare('SELECT id, teacher_id FROM courses WHERE id = ?');
            $stmt->execute([$courseId]);
            $course = $stmt->fetch();
            if (!$course) {
                json_response(['success' => false, 'message' => 'Course not found.'], 404);
            }
            if ($user['role'] === 'Teacher' && (int)$course['teacher_id'] !== (int)$user['id']) {
                json_response(['success' => false, 'message' => 'You can only create assignments for your assigned courses.'], 403);
            }
            $stmt = db()->prepare(
                'INSERT INTO assignments (title, description, due_date, max_grade, course_id, created_by)
                 VALUES (?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                $title,
                required_string($data, 'description'),
                $dueDate !== '' ? $dueDate : null,
                $maxGrade,
                $courseId,
                $user['id'],
            ]);
            json_response(['success' => true, 'id' => (int)db()->lastInsertId()], 201);
        }

        if ($method === 'DELETE' && $id) {
            $user = require_role(['Admin', 'Teacher']);
            if (!lms_resource_owner('assignments', 'created_by', $id, $user)) {
                json_response(['success' => false, 'message' => 'You can only delete assignments you created.'], 403);
            }
            $stmt = db()->prepare('DELETE FROM assignments WHERE id = ?');
            $stmt->execute([$id]);
            json_response(['success' => true]);
        }
    }

    if ($resource === 'exams') {
        $user = require_user();
        if ($method === 'GET' && !$id) {
            $sql =
                'SELECT e.*, c.title AS courseName, c.thumbnail_url AS thumbnailUrl
                 FROM exams e LEFT JOIN courses c ON c.id = e.course_id
                 WHERE 1 = 1';
            $params = [];
            if ($user['role'] === 'Teacher') {
                $sql .= ' AND c.teacher_id = ?';
                $params[] = $user['id'];
            } elseif ($user['role'] === 'Student') {
                $sql .= ' AND EXISTS (
                    SELECT 1 FROM enrollments enrollment
                    WHERE enrollment.course_id = e.course_id AND enrollment.student_id = ?
                )';
                $params[] = $user['id'];
            }
            $sql .= ' ORDER BY e.id DESC';
            $stmt = db()->prepare($sql);
            $stmt->execute($params);
            $rows = $stmt->fetchAll();
            $includeAnswers = in_array($user['role'], ['Admin', 'Teacher'], true);
            $attemptQuery = db()->prepare(
                'SELECT id, attempt_number AS attemptNumber, score, passed
                 FROM exam_attempts WHERE exam_id = ? AND student_id = ? AND status = \'Submitted\'
                 ORDER BY attempt_number DESC LIMIT 1'
            );
            foreach ($rows as &$row) {
                $row['id'] = (int)$row['id'];
                $row['courseId'] = (int)$row['course_id'];
                $row['timeLimit'] = (int)$row['duration_minutes'] * 60;
                $row['questions'] = lms_exam_questions($row['id'], $includeAnswers);
                $row['totalMarks'] = count($row['questions']) * 2;
                $attemptQuery->execute([$row['id'], $user['id']]);
                $row['lastAttempt'] = $attemptQuery->fetch() ?: null;
                if ($row['lastAttempt']) {
                    $row['lastAttempt']['totalMarks'] = count($row['questions']) * 2;
                    $row['lastAttempt']['attemptNumber'] = (int)$row['lastAttempt']['attemptNumber'];
                    $row['lastAttempt']['score'] = (float)$row['lastAttempt']['score'];
                    $row['lastAttempt']['passed'] = (bool)$row['lastAttempt']['passed'];
                }
            }
            unset($row);
            json_response(['success' => true, 'data' => $rows]);
        }

        if ($method === 'POST' && !$id) {
            $user = require_role(['Admin', 'Teacher']);
            $title = required_string($data, 'title');
            $courseId = (int)($data['course_id'] ?? 0);
            $duration = (int)($data['duration_minutes'] ?? 20);
            if ($title === '' || !$courseId || $duration < 1 || $duration > 120) {
                json_response(['success' => false, 'message' => 'Enter an exam title, course, and duration between 1 and 120 minutes.'], 422);
            }
            $stmt = db()->prepare('SELECT id, teacher_id FROM courses WHERE id = ?');
            $stmt->execute([$courseId]);
            $course = $stmt->fetch();
            if (!$course) {
                json_response(['success' => false, 'message' => 'Course not found.'], 404);
            }
            if ($user['role'] === 'Teacher' && (int)$course['teacher_id'] !== (int)$user['id']) {
                json_response(['success' => false, 'message' => 'You can only create exams for your assigned courses.'], 403);
            }
            db()->beginTransaction();
            try {
                $stmt = db()->prepare(
                    'INSERT INTO exams (title, description, duration_minutes, course_id, created_by)
                     VALUES (?, ?, ?, ?, ?)'
                );
                $stmt->execute([$title, required_string($data, 'description'), $duration, $courseId, $user['id']]);
                $examId = (int)db()->lastInsertId();
                $stmt = db()->prepare(
                    'INSERT INTO exam_questions (exam_id, question, options_json, correct_option, explanation, sort_order)
                     VALUES (?, ?, ?, 0, ?, 1)'
                );
                $stmt->execute([
                    $examId,
                    'New question',
                    json_encode(['Option A', 'Option B', 'Option C', 'Option D']),
                    'Add an explanation for the correct answer.',
                ]);
                db()->commit();
            } catch (Throwable $e) {
                db()->rollBack();
                throw $e;
            }
            json_response(['success' => true, 'id' => $examId], 201);
        }

        if ($method === 'PUT' && $id) {
            $user = require_role(['Admin', 'Teacher']);
            if (!lms_resource_owner('exams', 'created_by', $id, $user)) {
                json_response(['success' => false, 'message' => 'You can only edit exams you created.'], 403);
            }
            $duration = (int)($data['duration_minutes'] ?? 0);
            if ($duration < 1 || $duration > 120) {
                json_response(['success' => false, 'message' => 'Exam duration must be between 1 and 120 minutes.'], 422);
            }
            $stmt = db()->prepare('UPDATE exams SET duration_minutes = ? WHERE id = ?');
            $stmt->execute([$duration, $id]);
            json_response(['success' => true]);
        }

        if ($method === 'DELETE' && $id) {
            $user = require_role(['Admin', 'Teacher']);
            if (!lms_resource_owner('exams', 'created_by', $id, $user)) {
                json_response(['success' => false, 'message' => 'You can only delete exams you created.'], 403);
            }
            $stmt = db()->prepare('DELETE FROM exams WHERE id = ?');
            $stmt->execute([$id]);
            json_response(['success' => true]);
        }
    }

    if ($resource === 'exam-questions' && $method === 'POST' && !$id) {
        $user = require_role(['Admin', 'Teacher']);
        $examId = (int)($data['exam_id'] ?? 0);
        if (!$examId || !lms_resource_owner('exams', 'created_by', $examId, $user)) {
            json_response(['success' => false, 'message' => 'You can only add questions to exams you manage.'], 403);
        }
        $question = required_string($data, 'question');
        $options = $data['options'] ?? null;
        $correct = isset($data['correct']) ? (int)$data['correct'] : -1;
        if ($question === '' || !is_array($options) || count($options) !== 4 || $correct < 0 || $correct > 3) {
            json_response(['success' => false, 'message' => 'A question, four answer options, and a correct option are required.'], 422);
        }
        foreach ($options as $option) {
            if (!is_string($option) || trim($option) === '') {
                json_response(['success' => false, 'message' => 'All four answer options must be filled in.'], 422);
            }
        }
        $stmt = db()->prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 FROM exam_questions WHERE exam_id = ?');
        $stmt->execute([$examId]);
        $sortOrder = (int)$stmt->fetchColumn();
        $stmt = db()->prepare(
            'INSERT INTO exam_questions (exam_id, question, options_json, correct_option, explanation, sort_order)
             VALUES (?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $examId,
            $question,
            json_encode(array_values($options), JSON_UNESCAPED_UNICODE),
            $correct,
            required_string($data, 'explanation'),
            $sortOrder,
        ]);
        json_response(['success' => true, 'id' => (int)db()->lastInsertId()], 201);
    }

    if ($resource === 'exam-questions' && $method === 'PUT' && $id) {
        $user = require_role(['Admin', 'Teacher']);
        $stmt = db()->prepare(
            'SELECT q.exam_id, e.created_by FROM exam_questions q
             JOIN exams e ON e.id = q.exam_id WHERE q.id = ?'
        );
        $stmt->execute([$id]);
        $questionOwner = $stmt->fetch();
        if (!$questionOwner) {
            json_response(['success' => false, 'message' => 'Exam question not found.'], 404);
        }
        if ($user['role'] !== 'Admin' && (int)$questionOwner['created_by'] !== (int)$user['id']) {
            json_response(['success' => false, 'message' => 'You can only edit questions in exams you created.'], 403);
        }
        $question = required_string($data, 'question');
        $options = $data['options'] ?? null;
        $correct = isset($data['correct']) ? (int)$data['correct'] : -1;
        if ($question === '' || !is_array($options) || count($options) !== 4 || $correct < 0 || $correct > 3) {
            json_response(['success' => false, 'message' => 'A question, four answer options, and a correct option are required.'], 422);
        }
        foreach ($options as $option) {
            if (!is_string($option) || trim($option) === '') {
                json_response(['success' => false, 'message' => 'All four answer options must be filled in.'], 422);
            }
        }
        $stmt = db()->prepare(
            'UPDATE exam_questions SET question = ?, options_json = ?, correct_option = ?, explanation = ? WHERE id = ?'
        );
        $stmt->execute([
            $question,
            json_encode(array_values($options), JSON_UNESCAPED_UNICODE),
            $correct,
            required_string($data, 'explanation'),
            $id,
        ]);
        json_response(['success' => true]);
    }

    if ($resource === 'attempts') {
        if ($method === 'GET' && ($parts[1] ?? '') === 'active') {
            $user = require_role(['Student']);
            $stmt = db()->prepare(
                'SELECT id, exam_id AS examId, attempt_number AS attemptNumber, answers_json AS answersJson,
                        current_question AS currentQuestion, started_at AS startedAt
                 FROM exam_attempts WHERE student_id = ? AND status = \'InProgress\' ORDER BY started_at DESC'
            );
            $stmt->execute([$user['id']]);
            $attempts = $stmt->fetchAll();
            foreach ($attempts as &$attempt) {
                $attempt['id'] = (int)$attempt['id'];
                $attempt['examId'] = (int)$attempt['examId'];
                $attempt['attemptNumber'] = (int)$attempt['attemptNumber'];
                $attempt['currentQuestion'] = (int)$attempt['currentQuestion'];
                $attempt['answers'] = json_decode($attempt['answersJson'], true) ?: [];
                unset($attempt['answersJson']);
                $stmt = db()->prepare('SELECT duration_minutes FROM exams WHERE id = ?');
                $stmt->execute([$attempt['examId']]);
                $duration = (int)$stmt->fetchColumn() * 60;
                $stmt = db()->prepare('SELECT GREATEST(0, TIMESTAMPDIFF(SECOND, ?, NOW()))');
                $stmt->execute([$attempt['startedAt']]);
                $attempt['timeLeft'] = max(0, $duration - (int)$stmt->fetchColumn());
            }
            unset($attempt);
            json_response(['success' => true, 'data' => $attempts]);
        }
        if ($method === 'POST' && ($parts[1] ?? '') === 'start') {
            $user = require_role(['Student']);
            $examId = (int)($data['exam_id'] ?? 0);
            $stmt = db()->prepare(
                'SELECT e.id, e.duration_minutes FROM exams e
                 JOIN enrollments en ON en.course_id = e.course_id
                 WHERE e.id = ? AND en.student_id = ? AND en.status = \'Active\''
            );
            $stmt->execute([$examId, $user['id']]);
            $exam = $stmt->fetch();
            if (!$exam) json_response(['success' => false, 'message' => 'Exam not found or you are not enrolled in its course.'], 404);
            $stmt = db()->prepare('SELECT id FROM exam_attempts WHERE exam_id = ? AND student_id = ? AND status = \'InProgress\'');
            $stmt->execute([$examId, $user['id']]);
            $active = $stmt->fetchColumn();
            if (!$active) {
                $stmt = db()->prepare('SELECT COALESCE(MAX(attempt_number), 0) + 1 FROM exam_attempts WHERE exam_id = ? AND student_id = ?');
                $stmt->execute([$examId, $user['id']]);
                $number = (int)$stmt->fetchColumn();
                $stmt = db()->prepare(
                    'INSERT INTO exam_attempts (exam_id, student_id, attempt_number, answers_json, status, started_at)
                     VALUES (?, ?, ?, \'{}\', \'InProgress\', NOW())'
                );
                $stmt->execute([$examId, $user['id'], $number]);
            }
            json_response(['success' => true]);
        }
        if ($method === 'PUT' && $id) {
            $user = require_role(['Student']);
            $answers = $data['answers'] ?? null;
            if (!is_array($answers)) json_response(['success' => false, 'message' => 'Answers must be an object.'], 422);
            $stmt = db()->prepare(
                'UPDATE exam_attempts SET answers_json = ?, current_question = ?
                 WHERE id = ? AND student_id = ? AND status = \'InProgress\''
            );
            $stmt->execute([json_encode($answers), max(0, (int)($data['current_question'] ?? 0)), $id, $user['id']]);
            if (!$stmt->rowCount()) {
                $check = db()->prepare('SELECT id FROM exam_attempts WHERE id = ? AND student_id = ? AND status = \'InProgress\'');
                $check->execute([$id, $user['id']]);
                if (!$check->fetch()) json_response(['success' => false, 'message' => 'Active exam attempt not found.'], 404);
            }
            json_response(['success' => true]);
        }
        if ($method === 'GET' && !$id) {
            $user = require_role(['Admin', 'Teacher', 'Student']);
            $stmt = db()->prepare(
                'SELECT exam_id, attempt_number AS attemptNumber, score, passed
                 FROM exam_attempts WHERE student_id = ? AND status = \'Submitted\' ORDER BY submitted_at DESC'
            );
            $stmt->execute([$user['id']]);
            json_response(['success' => true, 'data' => $stmt->fetchAll()]);
        }
        if ($method === 'POST') {
            $user = require_role(['Student']);
            $examId = (int)($data['exam_id'] ?? 0);
            $answers = $data['answers'] ?? null;
            $timeTaken = max(0, (int)($data['time_taken_seconds'] ?? 0));
            if (!$examId || !is_array($answers)) {
                json_response(['success' => false, 'message' => 'An exam and answer list are required.'], 422);
            }
            $stmt = db()->prepare(
                'SELECT e.id, e.duration_minutes, a.id AS attempt_id, a.attempt_number, a.started_at,
                        a.answers_json AS saved_answers
                 FROM exams e JOIN exam_attempts a ON a.exam_id = e.id
                 WHERE e.id = ? AND a.student_id = ? AND a.status = \'InProgress\''
            );
            $stmt->execute([$examId, $user['id']]);
            $exam = $stmt->fetch();
            if (!$exam) {
                json_response(['success' => false, 'message' => 'No active attempt exists for this exam. Start the exam first.'], 404);
            }
            $elapsedQuery = db()->prepare('SELECT GREATEST(0, TIMESTAMPDIFF(SECOND, ?, NOW()))');
            $elapsedQuery->execute([$exam['started_at']]);
            $elapsed = (int)$elapsedQuery->fetchColumn();
            $timeTaken = min((int)$exam['duration_minutes'] * 60, $elapsed);
            if ($elapsed >= (int)$exam['duration_minutes'] * 60) {
                $answers = json_decode($exam['saved_answers'], true) ?: [];
            }
            $questions = lms_exam_questions($examId, true);
            if (!$questions) {
                json_response(['success' => false, 'message' => 'This exam has no questions.'], 422);
            }
            $correctCount = 0;
            foreach ($questions as $question) {
                $answer = $answers[(string)$question['id']] ?? $answers[$question['id']] ?? null;
                if (is_numeric($answer) && (int)$answer === $question['correct']) {
                    $correctCount++;
                }
            }
            $count = count($questions);
            $score = $correctCount * 2;
            $attemptNumber = (int)$exam['attempt_number'];
            $stmt = db()->prepare(
                'UPDATE exam_attempts SET answers_json = ?, score = ?, correct_count = ?,
                 question_count = ?, time_taken_seconds = ?, passed = ?, status = \'Submitted\',
                 submitted_at = NOW() WHERE id = ? AND student_id = ? AND status = \'InProgress\''
            );
            $stmt->execute([
                json_encode($answers),
                $score,
                $correctCount,
                $count,
                $timeTaken,
                $score >= $count,
                $exam['attempt_id'],
                $user['id'],
            ]);
            json_response(['success' => true, 'data' => [
                'id' => (int)$exam['attempt_id'],
                'attemptNumber' => $attemptNumber,
                'score' => $score,
                'correct' => $correctCount,
                'wrong' => $count - $correctCount,
                'totalMarks' => $count * 2,
                'passed' => $score >= $count,
                'timeTaken' => $timeTaken,
                'answers' => $answers,
                'exam' => [
                    'id' => $examId,
                    'timeLimit' => (int)$exam['duration_minutes'] * 60,
                    'questions' => $questions,
                ],
            ]]);
        }
    }

    return false;
}
