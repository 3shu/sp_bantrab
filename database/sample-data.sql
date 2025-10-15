-- =====================================================
-- DATOS DE EJEMPLO ADICIONALES
-- Motor de Reglas Bantrab
-- =====================================================

USE bantrab_rules_engine;

-- Insertar más mensajes
INSERT INTO messages (code, title, content, message_type, severity) VALUES
('MSG_005', 'Límite de Crédito Bajo', 'El cliente tiene menos del 10% de su límite disponible.', 'WARNING', 2),
('MSG_006', 'Cliente Premium', 'Cliente elegible para beneficios premium.', 'INFO', 1),
('MSG_007', 'Documentación Pendiente', 'El cliente tiene documentación pendiente de actualizar.', 'WARNING', 2),
('MSG_008', 'Aprobación Automática', 'La solicitud cumple con todos los requisitos para aprobación automática.', 'SUCCESS', 1);

-- Insertar regla completa de ejemplo
INSERT INTO rules (code, name, description, system_id, action_id, priority, is_active)
VALUES ('RULE_EXAMPLE_001', 'Ejemplo: Cliente con Morosidad y Rol Específico', 
        'Regla de ejemplo que valida morosidad para roles específicos', 1, 1, 100, TRUE);

-- Obtener el ID de la regla recién creada
SET @rule_id = LAST_INSERT_ID();

-- Insertar precondición: El usuario debe tener rol 6 o 19
INSERT INTO rule_preconditions (rule_id, condition_type, field_name, operator, field_value, logical_operator, order_index)
VALUES (@rule_id, 'ROLE', 'roleId', 'IN', '['Agencia','Agencia_Administrativo']', 'AND', 0);

-- Insertar condiciones: Estado = 0 Y Morosidad = 7
INSERT INTO rule_conditions (rule_id, field_name, field_type, operator, field_value, logical_operator, nesting_level, order_index)
VALUES 
(@rule_id, 'status', 'NUMBER', 'EQUALS', '0', 'OR', 0, 0),
(@rule_id, 'morosidad', 'NUMBER', 'EQUALS', '7', 'AND', 0, 1);

-- Insertar acción: Mostrar mensaje de morosidad
INSERT INTO rule_actions (rule_id, action_type, message_id, order_index, is_blocking)
VALUES (@rule_id, 'SHOW_MESSAGE', 1, 0, TRUE);

-- =====================================================
-- Regla 2: Cliente Inactivo (Bloqueante)
-- =====================================================

INSERT INTO rules (code, name, description, system_id, action_id, priority, is_active)
VALUES ('RULE_BLOCK_INACTIVE', 'Bloquear Cliente Inactivo', 
        'Bloquea operaciones si el cliente está inactivo', 1, 1, 200, TRUE);

SET @rule_id2 = LAST_INSERT_ID();

-- Sin precondiciones (aplica a todos los roles)

-- Condición: Estado = 2 (Inactivo)
INSERT INTO rule_conditions (rule_id, field_name, field_type, operator, field_value, nesting_level, order_index)
VALUES (@rule_id2, 'status', 'NUMBER', 'EQUALS', '2', 0, 0);

-- Acción bloqueante
INSERT INTO rule_actions (rule_id, action_type, message_id, order_index, is_blocking)
VALUES (@rule_id2, 'BLOCK_ACTION', 2, 0, TRUE);

-- =====================================================
-- Regla 3: Cliente Premium (Condiciones Complejas)
-- =====================================================

INSERT INTO rules (code, name, description, system_id, action_id, priority, is_active)
VALUES ('RULE_PREMIUM_CLIENT', 'Identificar Cliente Premium', 
        'Valida si el cliente califica como Premium', 1, 1, 80, TRUE);

SET @rule_id3 = LAST_INSERT_ID();

-- Condiciones: creditScore >= 700 AND (onTimePayments >= 12 OR accountAge > 24)
INSERT INTO rule_conditions (rule_id, field_name, field_type, operator, field_value, logical_operator, nesting_level, order_index)
VALUES 
(@rule_id3, 'data.creditScore', 'NUMBER', 'GREATER_THAN_OR_EQUALS', '700', 'AND', 0, 0),
(@rule_id3, 'data.onTimePayments', 'NUMBER', 'GREATER_THAN_OR_EQUALS', '12', 'OR', 0, 1),
(@rule_id3, 'data.accountAge', 'NUMBER', 'GREATER_THAN', '24', 'AND', 0, 2);

-- Acción: Mensaje de cliente premium
INSERT INTO rule_actions (rule_id, action_type, message_id, order_index, is_blocking)
VALUES (@rule_id3, 'SHOW_MESSAGE', 6, 0, FALSE);

-- =====================================================
-- Verificación de datos insertados
-- =====================================================

SELECT 'Reglas creadas:' as '';
SELECT id, code, name, priority, is_active FROM rules;

SELECT 'Precondiciones:' as '';
SELECT rp.id, r.code as rule_code, rp.field_name, rp.operator, rp.field_value 
FROM rule_preconditions rp
JOIN rules r ON rp.rule_id = r.id;

SELECT 'Condiciones:' as '';
SELECT rc.id, r.code as rule_code, rc.field_name, rc.operator, rc.field_value 
FROM rule_conditions rc
JOIN rules r ON rc.rule_id = r.id;

SELECT 'Acciones:' as '';
SELECT ra.id, r.code as rule_code, ra.action_type, m.title as message_title, ra.is_blocking
FROM rule_actions ra
JOIN rules r ON ra.rule_id = r.id
LEFT JOIN messages m ON ra.message_id = m.id;
