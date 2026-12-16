<?php
require_once __DIR__ . '/../config/database.php';

/**
 * Sends a JSON response and stops execution.
 */
function json_response($data, $status = 200) {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Decodes the JSON request body into an associative array.
 */
function request_data() {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

/**
 * Returns a trimmed string value from the request data, or '' if missing/invalid.
 */
function required_string($data, $key) {
    return isset($data[$key]) && is_string($data[$key]) ? trim($data[$key]) : '';
}
