<?php
/**
 * admin.php — API REST protegida para el Panel de Moderación (solo rol admin)
 */

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/Session.php';
require_once __DIR__ . '/../controllers/AdminController.php';

Session::iniciar();

$usuarioId = Session::usuarioId();
if (!$usuarioId) {
    http_response_code(401);
    echo json_encode([
        'status'  => 'error',
        'mensaje' => 'No autorizado. Inicia sesión como administrador.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!Session::esAdmin()) {
    http_response_code(403);
    echo json_encode([
        'status'  => 'error',
        'mensaje' => 'Acceso denegado. Este módulo es exclusivo para administradores de plataforma.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $controller = new AdminController();
} catch (Throwable $e) {
    error_log('Error instanciando AdminController: ' . $e->getMessage());
    http_response_code(503);
    echo json_encode([
        'status'  => 'error',
        'mensaje' => 'Base de datos temporalmente no disponible.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $adminActivo = $controller->verificarAdminActivo($usuarioId);
} catch (Throwable $e) {
    error_log('Error verificando admin activo: ' . $e->getMessage());
    http_response_code(503);
    echo json_encode([
        'status'  => 'error',
        'mensaje' => 'No se pudieron verificar los permisos administrativos en la base de datos.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!$adminActivo) {
    Session::destruir();
    http_response_code(403);
    echo json_encode([
        'status'  => 'error',
        'mensaje' => 'Acceso denegado. Tu cuenta no tiene permisos administrativos activos.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($metodo === 'GET') {
    $accion = $_GET['accion'] ?? 'resumen';
    if ($accion !== 'resumen') {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'mensaje' => 'Acción GET no soportada.'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $res = $controller->obtenerResumen();
    http_response_code($res['codigo'] ?? 200);
    unset($res['codigo']);
    echo json_encode($res, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($metodo === 'POST') {
    $csrfHeader = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!Session::validarCsrf($csrfHeader)) {
        http_response_code(403);
        echo json_encode([
            'status'  => 'error',
            'mensaje' => 'Token de seguridad CSRF inválido o expirado. Recarga la página.',
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $inputRaw = file_get_contents('php://input');
    $inputJson = [];
    if ($inputRaw !== '' && $inputRaw !== false) {
        $inputJson = json_decode($inputRaw, true);
        if (json_last_error() !== JSON_ERROR_NONE || !is_array($inputJson)) {
            http_response_code(400);
            echo json_encode([
                'status'  => 'error',
                'mensaje' => 'Cuerpo JSON malformado.',
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }
    }

    $data   = $inputJson;
    $accion = (string)($data['accion'] ?? '');

    if ($accion === 'reactivar_oferta') {
        $res = $controller->reactivarOferta($usuarioId, (int)($data['oferta_id'] ?? $data['id'] ?? 0));
    } elseif ($accion === 'retirar_oferta') {
        $res = $controller->retirarOferta($usuarioId, (int)($data['oferta_id'] ?? $data['id'] ?? 0));
    } elseif ($accion === 'cambiar_estado_usuario') {
        $res = $controller->cambiarEstadoUsuario(
            $usuarioId,
            (int)($data['usuario_id'] ?? 0),
            (string)($data['estado'] ?? '')
        );
    } else {
        $res = [
            'status'  => 'error',
            'codigo'  => 400,
            'mensaje' => 'Acción administrativa no reconocida.',
        ];
    }

    http_response_code($res['codigo'] ?? 200);
    unset($res['codigo']);
    echo json_encode($res, JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(405);
echo json_encode([
    'status'  => 'error',
    'mensaje' => 'Método HTTP no permitido.',
], JSON_UNESCAPED_UNICODE);
