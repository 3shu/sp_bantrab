import { IsNotEmpty, IsString, IsOptional, IsBoolean, IsInt, IsEnum, IsArray, IsDateString, ValidateNested, IsObject } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PreconditionType, PreconditionOperator, LogicalOperator } from '@common/entities/rule-precondition.entity';
import { FieldType, ConditionOperator } from '@common/entities/rule-condition.entity';
import { ActionType } from '@common/entities/rule-action.entity';

// ============================================
// DTOs para Precondiciones
// ============================================

export class CreateRulePreconditionDto {
  @ApiProperty({ enum: PreconditionType, default: PreconditionType.ROLE })
  @IsEnum(PreconditionType)
  conditionType: PreconditionType;

  @ApiProperty({ example: 'roles', description: 'Campo a evaluar' })
  @IsString()
  @IsNotEmpty()
  fieldName: string;

  @ApiProperty({ enum: PreconditionOperator, example: PreconditionOperator.IN })
  @IsEnum(PreconditionOperator)
  operator: PreconditionOperator;

  @ApiProperty({ example: '[Agencia, Agencia_Administrativo]', description: 'Valor o valores a comparar (JSON)' })
  @IsString()
  @IsNotEmpty()
  fieldValue: string;

  @ApiPropertyOptional({ enum: LogicalOperator, default: LogicalOperator.AND })
  @IsEnum(LogicalOperator)
  @IsOptional()
  logicalOperator?: LogicalOperator;

  @ApiPropertyOptional({ example: 0 })
  @IsInt()
  @IsOptional()
  orderIndex?: number;
}

// ============================================
// DTOs para Condiciones
// ============================================

export class CreateRuleConditionDto {
  @ApiPropertyOptional({ example: null, description: 'ID de condición padre para anidamiento' })
  @IsInt()
  @IsOptional()
  parentConditionId?: number;

  @ApiPropertyOptional({ example: 'group_1' })
  @IsString()
  @IsOptional()
  conditionGroup?: string;

  @ApiProperty({ example: 'status', description: 'Campo del cliente a evaluar' })
  @IsString()
  @IsNotEmpty()
  fieldName: string;

  @ApiProperty({ enum: FieldType, default: FieldType.STRING })
  @IsEnum(FieldType)
  fieldType: FieldType;

  @ApiProperty({ enum: ConditionOperator, example: ConditionOperator.EQUALS })
  @IsEnum(ConditionOperator)
  operator: ConditionOperator;

  @ApiPropertyOptional({ example: '0', description: 'Valor a comparar' })
  @IsString()
  @IsOptional()
  fieldValue?: string;

  @ApiPropertyOptional({ example: null, description: 'Valor final para BETWEEN' })
  @IsString()
  @IsOptional()
  fieldValueEnd?: string;

  @ApiPropertyOptional({ enum: LogicalOperator, default: LogicalOperator.AND })
  @IsEnum(LogicalOperator)
  @IsOptional()
  logicalOperator?: LogicalOperator;

  @ApiPropertyOptional({ example: 0 })
  @IsInt()
  @IsOptional()
  nestingLevel?: number;

  @ApiPropertyOptional({ example: 0 })
  @IsInt()
  @IsOptional()
  orderIndex?: number;
}

// ============================================
// DTOs para Acciones
// ============================================

export class CreateRuleActionDto {
  @ApiProperty({ enum: ActionType, default: ActionType.SHOW_MESSAGE })
  @IsEnum(ActionType)
  actionType: ActionType;

  @ApiPropertyOptional({ example: 1, description: 'ID del mensaje a mostrar' })
  @IsInt()
  @IsOptional()
  messageId?: number;

  @ApiPropertyOptional({ example: null, description: 'Datos adicionales' })
  @IsObject()
  @IsOptional()
  actionData?: any;

  @ApiPropertyOptional({ example: 0 })
  @IsInt()
  @IsOptional()
  orderIndex?: number;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  isBlocking?: boolean;
}

// ============================================
// DTO para Crear Regla Completa
// ============================================

export class CreateRuleDto {
  @ApiProperty({ example: 'RULE_TC_001', description: 'Código único de la regla' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Validación de Cliente con Morosidad', description: 'Nombre descriptivo' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'Verifica el estado y morosidad del cliente' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 1, description: 'ID del sistema' })
  @IsInt()
  systemId: number;

  @ApiProperty({ example: 1, description: 'ID de la acción' })
  @IsInt()
  actionId: number;

  @ApiPropertyOptional({ example: 100, description: 'Prioridad (mayor = más prioritario)' })
  @IsInt()
  @IsOptional()
  priority?: number;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({ example: '2025-01-01T00:00:00Z' })
  @IsDateString()
  @IsOptional()
  validFrom?: string;

  @ApiPropertyOptional({ example: '2025-12-31T23:59:59Z' })
  @IsDateString()
  @IsOptional()
  validUntil?: string;

  @ApiPropertyOptional({ type: [CreateRulePreconditionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateRulePreconditionDto)
  @IsOptional()
  preconditions?: CreateRulePreconditionDto[];

  @ApiPropertyOptional({ type: [CreateRuleConditionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateRuleConditionDto)
  @IsOptional()
  conditions?: CreateRuleConditionDto[];

  @ApiPropertyOptional({ type: [CreateRuleActionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateRuleActionDto)
  @IsOptional()
  ruleActions?: CreateRuleActionDto[];
}

// ============================================
// DTO para Actualizar Regla
// ============================================

export class UpdateRuleDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  code?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional()
  @IsInt()
  @IsOptional()
  systemId?: number;

  @ApiPropertyOptional()
  @IsInt()
  @IsOptional()
  actionId?: number;

  @ApiPropertyOptional()
  @IsInt()
  @IsOptional()
  priority?: number;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  validFrom?: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  validUntil?: string;

  @ApiPropertyOptional({ type: [CreateRulePreconditionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateRulePreconditionDto)
  @IsOptional()
  preconditions?: CreateRulePreconditionDto[];

  @ApiPropertyOptional({ type: [CreateRuleConditionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateRuleConditionDto)
  @IsOptional()
  conditions?: CreateRuleConditionDto[];

  @ApiPropertyOptional({ type: [CreateRuleActionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateRuleActionDto)
  @IsOptional()
  ruleActions?: CreateRuleActionDto[];
}
