-- Remove the optional LearnHub demo seed records.
USE learnhub_db;
START TRANSACTION;

DELETE s
FROM submissions s
LEFT JOIN users demo_student ON demo_student.id = s.student_id
LEFT JOIN assignments a ON a.id = s.assignment_id
LEFT JOIN users demo_teacher ON demo_teacher.id = a.created_by
WHERE demo_student.email IN (
    'kwame@student.com', 'amina@student.com', 'james@student.com',
    'sophie@student.com', 'carlos@student.com', 'fatima@student.com'
) OR demo_teacher.email IN (
    'sarah@learnhub.com', 'maria@learnhub.com', 'alan@learnhub.com',
    'lisa@learnhub.com', 'kevin@learnhub.com', 'amara@learnhub.com'
);

DELETE FROM assignments
WHERE created_by IN (
    SELECT id FROM users WHERE email IN (
        'sarah@learnhub.com', 'maria@learnhub.com', 'alan@learnhub.com',
        'lisa@learnhub.com', 'kevin@learnhub.com', 'amara@learnhub.com'
    )
);

DELETE FROM exams
WHERE created_by IN (
    SELECT id FROM users WHERE email IN (
        'sarah@learnhub.com', 'maria@learnhub.com', 'alan@learnhub.com',
        'lisa@learnhub.com', 'kevin@learnhub.com', 'amara@learnhub.com'
    )
);

DELETE FROM courses
WHERE teacher_id IN (
    SELECT id FROM users WHERE email IN (
        'sarah@learnhub.com', 'maria@learnhub.com', 'alan@learnhub.com',
        'lisa@learnhub.com', 'kevin@learnhub.com', 'amara@learnhub.com'
    )
);

DELETE FROM users
WHERE email IN (
    'kwame@student.com', 'amina@student.com', 'james@student.com',
    'sophie@student.com', 'carlos@student.com', 'fatima@student.com',
    'sarah@learnhub.com', 'maria@learnhub.com', 'alan@learnhub.com',
    'lisa@learnhub.com', 'kevin@learnhub.com', 'amara@learnhub.com'
);

COMMIT;
