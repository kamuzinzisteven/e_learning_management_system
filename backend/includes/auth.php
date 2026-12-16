<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/response.php';

function authorization_header() {
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if ($header === '' && function_exists('getallheaders')) {
        foreach (getallheaders() as $name => $value) {
            if (strtolower($name) === 'authorization') {
                return $value;
            }
        }
    }
    return $header;
}

/**
 * Returns the authenticated user from a Bearer token, or null.
 * Token is sent as: Authorization: Bearer <64-hex-token>
 */
function current_user() {
    $header = authorization_header();
    if (!preg_match('/Bearer\s+([a-f0-9]{64})/i', $header, $m)) {
        return null;
    }
    $stmt = db()->prepare(
        'SELECT u.id, u.name, u.email, u.role, u.photo FROM user_tokens t
         JOIN users u ON u.id = t.user_id
         WHERE t.token_hash = ? AND t.expires_at > NOW() AND u.status = "Active"'
    );
    $stmt->execute([hash('sha256', $m[1])]);
    return $stmt->fetch() ?: null;
}

/**
 * Requires a logged-in user; returns the user or sends a 401 JSON response.
 */
function require_user() {
    $user = current_user();
    if (!$user) {
        json_response(['success' => false, 'message' => 'Please log in again.'], 401);
    }
    return $user;
}

/**
 * Requires a logged-in user with one of the given roles; sends 403 otherwise.
 */
function require_role($roles) {
    $user = require_user();
    if (!in_array($user['role'], $roles, true)) {
        json_response(['success' => false, 'message' => 'You do not have permission for this action.'], 403);
    }
    return $user;
}

/**
 * Creates a new session token for a user (valid 7 days). Returns the raw token.
 */
function create_token($user_id) {
    $token = bin2hex(random_bytes(32));
    $stmt = db()->prepare(
        'INSERT INTO user_tokens (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))'
    );
    $stmt->execute([$user_id, hash('sha256', $token)]);
    return $token;
}
