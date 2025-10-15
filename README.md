# Motor de Reglas/Acciones Dinámico - NestJS + MySQL

[![NestJS](https://img.shields.io/badge/NestJS-10.x-E0234E?logo=nestjs)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![MySQL](https://img.shields.io/badge/MySQL-8.x-4479A1?logo=mysql)](https://www.mysql.com/)
[![TypeORM](https://img.shields.io/badge/TypeORM-0.3.x-FE0803)](https://typeorm.io/)

## 📋 Descripción del Proyecto

Sistema **escalable y dinámico** para la gestión y evaluación de reglas de negocio basado en contextos de cliente y usuario. Permite configurar reglas complejas sin modificar código, ideal para instituciones financieras.

## 🏗️ Arquitectura del Sistema

### Componentes Principales

1. **Rules Engine Module**: Motor de evaluación de reglas
2. **Rules Admin Module**: CRUD para gestión de reglas
3. **Conditions Evaluator**: Evaluador de condiciones compuestas
4. **Actions Dispatcher**: Ejecutor de acciones resultantes

### Flujo de Procesamiento

```
Contexto de Entrada → Filtrado por Metadatos → Validación de Precondiciones 
→ Evaluación de Condiciones → Acciones Resultantes
```

## 📊 Diseño de Base de Datos

### Tablas Principales

1. **systems**: Catálogo de sistemas (Tarjetas, Préstamos, etc.)
2. **actions**: Catálogo de acciones por sistema
3. **rules**: Definición de reglas
4. **rule_preconditions**: Precondiciones basadas en roles
5. **rule_conditions**: Condiciones lógicas sobre datos del cliente
6. **rule_actions**: Acciones/mensajes a ejecutar
7. **messages**: Catálogo de mensajes del sistema

### Características del Diseño

- ✅ Normalizado (3FN)
- ✅ Índices optimizados para consultas frecuentes
- ✅ Soporte para condiciones anidadas (estructura de árbol)
- ✅ Auditoría completa (created_at, updated_at)
- ✅ Soft deletes opcional

## 🚀 Instalación Rápida

### Opción 1: Script Automático (Recomendado)

```bash
chmod +x install.sh
./install.sh
```

### Opción 2: Manual

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env
# Editar .env con credenciales de base de datos

# 3. Crear base de datos y ejecutar schema
mysql -u root -p
CREATE DATABASE bantrab_rules_engine CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bantrab_rules_engine;
SOURCE database/schema.sql;

# 4. (Opcional) Insertar datos de ejemplo
SOURCE database/sample-data.sql;

# 5. Iniciar aplicación
npm run start:dev
```

### Verificar Instalación

Abre tu navegador en: **http://localhost:3000/api/docs**

Deberías ver la documentación Swagger interactiva.

## 📦 Dependencias Principales

- NestJS 10.x
- TypeORM 0.3.x
- MySQL 8.x
- class-validator
- class-transformer

## 🔧 Configuración

Ver archivo `.env.example` para configuración de base de datos y aplicación.

## 📚 Documentación API

Una vez iniciado el servidor, acceder a:
- Swagger UI: `http://localhost:3000/api/docs`

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Coverage
npm run test:cov
```

## 📈 Rendimiento

- Uso de índices compuestos para consultas frecuentes
- Caché de reglas activas (opcional con Redis)
- Query optimization con TypeORM
- Lazy loading de relaciones

## 🔐 Seguridad

- Validación de entrada con class-validator
- Sanitización de condiciones SQL
- Control de acceso basado en roles

## � Estructura del Proyecto

```
sp_bantrab/
├── database/
│   ├── schema.sql              # ⭐ Schema completo de MySQL
│   └── sample-data.sql         # Datos de ejemplo
│
├── src/
│   ├── modules/
│   │   └── rules/
│   │       ├── entities/       # 7 entidades TypeORM
│   │       │   ├── system.entity.ts
│   │       │   ├── action.entity.ts
│   │       │   ├── message.entity.ts
│   │       │   ├── rule.entity.ts
│   │       │   ├── rule-precondition.entity.ts
│   │       │   ├── rule-condition.entity.ts
│   │       │   └── rule-action.entity.ts
│   │       │
│   │       ├── dto/            # Data Transfer Objects
│   │       │   ├── rule.dto.ts
│   │       │   └── evaluation.dto.ts
│   │       │
│   │       ├── services/       # ⭐ Lógica del motor
│   │       │   ├── rules-engine.service.ts
│   │       │   ├── rules-admin.service.ts
│   │       │   └── condition-evaluator.service.ts
│   │       │
│   │       ├── controllers/    # API REST
│   │       │   ├── rules-engine.controller.ts
│   │       │   └── rules-admin.controller.ts
│   │       │
│   │       └── rules.module.ts
│   │
│   ├── app.module.ts
│   └── main.ts
│
├── docs/
│   ├── ARCHITECTURE.md         # ⭐ Arquitectura detallada
│   ├── EXAMPLES.md             # Ejemplos de uso
│   ├── INSTALLATION.md         # Guía de instalación
│   └── PRESENTATION.md         # ⭐ Presentación ejecutiva
│
├── .env.example                # Variables de entorno
├── package.json
├── tsconfig.json
├── nest-cli.json
└── install.sh                  # Script de instalación
```

## 🎯 Endpoints Principales

### Motor de Evaluación

```http
POST /api/v1/rules/evaluate
```
Evalúa reglas para un contexto dado y retorna acciones aplicables.

```http
GET /api/v1/rules/evaluate/statistics
```
Obtiene estadísticas del motor.

### Administración de Reglas (CRUD)

```http
POST   /api/v1/rules/admin          # Crear regla
GET    /api/v1/rules/admin          # Listar reglas
GET    /api/v1/rules/admin/:id      # Obtener regla
PUT    /api/v1/rules/admin/:id      # Actualizar regla
DELETE /api/v1/rules/admin/:id      # Desactivar regla
PUT    /api/v1/rules/admin/:id/toggle  # Activar/desactivar
```

## 💡 Ejemplo Rápido

### Crear una Regla

```bash
curl -X POST http://localhost:3000/api/v1/rules/admin \
  -H "Content-Type: application/json" \
  -d '{
    "code": "RULE_001",
    "name": "Validar Cliente con Morosidad",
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
```

### Evaluar Reglas

```bash
curl -X POST http://localhost:3000/api/v1/rules/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "systemCode": "CREDIT_CARDS",
    "actionCode": "CLIENT_DATA_QUERY",
    "userContext": { "roleId": 6 },
    "clientContext": { "status": 0, "morosidad": 7 }
  }'
```

## 📖 Documentación Adicional

| Documento | Descripción |
|-----------|-------------|
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Diseño técnico completo, patrones, optimizaciones |
| [EXAMPLES.md](docs/EXAMPLES.md) | Ejemplos de uso de API, casos complejos |
| [PRESENTATION.md](docs/PRESENTATION.md) | Presentación ejecutiva para supervisores |
| [INSTALLATION.md](docs/INSTALLATION.md) | Guía detallada de instalación |

## 🤝 Contribuir

Este es un proyecto privado de Bantrab. Para contribuir:

1. Crea una rama feature: `git checkout -b feature/nueva-funcionalidad`
2. Commit cambios: `git commit -m 'Add: nueva funcionalidad'`
3. Push a la rama: `git push origin feature/nueva-funcionalidad`
4. Abre un Pull Request

## �📝 Licencia

Privado - Bantrab 2025

---

**Desarrollado con ❤️ para Bantrab**
