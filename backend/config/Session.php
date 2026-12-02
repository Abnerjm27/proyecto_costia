<?php
/**
 * Session.php — Gestión centralizada y endurecida de sesiones PHP (OWASP / GDPR)
 *
 * Configura cookies de sesión HttpOnly y SameSite=Lax para prevenir ataques
 * de secuestro de sesión (XSS) y falsificación de peticiones en sitios cruzados (CSRF).
 */

class Session {
    /**
     * Inicia la sesión PHP aplicando las directivas de seguridad recomendadas por OWASP
     * y configurando cabeceras globales para mitigar Clickjacking, MIME-Sniffing y fugas de referencia.
     */
    public static function iniciar(): void {
        if (!headers_sent()) {
            header('X-Frame-Options: SAMEORIGIN');
            header('X-Content-Type-Options: nosniff');
            header('Referrer-Policy: strict-origin-when-cross-origin');
            header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
        }

        if (session_status() === PHP_SESSION_NONE) {
            if (!headers_sent()) {
                @ini_set('session.use_strict_mode', '1');
                $esHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
                    || (isset($_SERVER['SERVER_PORT']) && (int)$_SERVER['SERVER_PORT'] === 443)
                    || (strtolower((string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https');

                session_set_cookie_params([
                    'lifetime' => 86400 * 7, // 7 días
                    'path'     => '/',
                    'httponly' => true,      // No accesible mediante JavaScript (mitiga XSS)
                    'samesite' => 'Lax',     // Previene ataques CSRF
                    'secure'   => $esHttps   // Solo por HTTPS cuando esté disponible
                ]);
            }
            session_start();
        }

        if (empty($_SESSION['csrf_token'])) {
            try {
                $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
            } catch (Throwable $e) {
                error_log('Error generando CSRF token: ' . $e->getMessage());
            }
        }
    }

    public static function csrfToken(): string {
        if (session_status() === PHP_SESSION_NONE) {
            self::iniciar();
        }
        return (string)($_SESSION['csrf_token'] ?? '');
    }

    public static function validarCsrf(?string $token): bool {
        $esperado = self::csrfToken();
        if ($esperado === '' || !is_string($token) || $token === '') {
            return false;
        }
        return hash_equals($esperado, $token);
    }

    /**
     * Destruye de forma segura la sesión y sus cookies asociadas.
     */
    public static function destruir(): void {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }
        $_SESSION = [];
        if (ini_get("session.use_cookies")) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params["path"],
                $params["domain"] ?? '',
                $params["secure"] ?? false,
                $params["httponly"] ?? true
            );
        }
        session_destroy();
    }

    public static function usuarioId(): ?int {
        return !empty($_SESSION['usuario_id']) ? (int)$_SESSION['usuario_id'] : null;
    }

    public static function esAdmin(): bool {
        return !empty($_SESSION['usuario_id']) && ($_SESSION['rol'] ?? 'negocio') === 'admin';
    }
}

