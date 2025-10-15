# Ejemplos de Uso - Motor de Reglas

## 📝 Ejemplos de API

### 1. Crear una Regla Completa

#### Ejemplo: Cliente con Morosidad

```bash
POST /api/v1/rules/admin
Content-Type: application/json

{
  "code": "RULE_MOROSIDAD_001",
  "name": "Validar Cliente con Morosidad",
  "description": "Muestra advertencia cuando el cliente tiene morosidad activa",
  "systemId": 1,
  "actionId": 1,
  "priority": 100,
  "isActive": true,
  "preconditions": [
    {
      "conditionType": "ROLE",
      "fieldName": "roleId",
      "operator": "IN",
      "fieldValue": "['Agencia','Agencia_Administrativo']",
      "logicalOperator": "AND",
      "orderIndex": 0
    }
  ],
  "conditions": [
    {
      "fieldName": "status",
      "fieldType": "NUMBER",
      "operator": "EQUALS",
      "fieldValue": "0",
      "logicalOperator": "AND",
      "nestingLevel": 0,
      "orderIndex": 0
    },
    {
      "fieldName": "morosidad",
      "fieldType": "NUMBER",
      "operator": "EQUALS",
      "fieldValue": "7",
      "logicalOperator": "AND",
      "nestingLevel": 0,
      "orderIndex": 1
    }
  ],
  "ruleActions": [
    {
      "actionType": "SHOW_MESSAGE",
      "messageId": 1,
      "orderIndex": 0,
      "isBlocking": false
    }
  ]
}
```

#### Respuesta:
```json
{
  "id": 1,
  "code": "RULE_MOROSIDAD_001",
  "name": "Validar Cliente con Morosidad",
  "description": "Muestra advertencia cuando el cliente tiene morosidad activa",
  "systemId": 1,
  "actionId": 1,
  "priority": 100,
  "isActive": true,
  "validFrom": null,
  "validUntil": null,
  "createdAt": "2025-10-13T10:00:00Z",
  "updatedAt": "2025-10-13T10:00:00Z",
  "system": {
    "id": 1,
    "code": "CREDIT_CARDS",
    "name": "Tarjetas de Crédito"
  },
  "action": {
    "id": 1,
    "code": "CLIENT_DATA_QUERY",
    "name": "Consulta de Datos del Cliente"
  },
  "preconditions": [...],
  "conditions": [...],
  "ruleActions": [...]
}
```

### 2. Evaluar Reglas

```bash
POST /api/v1/rules/evaluate
Content-Type: application/json

{
  "systemCode": "CREDIT_CARDS",
  "actionCode": "CLIENT_DATA_QUERY",
  "userContext": {
    "roleId": 6,
    "userId": 123,
    "userName": "Juan Pérez"
  },
  "clientContext": {
    "clientId": 1001,
    "status": 0,
    "morosidad": 7,
    "data": {
      "creditScore": 650,
      "accountType": "Standard"
    }
  }
}
```

#### Respuesta:
```json
{
  "hasMatches": true,
  "totalRulesEvaluated": 3,
  "matchedRulesCount": 1,
  "hasBlockingActions": false,
  "results": [
    {
      "ruleId": 1,
      "ruleCode": "RULE_MOROSIDAD_001",
      "ruleName": "Validar Cliente con Morosidad",
      "matched": true,
      "actions": [
        {
          "actionType": "SHOW_MESSAGE",
          "messageId": 1,
          "messageCode": "MSG_001",
          "messageTitle": "Cliente con Morosidad",
          "messageContent": "El cliente presenta morosidad activa. Se requiere aprobación especial.",
          "messageType": "WARNING",
          "severity": 3,
          "isBlocking": false,
          "actionData": null
        }
      ],
      "executionTimeMs": 15
    }
  ],
  "allActions": [
    {
      "actionType": "SHOW_MESSAGE",
      "messageId": 1,
      "messageCode": "MSG_001",
      "messageTitle": "Cliente con Morosidad",
      "messageContent": "El cliente presenta morosidad activa. Se requiere aprobación especial.",
      "messageType": "WARNING",
      "severity": 3,
      "isBlocking": false,
      "actionData": null
    }
  ],
  "totalExecutionTimeMs": 45,
  "evaluatedAt": "2025-10-13T10:30:00Z"
}
```

