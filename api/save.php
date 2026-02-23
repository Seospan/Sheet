<?php
header('Content-Type: application/json');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$config = require __DIR__ . '/../players-config.php';

$name     = $_POST['name']     ?? '';
$hash     = $_POST['hash']     ?? '';
$password = $_POST['password'] ?? '';

// Validate name: only lowercase alphanumeric, hyphens, underscores
if (!preg_match('/^[a-z0-9_-]+$/', $name) || !isset($config[$name])) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Unknown player']);
    exit;
}

// Validate password: player's own OR GM master override
$player = $config[$name];
if ($password !== $player['password'] && $password !== GM_MASTER_PASSWORD) {
    http_response_code(403);
    echo json_encode(['ok' => false, 'error' => 'Wrong password']);
    exit;
}

// Validate hash: LZ-String encoded URI component uses A-Za-z0-9 + - $ =
if ($hash !== '' && !preg_match('/^[A-Za-z0-9+\-$=]+$/', $hash)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid data format']);
    exit;
}

// Write to file (LOCK_EX prevents corruption from concurrent saves)
$hashFile = __DIR__ . '/../players/' . $name . '.json';
$result   = file_put_contents($hashFile, $hash, LOCK_EX);

if ($result === false) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Write failed']);
    exit;
}

echo json_encode(['ok' => true]);
