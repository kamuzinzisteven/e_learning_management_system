<?php
// LearnHub LMS - Procedural PHP Backend Configuration
// Edit these values if your MySQL host, database name, username or password differ.

define('DB_HOST', '127.0.0.1');
define('DB_NAME', 'learnhub_db');
define('DB_USER', 'root');
define('DB_PASS', '');

// Frontend origin allowed to call this API (CORS).
// Update this to match your Vite dev server URL (default http://localhost:5173).
define('APP_ORIGIN', 'http://localhost:5173');

// The API is served from this script's directory, regardless of the project folder name.
define('API_BASE_PATH', rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/backend/api/index.php')), '/'));
