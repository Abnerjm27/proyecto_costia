<?php
/**
 * cambiar-password.php — Endpoint para cambio de contraseña del usuario autenticado
 */

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/Session.php';
require_once __DIR__ . '/../controllers/AuthController.php';

Session::iniciar();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'status'  => 'error',
        'mensaje' => 'Método no permitido.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$usuarioId = Session::usuarioId();
if (!$usuarioId) {
    http_response_code(401);
    echo json_encode([
        'status'  => 'error',
        'mensaje' => 'No autorizado. Inicia sesión para cambiar tu contraseña.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$inputRaw  = file_get_contents('php://input');
$inputJson = json_decode($inputRaw, true);
$data      = array_merge($_POST, is_array($inputJson) ? $inputJson : []);

$passwordActual    = (string)($data['password_actual'] ?? '');
$passwordNueva     = (string)($data['password_nueva'] ?? '');
$passwordConfirmar = (string)($data['password_confirmar'] ?? '');

if ($passwordConfirmar !== '' && $passwordNueva !== $passwordConfirmar) {
    http_response_code(400);
    echo json_encode([
        'status'  => 'error',
        'mensaje' => 'La nueva contraseña y su confirmación no coinciden.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $auth = new AuthController();
} catch (Throwable $e) {
    http_response_code(503);
    echo json_encode([
        'status'  => 'error',
        'mensaje' => 'Base de datos temporalmente no disponible.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$res = $auth->cambiarPassword($usuarioId, $passwordActual, $passwordNueva);
http_response_code($res['codigo'] ?? 200);
unset($res['codigo']);
echo json_encode($res, JSON_UNESCAPED_UNICODE);
