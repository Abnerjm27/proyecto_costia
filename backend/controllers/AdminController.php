<?php
/**
 * AdminController.php
 * Controlador de moderación de plataforma y gestión de cuentas para el rol Administrador.
 *
 * Invariante de privacidad:
 * - Nunca consulta insumos, productos, receta_items ni costo_unitario de las ofertas.
 * - Solo gestiona moderación de vitrina (ofertas_cierre), estado de cuentas y métricas agregadas.
 */

require_once __DIR__ . '/../config/Database.php';

class AdminController {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getConnection();
        $this->asegurarEsquemaAdmin();
    }

    private function asegurarEsquemaAdmin(): void {
        try {
            $stmtRol = $this->db->query("SHOW COLUMNS FROM usuarios LIKE 'rol'");
            if ($stmtRol && !$stmtRol->fetch()) {
                $this->db->exec("ALTER TABLE usuarios ADD COLUMN rol ENUM('negocio', 'admin') NOT NULL DEFAULT 'negocio' AFTER password");
            }
            $stmtEstado = $this->db->query("SHOW COLUMNS FROM usuarios LIKE 'estado'");
            if ($stmtEstado && !$stmtEstado->fetch()) {
                $this->db->exec("ALTER TABLE usuarios ADD COLUMN estado ENUM('activo', 'suspendido') NOT NULL DEFAULT 'activo' AFTER rol");
            }
            $this->db->exec("
                CREATE TABLE IF NOT EXISTS admin_auditoria (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    admin_id INT NOT NULL,
                    accion VARCHAR(60) NOT NULL,
                    entidad VARCHAR(40) NOT NULL,
                    entidad_id INT NOT NULL,
                    detalle VARCHAR(255) NULL DEFAULT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    INDEX idx_auditoria_admin (admin_id),
                    INDEX idx_auditoria_fecha (created_at),
                    CONSTRAINT fk_auditoria_admin
                        FOREIGN KEY (admin_id) REFERENCES usuarios(id)
                        ON DELETE CASCADE
                        ON UPDATE CASCADE
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            ");
        } catch (Throwable $e) {
            error_log('Error asegurarEsquemaAdmin AdminController: ' . $e->getMessage());
        }
    }

    private function sanitizarImagenUrl(?string $url): ?string {
        if ($url === null) return null;
        $limpia = trim($url);
        if ($limpia === '') return null;
        if (str_starts_with($limpia, '../assets/') || str_starts_with($limpia, 'assets/')) {
            return mb_substr($limpia, 0, 255, 'UTF-8');
        }
        return null;
    }

    public function verificarAdminActivo(int $adminId): bool {
        if ($adminId <= 0) return false;
        try {
            $stmt = $this->db->prepare("SELECT rol, estado FROM usuarios WHERE id = ? LIMIT 1");
            $stmt->execute([$adminId]);
            $fila = $stmt->fetch();
            return $fila
                && ($fila['rol'] ?? 'negocio') === 'admin'
                && ($fila['estado'] ?? 'activo') === 'activo';
        } catch (PDOException $e) {
            error_log('Error verificarAdminActivo AdminController: ' . $e->getMessage());
            throw $e;
        }
    }

    private function registrarAuditoria(int $adminId, string $accion, string $entidad, int $entidadId, string $detalle = ''): void {
        $stmt = $this->db->prepare("
            INSERT INTO admin_auditoria (admin_id, accion, entidad, entidad_id, detalle)
            VALUES (?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            $adminId,
            mb_substr($accion, 0, 60, 'UTF-8'),
            mb_substr($entidad, 0, 40, 'UTF-8'),
            $entidadId,
            mb_substr($detalle, 0, 255, 'UTF-8'),
        ]);
    }

    public function obtenerResumen(): array {
        try {
            // 1. Métricas agregadas de negocios (excluye cuentas admin)
            $stmtNeg = $this->db->query("
                SELECT
                    COUNT(*) AS total_negocios,
                    SUM(CASE WHEN estado = 'activo' THEN 1 ELSE 0 END) AS negocios_activos,
                    SUM(CASE WHEN estado = 'suspendido' THEN 1 ELSE 0 END) AS negocios_suspendidos
                FROM usuarios
                WHERE rol <> 'admin'
            ");
            $rowNeg = $stmtNeg ? ($stmtNeg->fetch() ?: []) : [];

            // 2. Métricas agregadas de ofertas de vitrina
            $stmtOf = $this->db->query("
                SELECT
                    SUM(CASE WHEN estado = 'activa' AND unidades_disponibles > 0 AND expira_en > NOW() THEN 1 ELSE 0 END) AS ofertas_activas,
                    SUM(CASE WHEN estado = 'reportada' THEN 1 ELSE 0 END) AS ofertas_reportadas,
                    SUM(CASE WHEN estado = 'retirada' THEN 1 ELSE 0 END) AS ofertas_retiradas,
                    COUNT(*) AS ofertas_totales
                FROM ofertas_cierre
            ");
            $rowOf = $stmtOf ? ($stmtOf->fetch() ?: []) : [];

            // 3. Categorías más publicadas
            $stmtCat = $this->db->query("
                SELECT categoria, COUNT(*) AS total
                FROM ofertas_cierre
                GROUP BY categoria
                ORDER BY total DESC
            ");
            $categorias = $stmtCat ? array_map(fn($r) => [
                'categoria' => $r['categoria'],
                'total'     => (int)$r['total'],
            ], $stmtCat->fetchAll()) : [];

            // 4. Listado de ofertas para moderación (reportadas primero, sin costo_unitario)
            $stmtListaOf = $this->db->query("
                SELECT
                    id,
                    usuario_id,
                    negocio_nombre,
                    producto_nombre,
                    categoria,
                    precio_regular,
                    precio_oferta,
                    unidades_disponibles,
                    horario_recogida,
                    pais,
                    departamento,
                    municipio,
                    direccion_recogida,
                    contacto_publico,
                    alergenos,
                    nota_frescura,
                    imagen_url,
                    expira_en,
                    estado,
                    motivo_reporte,
                    created_at
                FROM ofertas_cierre
                ORDER BY (estado = 'reportada') DESC, created_at DESC, id DESC
                LIMIT 100
            ");
            $ofertas = $stmtListaOf ? array_map(fn($r) => [
                'id'                   => (int)$r['id'],
                'usuario_id'           => (int)$r['usuario_id'],
                'negocio_nombre'       => $r['negocio_nombre'],
                'producto_nombre'      => $r['producto_nombre'],
                'categoria'            => $r['categoria'],
                'precio_regular'       => (float)$r['precio_regular'],
                'precio_oferta'        => (float)$r['precio_oferta'],
                'unidades_disponibles' => (int)$r['unidades_disponibles'],
                'horario_recogida'     => $r['horario_recogida'],
                'pais'                 => $r['pais'],
                'departamento'         => $r['departamento'],
                'municipio'            => $r['municipio'],
                'direccion_recogida'   => $r['direccion_recogida'],
                'contacto_publico'     => $r['contacto_publico'],
                'alergenos'            => $r['alergenos'] ?? '',
                'nota_frescura'        => $r['nota_frescura'] ?? '',
                'imagen_url'           => $this->sanitizarImagenUrl($r['imagen_url'] ?? null),
                'expira_en'            => $r['expira_en'],
                'estado'               => $r['estado'],
                'motivo_reporte'       => $r['motivo_reporte'] ?? null,
                'created_at'           => $r['created_at'],
            ], $stmtListaOf->fetchAll()) : [];

            // 5. Listado de cuentas de negocio con métricas de vitrina y reportes
            $stmtUsers = $this->db->query("
                SELECT
                    u.id,
                    u.negocio,
                    u.email,
                    u.estado,
                    u.created_at,
                    COUNT(o.id) AS ofertas_publicadas,
                    SUM(CASE WHEN o.estado = 'reportada' THEN 1 ELSE 0 END) AS ofertas_reportadas
                FROM usuarios u
                LEFT JOIN ofertas_cierre o ON o.usuario_id = u.id
                WHERE u.rol <> 'admin'
                GROUP BY u.id, u.negocio, u.email, u.estado, u.created_at
                ORDER BY ofertas_reportadas DESC, u.created_at DESC
            ");
            $usuarios = $stmtUsers ? array_map(fn($r) => [
                'id'                 => (int)$r['id'],
                'negocio'            => $r['negocio'],
                'email'              => $r['email'],
                'estado'             => $r['estado'],
                'created_at'         => $r['created_at'],
                'ofertas_publicadas' => (int)$r['ofertas_publicadas'],
                'ofertas_reportadas' => (int)$r['ofertas_reportadas'],
            ], $stmtUsers->fetchAll()) : [];

            // 6. Últimos 25 eventos de auditoría
            $stmtAud = $this->db->query("
                SELECT
                    a.id,
                    a.admin_id,
                    COALESCE(u.negocio, 'Administrador') AS admin_nombre,
                    a.accion,
                    a.entidad,
                    a.entidad_id,
                    a.detalle,
                    a.created_at
                FROM admin_auditoria a
                LEFT JOIN usuarios u ON u.id = a.admin_id
                ORDER BY a.created_at DESC, a.id DESC
                LIMIT 25
            ");
            $auditoria = $stmtAud ? array_map(fn($r) => [
                'id'           => (int)$r['id'],
                'admin_id'     => (int)$r['admin_id'],
                'admin_nombre' => $r['admin_nombre'],
                'accion'       => $r['accion'],
                'entidad'      => $r['entidad'],
                'entidad_id'   => (int)$r['entidad_id'],
                'detalle'      => $r['detalle'] ?? '',
                'created_at'   => $r['created_at'],
            ], $stmtAud->fetchAll()) : [];

            return [
                'status'   => 'success',
                'codigo'   => 200,
                'metricas' => [
                    'total_negocios'       => (int)($rowNeg['total_negocios'] ?? 0),
                    'negocios_activos'     => (int)($rowNeg['negocios_activos'] ?? 0),
                    'negocios_suspendidos' => (int)($rowNeg['negocios_suspendidos'] ?? 0),
                    'ofertas_activas'      => (int)($rowOf['ofertas_activas'] ?? 0),
                    'ofertas_reportadas'   => (int)($rowOf['ofertas_reportadas'] ?? 0),
                    'ofertas_retiradas'    => (int)($rowOf['ofertas_retiradas'] ?? 0),
                    'ofertas_totales'      => (int)($rowOf['ofertas_totales'] ?? 0),
                    'categorias'           => $categorias,
                ],
                'ofertas'   => $ofertas,
                'usuarios'  => $usuarios,
                'auditoria' => $auditoria,
            ];
        } catch (PDOException $e) {
            error_log('Error obtenerResumen AdminController: ' . $e->getMessage());
            return [
                'status'  => 'error',
                'codigo'  => 500,
                'mensaje' => 'No se pudo cargar el panel de moderación.',
            ];
        }
    }

    public function reactivarOferta(int $adminId, int $ofertaId): array {
        if ($ofertaId <= 0) {
            return ['status' => 'error', 'codigo' => 400, 'mensaje' => 'ID de oferta inválido.'];
        }

        try {
            $stmtSel = $this->db->prepare("SELECT id, producto_nombre, negocio_nombre FROM ofertas_cierre WHERE id = ?");
            $stmtSel->execute([$ofertaId]);
            $oferta = $stmtSel->fetch();

            if (!$oferta) {
                return ['status' => 'error', 'codigo' => 404, 'mensaje' => 'La oferta indicada no existe.'];
            }

            $this->db->beginTransaction();

            $stmtUpd = $this->db->prepare("
                UPDATE ofertas_cierre
                SET estado = 'activa', motivo_reporte = NULL
                WHERE id = ?
            ");
            $stmtUpd->execute([$ofertaId]);

            $this->registrarAuditoria(
                $adminId,
                'reactivar_oferta',
                'oferta',
                $ofertaId,
                sprintf('Reactivada: %s (%s)', $oferta['producto_nombre'], $oferta['negocio_nombre'])
            );

            $this->db->commit();

            return [
                'status'  => 'success',
                'codigo'  => 200,
                'mensaje' => 'Oferta reactivada y visible nuevamente en la vitrina.',
            ];
        } catch (PDOException $e) {
            if ($this->db->inTransaction()) {
                try { $this->db->rollBack(); } catch (Throwable $_) {}
            }
            error_log('Error reactivarOferta AdminController: ' . $e->getMessage());
            return ['status' => 'error', 'codigo' => 500, 'mensaje' => 'No se pudo reactivar la oferta.'];
        }
    }

    public function retirarOferta(int $adminId, int $ofertaId): array {
        if ($ofertaId <= 0) {
            return ['status' => 'error', 'codigo' => 400, 'mensaje' => 'ID de oferta inválido.'];
        }

        try {
            $stmtSel = $this->db->prepare("SELECT id, producto_nombre, negocio_nombre FROM ofertas_cierre WHERE id = ?");
            $stmtSel->execute([$ofertaId]);
            $oferta = $stmtSel->fetch();

            if (!$oferta) {
                return ['status' => 'error', 'codigo' => 404, 'mensaje' => 'La oferta indicada no existe.'];
            }

            $this->db->beginTransaction();

            $stmtUpd = $this->db->prepare("UPDATE ofertas_cierre SET estado = 'retirada' WHERE id = ?");
            $stmtUpd->execute([$ofertaId]);

            $this->registrarAuditoria(
                $adminId,
                'retirar_oferta',
                'oferta',
                $ofertaId,
                sprintf('Retirada por moderación: %s (%s)', $oferta['producto_nombre'], $oferta['negocio_nombre'])
            );

            $this->db->commit();

            return [
                'status'  => 'success',
                'codigo'  => 200,
                'mensaje' => 'Oferta retirada definitivamente de la vitrina.',
            ];
        } catch (PDOException $e) {
            if ($this->db->inTransaction()) {
                try { $this->db->rollBack(); } catch (Throwable $_) {}
            }
            error_log('Error retirarOferta AdminController: ' . $e->getMessage());
            return ['status' => 'error', 'codigo' => 500, 'mensaje' => 'No se pudo retirar la oferta.'];
        }
    }

    public function cambiarEstadoUsuario(int $adminId, int $targetUserId, string $nuevoEstado): array {
        $nuevoEstado = trim(strtolower($nuevoEstado));
        if ($targetUserId <= 0 || !in_array($nuevoEstado, ['activo', 'suspendido'], true)) {
            return ['status' => 'error', 'codigo' => 400, 'mensaje' => 'Parámetros inválidos para cambiar estado de cuenta.'];
        }

        if ($targetUserId === $adminId) {
            return ['status' => 'error', 'codigo' => 403, 'mensaje' => 'No puedes suspender ni modificar tu propia cuenta administradora.'];
        }

        try {
            $stmtSel = $this->db->prepare("SELECT id, negocio, email, rol, estado FROM usuarios WHERE id = ?");
            $stmtSel->execute([$targetUserId]);
            $target = $stmtSel->fetch();

            if (!$target) {
                return ['status' => 'error', 'codigo' => 404, 'mensaje' => 'La cuenta de negocio no existe.'];
            }

            if (($target['rol'] ?? 'negocio') === 'admin') {
                return ['status' => 'error', 'codigo' => 403, 'mensaje' => 'No se puede suspender otra cuenta administradora.'];
            }

            $this->db->beginTransaction();

            $stmtUpd = $this->db->prepare("UPDATE usuarios SET estado = ? WHERE id = ?");
            $stmtUpd->execute([$nuevoEstado, $targetUserId]);

            if ($nuevoEstado === 'suspendido') {
                $stmtRet = $this->db->prepare("
                    UPDATE ofertas_cierre
                    SET estado = 'retirada'
                    WHERE usuario_id = ? AND estado = 'activa'
                ");
                $stmtRet->execute([$targetUserId]);
            }

            $accionLog = $nuevoEstado === 'suspendido' ? 'suspender_usuario' : 'activar_usuario';
            $detalleLog = sprintf(
                '%s cuenta: %s (%s)',
                $nuevoEstado === 'suspendido' ? 'Suspendida' : 'Reactivada',
                $target['negocio'],
                $target['email']
            );
            $this->registrarAuditoria($adminId, $accionLog, 'usuario', $targetUserId, $detalleLog);

            $this->db->commit();

            return [
                'status'  => 'success',
                'codigo'  => 200,
                'mensaje' => $nuevoEstado === 'suspendido'
                    ? 'Cuenta suspendida y sus ofertas activas retiradas de la vitrina.'
                    : 'Cuenta reactivada correctamente.',
            ];
        } catch (PDOException $e) {
            if ($this->db->inTransaction()) {
                try { $this->db->rollBack(); } catch (Throwable $_) {}
            }
            error_log('Error cambiarEstadoUsuario AdminController: ' . $e->getMessage());
            return ['status' => 'error', 'codigo' => 500, 'mensaje' => 'No se pudo actualizar el estado de la cuenta.'];
        }
    }
}
