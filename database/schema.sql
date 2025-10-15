-- =====================================================
-- MOTOR DE REGLAS/ACCIONES DINÁMICO - SCHEMA DATABASE
-- Sistema: Bantrab Rules Engine
-- Base de Datos: MySQL 8.0+
-- Fecha: 2025-10-13
-- =====================================================

-- =====================================================
-- 1. CATÁLOGOS BASE
-- =====================================================

-- Tabla: systems
-- Descripción: Catálogo de sistemas del banco (Tarjetas, Préstamos, etc.)
CREATE TABLE systems (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE COMMENT 'Código único del sistema',
    name VARCHAR(100) NOT NULL COMMENT 'Nombre del sistema',
    description TEXT COMMENT 'Descripción del sistema',
    is_active BOOLEAN DEFAULT TRUE COMMENT 'Estado activo/inactivo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_code (code),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Catálogo de sistemas del banco';

-- Tabla: actions
-- Descripción: Catálogo de acciones por sistema
CREATE TABLE actions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    system_id INT UNSIGNED NOT NULL COMMENT 'Referencia al sistema',
    code VARCHAR(50) NOT NULL COMMENT 'Código único de la acción',
    name VARCHAR(100) NOT NULL COMMENT 'Nombre de la acción',
    description TEXT COMMENT 'Descripción de la acción',
    is_active BOOLEAN DEFAULT TRUE COMMENT 'Estado activo/inactivo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (system_id) REFERENCES systems(id) ON DELETE RESTRICT,
    UNIQUE KEY uk_system_code (system_id, code),
    INDEX idx_system_id (system_id),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Catálogo de acciones por sistema';

-- Tabla: messages
-- Descripción: Catálogo de mensajes del sistema
CREATE TABLE messages (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE COMMENT 'Código único del mensaje',
    title VARCHAR(200) NOT NULL COMMENT 'Título del mensaje',
    content TEXT NOT NULL COMMENT 'Contenido del mensaje',
    message_type ENUM('INFO', 'WARNING', 'ERROR', 'SUCCESS') DEFAULT 'INFO' COMMENT 'Tipo de mensaje',
    severity TINYINT UNSIGNED DEFAULT 1 COMMENT 'Nivel de severidad (1-5)',
    is_active BOOLEAN DEFAULT TRUE COMMENT 'Estado activo/inactivo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_code (code),
    INDEX idx_message_type (message_type),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Catálogo de mensajes del sistema';

-- =====================================================
-- 2. NÚCLEO DEL MOTOR DE REGLAS
-- =====================================================

-- Tabla: rules
-- Descripción: Definición principal de reglas
CREATE TABLE rules (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE COMMENT 'Código único de la regla',
    name VARCHAR(200) NOT NULL COMMENT 'Nombre descriptivo de la regla',
    description TEXT COMMENT 'Descripción detallada de la regla',
    system_id INT UNSIGNED NOT NULL COMMENT 'Sistema al que aplica',
    action_id INT UNSIGNED NOT NULL COMMENT 'Acción a la que aplica',
    priority INT DEFAULT 0 COMMENT 'Prioridad de ejecución (mayor = más prioritario)',
    is_active BOOLEAN DEFAULT TRUE COMMENT 'Estado activo/inactivo',
    valid_from TIMESTAMP NULL COMMENT 'Fecha desde la cual la regla es válida',
    valid_until TIMESTAMP NULL COMMENT 'Fecha hasta la cual la regla es válida',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT UNSIGNED COMMENT 'Usuario que creó la regla',
    updated_by INT UNSIGNED COMMENT 'Usuario que actualizó la regla',
    
    FOREIGN KEY (system_id) REFERENCES systems(id) ON DELETE RESTRICT,
    FOREIGN KEY (action_id) REFERENCES actions(id) ON DELETE RESTRICT,
    INDEX idx_system_action (system_id, action_id),
    INDEX idx_is_active (is_active),
    INDEX idx_priority (priority DESC),
    INDEX idx_valid_dates (valid_from, valid_until)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Definición principal de reglas de negocio';

-- =====================================================
-- 3. PRECONDICIONES (Basadas en Usuario/Rol)
-- =====================================================

-- Tabla: rule_preconditions
-- Descripción: Precondiciones basadas en el usuario solicitante
CREATE TABLE rule_preconditions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    rule_id INT UNSIGNED NOT NULL COMMENT 'Regla a la que pertenece',
    condition_type ENUM('ROLE', 'USER_ATTRIBUTE', 'PERMISSION') DEFAULT 'ROLE' COMMENT 'Tipo de precondición',
    field_name VARCHAR(50) NOT NULL COMMENT 'Nombre del campo a evaluar (ej: role_id)',
    operator ENUM('EQUALS', 'NOT_EQUALS', 'IN', 'NOT_IN', 'GREATER_THAN', 'LESS_THAN', 'CONTAINS') NOT NULL COMMENT 'Operador de comparación',
    field_value TEXT NOT NULL COMMENT 'Valor(es) a comparar (JSON para arrays)',
    logical_operator ENUM('AND', 'OR') DEFAULT 'AND' COMMENT 'Operador lógico con la siguiente condición',
    order_index INT DEFAULT 0 COMMENT 'Orden de evaluación',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (rule_id) REFERENCES rules(id) ON DELETE CASCADE,
    INDEX idx_rule_id (rule_id),
    INDEX idx_order (rule_id, order_index)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Precondiciones basadas en usuario/rol del solicitante';

-- =====================================================
-- 4. CONDICIONES COMPUESTAS (Sobre Datos del Cliente)
-- =====================================================

-- Tabla: rule_conditions
-- Descripción: Condiciones lógicas anidadas sobre datos del cliente
CREATE TABLE rule_conditions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    rule_id INT UNSIGNED NOT NULL COMMENT 'Regla a la que pertenece',
    parent_condition_id INT UNSIGNED NULL COMMENT 'Condición padre para anidamiento',
    condition_group VARCHAR(50) COMMENT 'Grupo de condiciones relacionadas',
    field_name VARCHAR(100) NOT NULL COMMENT 'Campo del cliente a evaluar',
    field_type ENUM('STRING', 'NUMBER', 'BOOLEAN', 'DATE', 'ARRAY', 'OBJECT') DEFAULT 'STRING' COMMENT 'Tipo de dato del campo',
    operator ENUM(
        'EQUALS', 'NOT_EQUALS', 
        'GREATER_THAN', 'GREATER_THAN_OR_EQUALS', 
        'LESS_THAN', 'LESS_THAN_OR_EQUALS',
        'IN', 'NOT_IN', 
        'CONTAINS', 'NOT_CONTAINS',
        'STARTS_WITH', 'ENDS_WITH',
        'IS_NULL', 'IS_NOT_NULL',
        'BETWEEN'
    ) NOT NULL COMMENT 'Operador de comparación',
    field_value TEXT COMMENT 'Valor a comparar (JSON para valores complejos)',
    field_value_end TEXT COMMENT 'Valor final para operador BETWEEN',
    logical_operator ENUM('AND', 'OR') DEFAULT 'AND' COMMENT 'Operador lógico con la siguiente condición al mismo nivel',
    nesting_level TINYINT DEFAULT 0 COMMENT 'Nivel de anidamiento (0 = raíz)',
    order_index INT DEFAULT 0 COMMENT 'Orden de evaluación dentro del mismo nivel',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (rule_id) REFERENCES rules(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_condition_id) REFERENCES rule_conditions(id) ON DELETE CASCADE,
    INDEX idx_rule_id (rule_id),
    INDEX idx_parent_id (parent_condition_id),
    INDEX idx_nesting (rule_id, nesting_level, order_index),
    INDEX idx_group (condition_group)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Condiciones lógicas anidadas sobre datos del cliente';

-- =====================================================
-- 5. ACCIONES/RESULTADOS
-- =====================================================

-- Tabla: rule_actions
-- Descripción: Acciones a ejecutar cuando se cumple la regla
CREATE TABLE rule_actions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    rule_id INT UNSIGNED NOT NULL COMMENT 'Regla a la que pertenece',
    action_type ENUM('SHOW_MESSAGE', 'BLOCK_ACTION', 'LOG_EVENT', 'SEND_NOTIFICATION', 'CUSTOM') DEFAULT 'SHOW_MESSAGE' COMMENT 'Tipo de acción',
    message_id INT UNSIGNED NULL COMMENT 'Mensaje a mostrar',
    action_data JSON COMMENT 'Datos adicionales de la acción',
    order_index INT DEFAULT 0 COMMENT 'Orden de ejecución',
    is_blocking BOOLEAN DEFAULT FALSE COMMENT 'Si debe bloquear el flujo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (rule_id) REFERENCES rules(id) ON DELETE CASCADE,
    FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE SET NULL,
    INDEX idx_rule_id (rule_id),
    INDEX idx_order (rule_id, order_index)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Acciones a ejecutar cuando se cumple una regla';

-- =====================================================
-- 6. AUDITORÍA Y LOGS
-- =====================================================

-- Tabla: rule_execution_logs
-- Descripción: Log de ejecuciones del motor de reglas
CREATE TABLE rule_execution_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    rule_id INT UNSIGNED NOT NULL COMMENT 'Regla evaluada',
    system_id INT UNSIGNED NOT NULL COMMENT 'Sistema',
    action_id INT UNSIGNED NOT NULL COMMENT 'Acción',
    user_context JSON COMMENT 'Contexto del usuario solicitante',
    client_context JSON COMMENT 'Contexto del cliente',
    evaluation_result BOOLEAN COMMENT 'Resultado de la evaluación',
    actions_executed JSON COMMENT 'Acciones ejecutadas',
    execution_time_ms INT COMMENT 'Tiempo de ejecución en milisegundos',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (rule_id) REFERENCES rules(id) ON DELETE CASCADE,
    FOREIGN KEY (system_id) REFERENCES systems(id) ON DELETE CASCADE,
    FOREIGN KEY (action_id) REFERENCES actions(id) ON DELETE CASCADE,
    INDEX idx_rule_id (rule_id),
    INDEX idx_system_action (system_id, action_id),
    INDEX idx_created_at (created_at),
    INDEX idx_evaluation_result (evaluation_result)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Log de ejecuciones del motor de reglas';

-- =====================================================
-- 7. DATOS DE EJEMPLO
-- =====================================================

-- Insertar sistemas de ejemplo
INSERT INTO systems (code, name, description) VALUES
('CREDIT_CARDS', 'Tarjetas de Crédito', 'Sistema de gestión de tarjetas de crédito'),
('LOANS', 'Préstamos', 'Sistema de gestión de préstamos'),
('ACCOUNTS', 'Cuentas', 'Sistema de gestión de cuentas bancarias');

-- Insertar acciones de ejemplo
INSERT INTO actions (system_id, code, name, description) VALUES
(1, 'CLIENT_DATA_QUERY', 'Consulta de Datos del Cliente', 'Consulta de información detallada del cliente'),
(1, 'CREDIT_LIMIT_INCREASE', 'Aumento de Límite de Crédito', 'Solicitud de aumento de límite'),
(2, 'LOAN_APPLICATION', 'Solicitud de Préstamo', 'Nueva solicitud de préstamo'),
(2, 'LOAN_STATUS_QUERY', 'Consulta Estado de Préstamo', 'Consulta del estado de préstamos');

-- Insertar mensajes de ejemplo
INSERT INTO messages (code, title, content, message_type, severity) VALUES
('MSG_001', 'Cliente con Morosidad', 'El cliente presenta morosidad activa. Se requiere aprobación especial.', 'WARNING', 3),
('MSG_002', 'Cliente Inactivo', 'El cliente se encuentra inactivo en el sistema.', 'WARNING', 2),
('MSG_003', 'Acceso Denegado', 'No tiene permisos suficientes para realizar esta acción.', 'ERROR', 4),
('MSG_004', 'Operación Exitosa', 'La operación se completó exitosamente.', 'SUCCESS', 1);

-- =====================================================
-- 8. VISTAS ÚTILES
-- =====================================================

-- Vista: reglas activas con información completa
CREATE VIEW v_active_rules AS
SELECT 
    r.id,
    r.code,
    r.name,
    r.description,
    s.code AS system_code,
    s.name AS system_name,
    a.code AS action_code,
    a.name AS action_name,
    r.priority,
    r.valid_from,
    r.valid_until,
    COUNT(DISTINCT rp.id) AS precondition_count,
    COUNT(DISTINCT rc.id) AS condition_count,
    COUNT(DISTINCT ra.id) AS action_count
FROM rules r
INNER JOIN systems s ON r.system_id = s.id
INNER JOIN actions a ON r.action_id = a.id
LEFT JOIN rule_preconditions rp ON r.id = rp.rule_id
LEFT JOIN rule_conditions rc ON r.id = rc.rule_id
LEFT JOIN rule_actions ra ON r.id = ra.rule_id
WHERE r.is_active = TRUE
    AND s.is_active = TRUE
    AND a.is_active = TRUE
    AND (r.valid_from IS NULL OR r.valid_from <= NOW())
    AND (r.valid_until IS NULL OR r.valid_until >= NOW())
GROUP BY r.id, r.code, r.name, r.description, s.code, s.name, a.code, a.name, r.priority, r.valid_from, r.valid_until;

-- =====================================================
-- 9. PROCEDIMIENTOS ALMACENADOS (OPCIONAL)
-- =====================================================

DELIMITER //

-- Procedimiento: Obtener reglas aplicables
CREATE PROCEDURE sp_get_applicable_rules(
    IN p_system_code VARCHAR(50),
    IN p_action_code VARCHAR(50)
)
BEGIN
    SELECT 
        r.*,
        s.code AS system_code,
        a.code AS action_code
    FROM rules r
    INNER JOIN systems s ON r.system_id = s.id
    INNER JOIN actions a ON r.action_id = a.id
    WHERE s.code = p_system_code
        AND a.code = p_action_code
        AND r.is_active = TRUE
        AND s.is_active = TRUE
        AND a.is_active = TRUE
        AND (r.valid_from IS NULL OR r.valid_from <= NOW())
        AND (r.valid_until IS NULL OR r.valid_until >= NOW())
    ORDER BY r.priority DESC;
END //

DELIMITER ;

-- =====================================================
-- FIN DEL SCHEMA
-- =====================================================
