<?php
require_once __DIR__ . '/../config/database.php';
header('Content-Type: text/plain; charset=utf-8');

try {
    $email = 'adminlearnhub@gmail.com';
    $stmt = db()->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        echo "Admin already exists. Delete this setup folder now.";
        exit;
    }

    $hash = password_hash('Admin@123', PASSWORD_DEFAULT);
    $stmt = db()->prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, "Admin")');
    $stmt->execute(['LearnHub Administrator', $email, $hash]);

    echo "Admin created successfully.\n";
    echo "Email: adminlearnhub@gmail.com\n";
    echo "Temporary password: Admin@123\n";
    echo "Change this password before using the system.\n";
    echo "Delete the setup folder now.";
} catch (Throwable $e) {
    http_response_code(500);
    echo "Setup failed. Import database/learnhub_db.sql first. " . $e->getMessage();
}