## 🎯 Casos de Uso Complejos

### 3. Regla con Condiciones Anidadas

```json
{
  "code": "RULE_CREDIT_LIMIT_001",
  "name": "Validar Aumento de Límite de Crédito",
  "description": "Verifica múltiples condiciones para aumento de límite",
  "systemId": 1,
  "actionId": 2,
  "priority": 90,
  "conditions": [
    {
      "fieldName": "data.creditScore",
      "fieldType": "NUMBER",
      "operator": "GREATER_THAN_OR_EQUALS",
      "fieldValue": "700",
      "logicalOperator": "AND",
      "nestingLevel": 0,
      "orderIndex": 0
    },
    {
      "parentConditionId": null,
      "conditionGroup": "group_payment",
      "fieldName": "data.onTimePayments",
      "fieldType": "NUMBER",
      "operator": "GREATER_THAN_OR_EQUALS",
      "fieldValue": "12",
      "logicalOperator": "OR",
      "nestingLevel": 0,
      "orderIndex": 1
    },
    {
      "parentConditionId": null,
      "conditionGroup": "group_payment",
      "fieldName": "data.accountAge",
      "fieldType": "NUMBER",
      "operator": "GREATER_THAN",
      "fieldValue": "24",
      "logicalOperator": "AND",
      "nestingLevel": 0,
      "orderIndex": 2
    }
  ],
  "ruleActions": [
    {
      "actionType": "SHOW_MESSAGE",
      "messageId": 4,
      "orderIndex": 0,
      "isBlocking": false
    }
  ]
}
```

**Lógica:** `(creditScore >= 700) AND (onTimePayments >= 12 OR accountAge > 24)`

### 4. Regla con BETWEEN

```json
{
  "code": "RULE_AGE_RANGE",
  "name": "Validar Rango de Edad",
  "description": "Cliente debe estar en rango de edad específico",
  "systemId": 2,
  "actionId": 3,
  "priority": 50,
  "conditions": [
    {
      "fieldName": "data.age",
      "fieldType": "NUMBER",
      "operator": "BETWEEN",
      "fieldValue": "18",
      "fieldValueEnd": "65",
      "nestingLevel": 0,
      "orderIndex": 0
    }
  ],
  "ruleActions": [
    {
      "actionType": "SHOW_MESSAGE",
      "messageId": 4,
      "isBlocking": false
    }
  ]
}
```

### 5. Regla con Arrays (IN operator)

```json
{
  "code": "RULE_ACCOUNT_TYPE",
  "name": "Validar Tipo de Cuenta Premium",
  "description": "Solo para cuentas Premium o Gold",
  "systemId": 1,
  "actionId": 1,
  "priority": 80,
  "conditions": [
    {
      "fieldName": "data.accountType",
      "fieldType": "STRING",
      "operator": "IN",
      "fieldValue": "[\"Premium\", \"Gold\", \"Platinum\"]",
      "nestingLevel": 0,
      "orderIndex": 0
    }
  ],
  "ruleActions": [
    {
      "actionType": "SHOW_MESSAGE",
      "messageId": 4,
      "isBlocking": false
    }
  ]
}
```

### 6. Regla Bloqueante

```json
{
  "code": "RULE_BLOCK_INACTIVE",
  "name": "Bloquear Cliente Inactivo",
  "description": "Bloquea operaciones si el cliente está inactivo",
  "systemId": 1,
  "actionId": 1,
  "priority": 200,
  "conditions": [
    {
      "fieldName": "status",
      "fieldType": "NUMBER",
      "operator": "EQUALS",
      "fieldValue": "2",
      "nestingLevel": 0,
      "orderIndex": 0
    }
  ],
  "ruleActions": [
    {
      "actionType": "BLOCK_ACTION",
      "messageId": 2,
      "isBlocking": true,
      "orderIndex": 0
    }
  ]
}
```

