import { IsNotEmpty, IsObject, IsString, IsOptional, IsInt } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO para el contexto del usuario solicitante
 */
export class UserContextDto {
  @ApiProperty({ example: ['Agencia'], description: 'Roles del usuario' })
  @IsString({ each: true })
  @IsNotEmpty()
  roles: string[];

  @ApiPropertyOptional({ example: 123, description: 'ID del usuario' })
  @IsInt()
  @IsOptional()
  userId?: string;

  @ApiPropertyOptional({ example: 'John Doe', description: 'Nombre del usuario' })
  @IsString()
  @IsOptional()
  userName?: string;

  @ApiPropertyOptional({ example: { department: 'Operations' }, description: 'Atributos adicionales' })
  @IsObject()
  @IsOptional()
  attributes?: Record<string, any>;
}

/**
 * DTO para el contexto del cliente
 */
export class ClientContextDto {
  @ApiPropertyOptional({ example: 1001, description: 'ID del cliente' })
  @IsInt()
  @IsOptional()
  clientId?: number;

  @ApiPropertyOptional({ example: 0, description: 'Estado del cliente' })
  @IsInt()
  @IsOptional()
  status?: number;

  @ApiPropertyOptional({ example: 7, description: 'Nivel de morosidad' })
  @IsInt()
  @IsOptional()
  morosidad?: number;

  @ApiPropertyOptional({ 
    example: { creditScore: 750, accountType: 'Premium' }, 
    description: 'Datos adicionales del cliente' 
  })
  @IsObject()
  @IsOptional()
  data?: Record<string, any>;
}

/**
 * DTO principal para evaluar reglas
 */
export class EvaluateRulesDto {
  @ApiProperty({ example: 'CREDIT_CARDS', description: 'Código del sistema' })
  @IsString()
  @IsNotEmpty()
  systemCode: string;

  @ApiProperty({ example: 'CLIENT_DATA_QUERY', description: 'Código de la acción' })
  @IsString()
  @IsNotEmpty()
  actionCode: string;

  @ApiProperty({ type: UserContextDto, description: 'Contexto del usuario solicitante' })
  @IsObject()
  @IsNotEmpty()
  userContext: UserContextDto;

  @ApiProperty({ type: ClientContextDto, description: 'Contexto del cliente' })
  @IsObject()
  @IsNotEmpty()
  clientContext: ClientContextDto;
}

/**
 * DTO para el resultado de una acción
 */
export class RuleActionResultDto {
  actionType: string;
  messageId?: number;
  messageCode?: string;
  messageTitle?: string;
  messageContent?: string;
  messageType?: string;
  severity?: number;
  isBlocking: boolean;
  actionData?: any;
}

/**
 * DTO para el resultado de evaluación de una regla
 */
export class RuleEvaluationResultDto {
  ruleId: number;
  ruleCode: string;
  ruleName: string;
  matched: boolean;
  actions: RuleActionResultDto[];
  executionTimeMs: number;
}

/**
 * DTO para el resultado completo de evaluación
 */
export class EvaluationResponseDto {
  @ApiProperty({ description: 'Indica si hubo reglas que coincidieron' })
  hasMatches: boolean;

  @ApiProperty({ description: 'Número total de reglas evaluadas' })
  totalRulesEvaluated: number;

  @ApiProperty({ description: 'Número de reglas que coincidieron' })
  matchedRulesCount: number;

  @ApiProperty({ description: 'Indica si alguna acción es bloqueante' })
  hasBlockingActions: boolean;

  @ApiProperty({ type: [RuleEvaluationResultDto], description: 'Resultados por regla' })
  results: RuleEvaluationResultDto[];

  @ApiProperty({ description: 'Todas las acciones a ejecutar' })
  allActions: RuleActionResultDto[];

  @ApiProperty({ description: 'Tiempo total de ejecución en ms' })
  totalExecutionTimeMs: number;

  @ApiProperty({ description: 'Timestamp de la evaluación' })
  evaluatedAt: Date;
}
