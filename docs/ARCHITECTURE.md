# Arquitectura del Motor de Reglas

## 📐 Diseño de Base de Datos

### Diagrama ER Conceptual

```
┌─────────────┐
│   SYSTEMS   │
└──────┬──────┘
       │ 1
       │
       │ N
┌──────▼──────┐
│   ACTIONS   │
└──────┬──────┘
       │ 1
       │
       │ N
┌──────▼──────────────────────────────────────┐
│                  RULES                        │
│  - Metadatos (sistema/acción)                │
│  - Prioridad                                  │
│  - Vigencia                                   │
└──┬─────────────┬─────────────┬───────────────┘
   │ 1           │ 1           │ 1
   │ N           │ N           │ N
   ▼             ▼             ▼
┌──────────┐ ┌──────────┐ ┌──────────────┐
│PRECONDI- │ │  CONDI-  │ │ RULE_ACTIONS │
│  TIONS   │ │  TIONS   │ │              │
│(Usuario) │ │(Cliente) │ │              │
└──────────┘ └────┬─────┘ └──────┬───────┘
                  │                │ N
                  │ TREE           │ 1
                  └────────┐       ▼
                           │  ┌──────────┐
                           └──┤ MESSAGES │
                              └──────────┘
```

### Características Clave

#### 1. Normalización
- **3FN (Tercera Forma Normal)** aplicada
- Eliminación de redundancia
- Integridad referencial garantizada
- Catálogos separados (systems, actions, messages)

#### 2. Escalabilidad
- **Índices optimizados** para consultas frecuentes:
  - `idx_system_action` en rules
  - `idx_is_active` en múltiples tablas
  - `idx_priority` para ordenamiento
  - `idx_nesting` para condiciones anidadas
  
- **Particionamiento futuro**: La tabla `rule_execution_logs` puede particionarse por fecha

#### 3. Flexibilidad
- **Condiciones anidadas ilimitadas** mediante estructura de árbol (parent_condition_id)
- **Operadores extensibles** mediante ENUMs
- **Tipos de campo dinámicos** (STRING, NUMBER, BOOLEAN, DATE, ARRAY, OBJECT)
- **Datos JSON** para configuraciones complejas

#### 4. Rendimiento
```sql
-- Query típica optimizada por índices
SELECT r.* 
FROM rules r
INNER JOIN systems s ON r.system_id = s.id
INNER JOIN actions a ON r.action_id = a.id
WHERE s.code = 'CREDIT_CARDS' 
  AND a.code = 'CLIENT_DATA_QUERY'
  AND r.is_active = TRUE
ORDER BY r.priority DESC;
-- Usa: idx_system_action, idx_is_active, idx_priority
```

## 🏛️ Arquitectura NestJS

### Estructura de Módulos

```
src/
├── modules/
│   └── rules/
│       ├── entities/              # Entidades TypeORM
│       │   ├── system.entity.ts
│       │   ├── action.entity.ts
│       │   ├── message.entity.ts
│       │   ├── rule.entity.ts
│       │   ├── rule-precondition.entity.ts
│       │   ├── rule-condition.entity.ts
│       │   └── rule-action.entity.ts
│       │
│       ├── dto/                   # Data Transfer Objects
│       │   ├── rule.dto.ts
│       │   └── evaluation.dto.ts
│       │
│       ├── services/              # Lógica de negocio
│       │   ├── rules-engine.service.ts
│       │   ├── rules-admin.service.ts
│       │   └── condition-evaluator.service.ts
│       │
│       ├── controllers/           # Endpoints REST
│       │   ├── rules-engine.controller.ts
│       │   └── rules-admin.controller.ts
│       │
│       └── rules.module.ts        # Módulo principal
│
├── config/                        # Configuraciones
├── app.module.ts
└── main.ts
```

### Separación de Responsabilidades

#### 1. **RulesEngineService** (Motor de Evaluación)
```typescript
Responsabilidades:
- Orquestar evaluación de reglas
- Obtener reglas aplicables por sistema/acción
- Coordinar evaluación de precondiciones y condiciones
- Preparar acciones resultantes
- Logging de ejecución
```

#### 2. **ConditionEvaluatorService** (Evaluador)
```typescript
Responsabilidades:
- Evaluar precondiciones (basadas en usuario)
- Evaluar condiciones (basadas en cliente)
- Manejar anidamiento de condiciones
- Aplicar operadores lógicos (AND/OR)
- Conversión de tipos
- Acceso a propiedades anidadas
```

#### 3. **RulesAdminService** (CRUD)
```typescript
Responsabilidades:
- Crear reglas completas
- Actualizar reglas
- Eliminar reglas (soft/hard delete)
- Consultar reglas
- Gestionar precondiciones, condiciones y acciones
```

### Flujo de Evaluación

