<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
$allowedOrigins = ['https://www.dubaituskers.com', 'https://dubaituskers.com', 'https://mobile.dubaituskers.com', 'http://127.0.0.1:5173', 'http://localhost:5173'];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowedOrigins, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
    header('Access-Control-Allow-Headers: Authorization, Content-Type');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
}
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(in_array($origin, $allowedOrigins, true) ? 204 : 403); exit; }
function respond(array $data, int $status = 200): never {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}
function reject(string $message, int $status): never { respond(['error' => $message], $status); }
$privateDir = dirname(__DIR__, 3) . '/private/gallery';
$configPath = $privateDir . '/config.php';
if (!is_file($configPath)) reject('Gallery configuration is unavailable.', 503);
$config = require $configPath;
function readCatalogue(): array {
    global $privateDir;
    $path = $privateDir . '/catalogue.json';
    if (!is_file($path)) return ['photos' => [], 'hiddenIds' => [], 'albumNames' => []];
    $data = json_decode((string) file_get_contents($path), true, 512, JSON_THROW_ON_ERROR);
    if (!is_array($data) || !isset($data['photos'], $data['hiddenIds'], $data['albumNames'])) throw new RuntimeException('Invalid gallery catalogue.');
    return $data;
}
function withCatalogue(bool $write, callable $callback): array {
    global $privateDir;
    $lock = fopen($privateDir . '/catalogue.lock', 'c');
    if (!$lock || !flock($lock, $write ? LOCK_EX : LOCK_SH)) throw new RuntimeException('Cannot lock gallery catalogue.');
    try {
        $catalogue = readCatalogue();
        $result = $callback($catalogue);
        if ($write) {
            $temp = tempnam($privateDir, 'catalogue-');
            if ($temp === false) throw new RuntimeException('Cannot prepare gallery catalogue.');
            try {
                $json = json_encode($catalogue, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
                if (file_put_contents($temp, $json) !== strlen($json) || !rename($temp, $privateDir . '/catalogue.json')) throw new RuntimeException('Cannot save gallery catalogue.');
                chmod($privateDir . '/catalogue.json', 0600);
            } finally { if (is_file($temp)) unlink($temp); }
        }
        return $result;
    } finally { flock($lock, LOCK_UN); fclose($lock); }
}
function albumName(mixed $value): string {
    if (!is_string($value) || trim($value) === '' || strlen($value) > 480) reject('Enter an album name of up to 120 characters.', 400);
    return trim($value);
}
try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $data = withCatalogue(false, fn(array &$catalogue): array => $catalogue);
        // An empty object is easier for clients to consume than an empty PHP array.
        $data['albumNames'] = (object) $data['albumNames'];
        respond($data);
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') reject('Method not allowed.', 405);
    if ($origin !== '' && !in_array($origin, $allowedOrigins, true)) reject('Origin not allowed.', 403);
    $authorization = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (!preg_match('/^Bearer ([A-Za-z0-9._-]+)$/', $authorization, $match)) reject('Sign in to manage the gallery.', 401);
    $curl = curl_init(rtrim($config['supabase_url'], '/') . '/auth/v1/user');
    curl_setopt_array($curl, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10, CURLOPT_HTTPHEADER => ['apikey: ' . $config['supabase_anon_key'], 'Authorization: Bearer ' . $match[1]]]);
    $authBody = curl_exec($curl); $authStatus = curl_getinfo($curl, CURLINFO_HTTP_CODE); curl_close($curl);
    if ($authBody === false || $authStatus !== 200) reject('Your sign-in has expired. Please sign in again.', 401);
    $user = json_decode($authBody, true, 512, JSON_THROW_ON_ERROR);
    if (($user['email'] ?? '') !== 'admin@dubaituskers.com') reject('Only the club administrator can manage gallery albums.', 403);
    $isUpload = str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'multipart/form-data');
    $input = $isUpload ? $_POST : json_decode((string) file_get_contents('php://input'), true, 512, JSON_THROW_ON_ERROR);
    if (!is_array($input)) reject('Invalid gallery request.', 400);
    $action = $input['action'] ?? '';
    if ($action === 'upload') {
        $category = albumName($input['category'] ?? null);
        $photo = $_FILES['photo'] ?? null;
        if (!$photo || $photo['error'] !== UPLOAD_ERR_OK) reject('The photo could not be received. Use a file no larger than 10 MB.', 400);
        if ($photo['size'] > 10 * 1024 * 1024 || !is_uploaded_file($photo['tmp_name'])) reject('Choose a photo no larger than 10 MB.', 400);
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($photo['tmp_name']);
        $extensions = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'];
        if (!isset($extensions[$mime]) || getimagesize($photo['tmp_name']) === false) reject('Choose a valid JPG, PNG, WebP or GIF photo.', 400);
        $id = 'gallery-' . bin2hex(random_bytes(16)); $filename = $id . '.' . $extensions[$mime];
        $uploadDir = __DIR__ . '/uploads';
        if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true)) throw new RuntimeException('Cannot create upload directory.');
        $destination = $uploadDir . '/' . $filename;
        if (!move_uploaded_file($photo['tmp_name'], $destination)) throw new RuntimeException('Cannot store photo.');
        chmod($destination, 0644);
        $title = trim(pathinfo(basename($photo['name']), PATHINFO_FILENAME));
        $entry = ['id' => $id, 'title' => $title ?: 'Club photo', 'image_url' => rtrim($config['public_base_url'], '/') . '/uploads/' . $filename, 'caption' => null, 'category' => $category, 'created_at' => gmdate('c')];
        try {
            withCatalogue(true, function(array &$catalogue) use ($entry): array { $catalogue['photos'][] = $entry; return []; });
        } catch (Throwable $error) { unlink($destination); throw $error; }
        respond(['photo' => $entry], 201);
    }
    if ($action === 'rename') {
        $category = albumName($input['category'] ?? null); $title = albumName($input['title'] ?? null);
        withCatalogue(true, function(array &$catalogue) use ($category, $title): array { $catalogue['albumNames'][$category] = $title; return []; });
        respond(['ok' => true]);
    }
    if ($action === 'delete') {
        $id = $input['id'] ?? '';
        if (!is_string($id) || !preg_match('/^[A-Za-z0-9-]{1,80}$/', $id)) reject('Invalid photo ID.', 400);
        $removed = withCatalogue(true, function(array &$catalogue) use ($id): array {
            $removed = array_values(array_filter($catalogue['photos'], fn(array $photo): bool => $photo['id'] === $id));
            $catalogue['photos'] = array_values(array_filter($catalogue['photos'], fn(array $photo): bool => $photo['id'] !== $id));
            // Legacy rows remain in Supabase; the hidden ID removes them from the public gallery.
            if (!$removed && !in_array($id, $catalogue['hiddenIds'], true)) $catalogue['hiddenIds'][] = $id;
            return $removed;
        });
        foreach ($removed as $entry) {
            $filename = basename(parse_url($entry['image_url'], PHP_URL_PATH));
            if (preg_match('/^gallery-[a-f0-9]{32}\.(jpg|png|webp|gif)$/', $filename) && is_file(__DIR__ . '/uploads/' . $filename)) unlink(__DIR__ . '/uploads/' . $filename);
        }
        respond(['ok' => true]);
    }
    reject('Unknown gallery action.', 400);
} catch (JsonException $error) { reject('Invalid gallery data.', 400); }
catch (Throwable $error) { error_log('Tuskers gallery: ' . $error->getMessage()); reject('The gallery could not be updated. Please try again.', 500); }
