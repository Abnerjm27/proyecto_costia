<?php
/**
 * session.php — Endpoint para verificar el estado de la sesión activa
 */

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/Session.php';
require_once __DIR__ . '/../config/Database.php';

Session::iniciar();

if (!empty($_SESSION['usuario_id'])) {
    $usuarioId = (int)$_SESSION['usuario_id'];
    try {
        $db = Database::getConnection();
        $stmt = $db->prepare("SELECT negocio, email, rol, estado FROM usuarios WHERE id = ? LIMIT 1");
        $stmt->execute([$usuarioId]);
        $fila = $stmt->fetch();

        if (!$fila || ($fila['estado'] ?? 'activo') !== 'activo') {
            $motivo = $fila ? 'suspendido' : 'no_encontrado';
            Session::destruir();
            echo json_encode([
                'autenticado' => false,
                'usuario'     => null,
                'motivo'      => $motivo,
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $_SESSION['negocio'] = $fila['negocio'];
        $_SESSION['email']   = $fila['email'];
        $_SESSION['rol']     = $fila['rol'] ?? 'negocio';
        $_SESSION['estado']  = $fila['estado'] ?? 'activo';
    } catch (Throwable $e) {
        error_log('Error verificando usuario activo en session.php: ' . $e->getMessage());
        echo json_encode([
            'autenticado' => false,
            'usuario'     => null,
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    echo json_encode([
        'autenticado' => true,
        'csrf_token'  => Session::csrfToken(),
        'usuario' => [
            'id'      => $usuarioId,
            'negocio' => $_SESSION['negocio'] ?? 'Mi Negocio',
            'email'   => $_SESSION['email'] ?? '',
            'rol'     => $_SESSION['rol'] ?? 'negocio',
            'estado'  => $_SESSION['estado'] ?? 'activo',
        ]
    ], JSON_UNESCAPED_UNICODE);
} else {
    echo json_encode([
        'autenticado' => false,
        'csrf_token'  => Session::csrfToken(),
        'usuario'     => null,
    ], JSON_UNESCAPED_UNICODE);
}