```
1. Request HTTP POST /api/v1/rules/evaluate
   ↓
2. RulesEngineController.evaluate()
   ↓
3. RulesEngineService.evaluateRules()
   ├─→ Validar sistema y acción
   ├─→ Obtener reglas aplicables (por prioridad)
   └─→ Para cada regla:
       ├─→ ConditionEvaluator.evaluatePreconditions()
       │   └─→ Evaluar contra userContext
       ├─→ ConditionEvaluator.evaluateConditions()
       │   └─→ Evaluar contra clientContext
       └─→ Si coincide: preparar acciones
   ↓
4. Response con todas las acciones aplicables
```

### Patrones de Diseño Aplicados

#### 1. **Dependency Injection**
```typescript
@Injectable()
export class RulesEngineService {
  constructor(
    @InjectRepository(Rule) private ruleRepository: Repository<Rule>,
    private conditionEvaluator: ConditionEvaluatorService,
  ) {}
}
```

#### 2. **Repository Pattern**
```typescript
// TypeORM repositories para abstracción de datos
@InjectRepository(Rule) private ruleRepository: Repository<Rule>
```

#### 3. **Strategy Pattern**
```typescript
// Diferentes operadores = diferentes estrategias de evaluación
switch (condition.operator) {
  case ConditionOperator.EQUALS: ...
  case ConditionOperator.GREATER_THAN: ...
  case ConditionOperator.IN: ...
}
```

#### 4. **Composite Pattern**
```typescript
// Condiciones anidadas forman estructura de árbol
evaluateConditionGroup(groupConditions, allConditions, context) {
  // Evaluar recursivamente
  const children = allConditions.filter(c => c.parentConditionId === condition.id);
}
```

## 🔄 Flujo Completo de Datos

### Evaluación de Reglas

```
┌────────────┐
│   Cliente  │
└──────┬─────┘
       │ POST /api/v1/rules/evaluate
       ▼
┌──────────────────────────────────────┐
│     RulesEngineController            │
└──────┬───────────────────────────────┘
       │ evaluateRules(dto)
       ▼
┌──────────────────────────────────────┐
│      RulesEngineService              │
│  1. Validar sistema/acción           │
│  2. Obtener reglas activas           │
│  3. Evaluar cada regla               │
└──────┬───────────────────────────────┘
       │
       ├─→ evaluatePreconditions()
       │   ┌──────────────────────────┐
       │   │ ConditionEvaluatorService│
       │   │ - Evaluar roles          │
       │   │ - Validar permisos       │
       │   └──────────────────────────┘
       │
       └─→ evaluateConditions()
           ┌──────────────────────────┐
           │ ConditionEvaluatorService│
           │ - Evaluar datos cliente  │
           │ - Procesar anidamiento   │
           │ - Aplicar operadores     │
           └──────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│   Preparar Acciones Resultantes      │
│   - Ordenar por prioridad            │
│   - Incluir mensajes                 │
│   - Marcar acciones bloqueantes      │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│     Response JSON                     │
│  {                                    │
│    hasMatches: true,                  │
│    matchedRulesCount: 2,              │
│    results: [...],                    │
│    allActions: [...]                  │
│  }                                    │
└───────────────────────────────────────┘
```

## 📊 Optimizaciones de Rendimiento

### 1. Índices de Base de Datos
```sql
-- Índice compuesto para búsqueda de reglas
CREATE INDEX idx_system_action ON rules(system_id, action_id);

-- Índice para filtro de activos
CREATE INDEX idx_is_active ON rules(is_active);

-- Índice descendente para ordenamiento por prioridad
CREATE INDEX idx_priority ON rules(priority DESC);
```

### 2. Lazy Loading de Relaciones
```typescript
// Cargar solo lo necesario
relations: ['preconditions', 'conditions', 'ruleActions', 'ruleActions.message']
```

### 3. Short-Circuit Evaluation
```typescript
// Optimización: salir temprano si el resultado es false con AND
if (!result && currentLogicalOp === LogicalOperator.AND) {
  return false;
}
```

### 4. Caché (Futuro)
```typescript
// Redis para cachear reglas activas
@Cacheable('rules', ttl: 300)
async getApplicableRules(systemId: number, actionId: number) {
  // ...
}
```

## 🔐 Consideraciones de Seguridad

1. **Validación de Entrada**: class-validator en todos los DTOs
2. **Sanitización**: Valores parseados desde JSON
3. **SQL Injection**: Protegido por TypeORM parameterized queries
4. **Control de Acceso**: Preparado para JWT authentication
5. **Auditoría**: Tracking de createdBy/updatedBy

## 🚀 Escalabilidad Futura

1. **Microservicios**: Módulo fácilmente extraíble
2. **Caché Distribuido**: Redis para reglas activas
3. **Message Queue**: Para procesamiento asíncrono de evaluaciones
4. **Particionamiento**: Logs por fecha
5. **Read Replicas**: Para consultas de solo lectura
