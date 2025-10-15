import { Injectable, Logger } from '@nestjs/common';
import { RuleCondition, ConditionOperator, FieldType } from '@common/entities/rule-condition.entity';
import { RulePrecondition, PreconditionOperator } from '@common/entities/rule-precondition.entity';
import { LogicalOperator } from '@common/entities/rule-precondition.entity';

/**
 * Servicio para evaluar condiciones y precondiciones de reglas
 */
@Injectable()
export class ConditionEvaluatorService {
  private readonly logger = new Logger(ConditionEvaluatorService.name);

  /**
   * Evalúa las precondiciones basadas en el contexto del usuario
   */
  evaluatePreconditions(
    preconditions: RulePrecondition[],
    userContext: Record<string, any>,
  ): boolean {
    if (!preconditions || preconditions.length === 0) {
      return true; // Sin precondiciones = siempre pasa
    }

    // Ordenar por orderIndex
    const sortedPreconditions = [...preconditions].sort((a, b) => a.orderIndex - b.orderIndex);

    let result = true;
    let currentLogicalOp = LogicalOperator.AND;

    for (const precondition of sortedPreconditions) {
      const conditionResult = this.evaluateSinglePrecondition(precondition, userContext);

      if (currentLogicalOp === LogicalOperator.AND) {
        result = result && conditionResult;
      } else {
        result = result || conditionResult;
      }

      currentLogicalOp = precondition.logicalOperator;

      // Optimización: si el resultado es false y el siguiente operador es AND, podemos salir
      if (!result && currentLogicalOp === LogicalOperator.AND) {
        return false;
      }
    }

    return result;
  }

  /**
   * Evalúa una única precondición
   */
  private evaluateSinglePrecondition(
    precondition: RulePrecondition,
    context: Record<string, any>,
  ): boolean {
    // Si el contexto contiene un array (como roles de usuario), evaluar cada elemento
    if (Array.isArray(context[precondition.fieldName])) {
      const arrayValues = context[precondition.fieldName];
      const expectedValue = this.parseValue(precondition.fieldValue);

      this.logger.debug(
        `Evaluating precondition on array: ${precondition.fieldName} ${precondition.operator} ${expectedValue}. Array: ${JSON.stringify(arrayValues)}`,
      );

      switch (precondition.operator) {
        case PreconditionOperator.EQUALS:
          return arrayValues.includes(expectedValue);

        case PreconditionOperator.NOT_EQUALS:
          return !arrayValues.includes(expectedValue);

        case PreconditionOperator.IN:
          return (
            Array.isArray(expectedValue) && arrayValues.some(val => expectedValue.includes(val))
          );

        case PreconditionOperator.NOT_IN:
          return (
            Array.isArray(expectedValue) && !arrayValues.some(val => expectedValue.includes(val))
          );

        case PreconditionOperator.CONTAINS:
          return arrayValues.some(val => String(val).includes(String(expectedValue)));

        default:
          this.logger.warn(`Operator ${precondition.operator} not supported for array fields`);
          return false;
      }
    }
    const fieldValue = this.getNestedValue(context, precondition.fieldName);
    const expectedValue = this.parseValue(precondition.fieldValue);

    this.logger.debug(
      `Evaluating precondition: ${precondition.fieldName} ${precondition.operator} ${expectedValue}. Actual: ${fieldValue}`,
    );
    let result: boolean = false;
    switch (precondition.operator) {
      case PreconditionOperator.EQUALS:
        result = fieldValue == expectedValue;
        break;

      case PreconditionOperator.NOT_EQUALS:
        result = fieldValue != expectedValue;
        break;

      case PreconditionOperator.IN:
        result = Array.isArray(expectedValue) && expectedValue.includes(fieldValue);
        break;

      case PreconditionOperator.NOT_IN:
        result = Array.isArray(expectedValue) && !expectedValue.includes(fieldValue);
        break;

      case PreconditionOperator.GREATER_THAN:
        result = Number(fieldValue) > Number(expectedValue);
        break;
      case PreconditionOperator.GREATER_THAN_OR_EQUAL:
        result = Number(fieldValue) >= Number(expectedValue);
        break;

      case PreconditionOperator.LESS_THAN:
        result = Number(fieldValue) < Number(expectedValue);
        break;
      case PreconditionOperator.LESS_THAN_OR_EQUAL:
        result = Number(fieldValue) <= Number(expectedValue);
        break;
      case PreconditionOperator.CONTAINS:
        result = String(fieldValue).includes(String(expectedValue));
        break;

      default:
        this.logger.warn(`Unknown precondition operator: ${precondition.operator}`);
        return false;
    }
    return result;
  }

  /**
   * Evalúa las condiciones sobre el contexto del cliente
   * Soporta condiciones anidadas y agrupadas
   */
  evaluateConditions(conditions: RuleCondition[], clientContext: Record<string, any>): boolean {
    if (!conditions || conditions.length === 0) {
      return true; // Sin condiciones = siempre pasa
    }

    // Evaluar condiciones de nivel raíz (nestingLevel = 0)
    const rootConditions = conditions.filter(c => c.nestingLevel === 0);

    return this.evaluateConditionGroup(rootConditions, conditions, clientContext);
  }