## 🔍 Consultas Útiles

### Listar todas las reglas activas
```bash
GET /api/v1/rules/admin?includeInactive=false
```

### Buscar reglas por sistema y acción
```bash
GET /api/v1/rules/admin/by-system-action?systemCode=CREDIT_CARDS&actionCode=CLIENT_DATA_QUERY
```

### Obtener una regla específica
```bash
GET /api/v1/rules/admin/1
```

### Actualizar prioridad de una regla
```bash
PUT /api/v1/rules/admin/1
Content-Type: application/json

{
  "priority": 150
}
```

### Desactivar una regla
```bash
PUT /api/v1/rules/admin/1/toggle
```

### Eliminar permanentemente una regla
```bash
DELETE /api/v1/rules/admin/1/hard
```

### Obtener estadísticas del motor
```bash
GET /api/v1/rules/evaluate/statistics
```

**Respuesta:**
```json
{
  "totalRules": 25,
  "activeRules": 20,
  "inactiveRules": 5,
  "totalSystems": 3,
  "totalActions": 8
}
```

## 🧪 Testing con curl

### Script de prueba completo

```bash
#!/bin/bash

API_URL="http://localhost:3000/api/v1"

# 1. Crear regla
echo "Creating rule..."
curl -X POST $API_URL/rules/admin \
  -H "Content-Type: application/json" \
  -d '{
    "code": "TEST_RULE_001",
    "name": "Test Rule",
    "systemId": 1,
    "actionId": 1,
    "priority": 100,
    "preconditions": [{
      "conditionType": "ROLE",
      "fieldName": "roleId",
      "operator": "IN",
      "fieldValue": "['Agencia','Agencia_Administrativo']"
    }],
    "conditions": [{
      "fieldName": "status",
      "fieldType": "NUMBER",
      "operator": "EQUALS",
      "fieldValue": "0"
    }],
    "ruleActions": [{
      "actionType": "SHOW_MESSAGE",
      "messageId": 1,
      "isBlocking": false
    }]
  }'

# 2. Evaluar regla
echo "Evaluating rules..."
curl -X POST $API_URL/rules/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "systemCode": "CREDIT_CARDS",
    "actionCode": "CLIENT_DATA_QUERY",
    "userContext": {
      "roleId": 6,
      "userId": 123
    },
    "clientContext": {
      "clientId": 1001,
      "status": 0
    }
  }'
```

## 📊 Ejemplo de Frontend Integration

### React/TypeScript Example

```typescript
import axios from 'axios';

interface EvaluateRulesRequest {
  systemCode: string;
  actionCode: string;
  userContext: {
    roleId: number;
    userId?: number;
    userName?: string;
  };
  clientContext: {
    clientId?: number;
    status?: number;
    morosidad?: number;
    data?: Record<string, any>;
  };
}

async function evaluateRules(request: EvaluateRulesRequest) {
  try {
    const response = await axios.post(
      'http://localhost:3000/api/v1/rules/evaluate',
      request
    );

    const { hasMatches, allActions, hasBlockingActions } = response.data;

    if (hasBlockingActions) {
      // Bloquear la operación
      alert('Operación bloqueada');
      return false;
    }

    if (hasMatches) {
      // Mostrar mensajes
      allActions.forEach(action => {
        if (action.actionType === 'SHOW_MESSAGE') {
          showNotification(
            action.messageTitle,
            action.messageContent,
            action.messageType
          );
        }
      });
    }

    return true;
  } catch (error) {
    console.error('Error evaluating rules:', error);
    return false;
  }
}

// Uso
const canProceed = await evaluateRules({
  systemCode: 'CREDIT_CARDS',
  actionCode: 'CLIENT_DATA_QUERY',
  userContext: {
    roleId: currentUser.roleId,
    userId: currentUser.id,
  },
  clientContext: {
    clientId: selectedClient.id,
    status: selectedClient.status,
    morosidad: selectedClient.morosidad,
    data: selectedClient.additionalData,
  },
});

if (canProceed) {
  // Continuar con la operación
}
```
