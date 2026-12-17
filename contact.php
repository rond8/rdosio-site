<?php
// Sponsor inquiry handler
const TO   = 'rdostudio2026@gmail.com';
const FROM = 'no-reply@rdosio.shop'; // create this mailbox in Hostinger

header('Content-Type: application/json; charset=utf-8');

function reply(int $code, bool $ok, string $error = ''): void {
    http_response_code($code);
    echo json_encode(['ok' => $ok, 'error' => $error]);
    exit;
}

// One line of text only, so nobody can inject mail headers
function field(string $key, int $max, bool $oneLine = true): string {
    $v = isset($_POST[$key]) && is_string($_POST[$key]) ? trim($_POST[$key]) : '';
    if ($oneLine) $v = preg_replace('/[\r\n\0]+/', ' ', $v);
    return substr($v, 0, $max);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') reply(405, false, 'Method not allowed.');
if (field('website', 100) !== '') reply(200, true); // bot trap

$name     = field('name', 80);
$business = field('business', 120);
$email    = field('email', 120);
$message  = field('message', 4000, false);

if ($name === '' || $business === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    reply(422, false, 'Please fill in every field with a valid email.');
}

// One message per visitor per minute
$lock = sys_get_temp_dir() . '/rdos_' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '');
if (is_file($lock) && time() - filemtime($lock) < 60) reply(429, false, 'Please wait a minute before sending again.');

$subject = '=?UTF-8?B?' . base64_encode("RDOS banner ad inquiry: $business") . '?=';
$body    = "Name: $name\nBusiness: $business\nEmail: $email\n\n$message\n";
$headers = [
    'From' => 'RDOS Website <' . FROM . '>',
    'Reply-To' => $email,
    'Content-Type' => 'text/plain; charset=UTF-8',
];

if (!mail(TO, $subject, $body, $headers, '-f' . FROM)) {
    reply(500, false, 'Could not send. Please email ' . TO . ' instead.');
}
touch($lock);
reply(200, true);