  /**
   * Evalúa un grupo de condiciones al mismo nivel
   */
  private evaluateConditionGroup(
    groupConditions: RuleCondition[],
    allConditions: RuleCondition[],
    context: Record<string, any>,
  ): boolean {
    if (groupConditions.length === 0) {
      return true;
    }

    // Ordenar por orderIndex
    const sorted = [...groupConditions].sort((a, b) => a.orderIndex - b.orderIndex);

    let result = true;
    let currentLogicalOp = LogicalOperator.AND;

    for (const condition of sorted) {
      // Evaluar condición individual
      let conditionResult: boolean;

      // Si tiene hijos, evaluar recursivamente
      const children = allConditions.filter(c => c.parentConditionId === condition.id);
      if (children.length > 0) {
        conditionResult = this.evaluateConditionGroup(children, allConditions, context);
      } else {
        conditionResult = this.evaluateSingleCondition(condition, context);
      }

      // Aplicar operador lógico
      if (currentLogicalOp === LogicalOperator.AND) {
        result = result && conditionResult;
      } else {
        result = result || conditionResult;
      }

      currentLogicalOp = condition.logicalOperator;

      // Optimización: si el resultado es false y el siguiente operador es AND, podemos salir
      if (!result && currentLogicalOp === LogicalOperator.AND) {
        return false;
      }
    }

    return result;
  }

  /**
   * Evalúa una única condición
   */
  private evaluateSingleCondition(condition: RuleCondition, context: Record<string, any>): boolean {
    const fieldValue = this.getNestedValue(context, condition.fieldName);
    const expectedValue = this.parseValue(condition.fieldValue);

    this.logger.debug(
      `Evaluating condition: ${condition.fieldName} (${condition.fieldType}) ${condition.operator} ${expectedValue}. Actual: ${fieldValue}`,
    );

    // Convertir valores según el tipo de campo
    const typedFieldValue = this.convertToType(fieldValue, condition.fieldType);
    const typedExpectedValue = this.convertToType(expectedValue, condition.fieldType);

    switch (condition.operator) {
      case ConditionOperator.EQUALS:
        return typedFieldValue == typedExpectedValue;

      case ConditionOperator.NOT_EQUALS:
        return typedFieldValue != typedExpectedValue;

      case ConditionOperator.GREATER_THAN:
        return typedFieldValue > typedExpectedValue;

      case ConditionOperator.GREATER_THAN_OR_EQUALS:
        return typedFieldValue >= typedExpectedValue;

      case ConditionOperator.LESS_THAN:
        return typedFieldValue < typedExpectedValue;

      case ConditionOperator.LESS_THAN_OR_EQUALS:
        return typedFieldValue <= typedExpectedValue;

      case ConditionOperator.IN:
        return Array.isArray(typedExpectedValue) && typedExpectedValue.includes(typedFieldValue);

      case ConditionOperator.NOT_IN:
        return Array.isArray(typedExpectedValue) && !typedExpectedValue.includes(typedFieldValue);

      case ConditionOperator.CONTAINS:
        if (Array.isArray(typedFieldValue)) {
          return typedFieldValue.includes(typedExpectedValue);
        }
        return String(typedFieldValue).includes(String(typedExpectedValue));

      case ConditionOperator.NOT_CONTAINS:
        if (Array.isArray(typedFieldValue)) {
          return !typedFieldValue.includes(typedExpectedValue);
        }
        return !String(typedFieldValue).includes(String(typedExpectedValue));

      case ConditionOperator.STARTS_WITH:
        return String(typedFieldValue).startsWith(String(typedExpectedValue));

      case ConditionOperator.ENDS_WITH:
        return String(typedFieldValue).endsWith(String(typedExpectedValue));

      case ConditionOperator.IS_NULL:
        return typedFieldValue === null || typedFieldValue === undefined;

      case ConditionOperator.IS_NOT_NULL:
        return typedFieldValue !== null && typedFieldValue !== undefined;

      case ConditionOperator.BETWEEN:
        const endValue = this.parseValue(condition.fieldValueEnd);
        const typedEndValue = this.convertToType(endValue, condition.fieldType);
        return typedFieldValue >= typedExpectedValue && typedFieldValue <= typedEndValue;

      default:
        this.logger.warn(`Unknown condition operator: ${condition.operator}`);
        return false;
    }
  }

  /**
   * Obtiene un valor anidado de un objeto usando notación de punto
   * Ejemplo: "data.creditScore" obtiene obj.data.creditScore
   */
  private getNestedValue(obj: Record<string, any>, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  /**
   * Parsea un valor string a su tipo correspondiente
   */
  private parseValue(value: string): any {
    if (!value) return null;
    // Intentar parsear como array si el valor comienza con '[' y termina con ']'
    if (value.startsWith('[') && value.endsWith(']')) {
      try {
        return JSON.parse(value);
      } catch {
        // Si JSON.parse falla, intentar parsear manualmente
        const content = value.slice(1, -1).trim();
        if (content === '') return [];

        return content.split(',').map(item => {
          const trimmed = item.trim();
          // Remover comillas si existen
          if (
            (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
            (trimmed.startsWith("'") && trimmed.endsWith("'"))
          ) {
            return trimmed.slice(1, -1);
          }
          // Intentar convertir a número si es posible
          const num = Number(trimmed);
          return isNaN(num) ? trimmed : num;
        });
      }
    } else {
      return value;
    }
  }

  /**
   * Convierte un valor al tipo especificado
   */
  private convertToType(value: any, fieldType: FieldType): any {
    if (value === null || value === undefined) return value;

    switch (fieldType) {
      case FieldType.NUMBER:
        return Number(value);

      case FieldType.BOOLEAN:
        if (typeof value === 'boolean') return value;
        return value === 'true' || value === '1' || value === 1;

      case FieldType.DATE:
        return new Date(value);

      case FieldType.STRING:
        return String(value);

      case FieldType.ARRAY:
      case FieldType.OBJECT:
        return value;

      default:
        return value;
    }
  }
}
