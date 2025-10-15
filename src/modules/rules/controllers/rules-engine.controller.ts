import { Controller, Get, Post, Body, Param, ParseIntPipe, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RulesEngineService } from '../services/rules-engine.service';
import { EvaluateRulesDto, EvaluationResponseDto } from '../dto/evaluation.dto';

/**
 * Controlador para evaluación de reglas
 */
@ApiTags('Rules Engine')
@Controller('rules/evaluate')
export class RulesEngineController {
  private readonly logger = new Logger(RulesEngineController.name);

  constructor(private readonly rulesEngineService: RulesEngineService) {}

  @Post()
  @ApiOperation({ 
    summary: 'Evaluar reglas', 
    description: 'Evalúa todas las reglas aplicables para un contexto dado y retorna las acciones correspondientes' 
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Evaluación completada exitosamente',
    type: EvaluationResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Sistema o acción no encontrada' })
  async evaluate(@Body() dto: EvaluateRulesDto): Promise<EvaluationResponseDto> {
    this.logger.log(`Received evaluation request: ${dto.systemCode} - ${dto.actionCode}`);
    return this.rulesEngineService.evaluateRules(dto);
  }

  @Get('statistics')
  @ApiOperation({ 
    summary: 'Obtener estadísticas', 
    description: 'Retorna estadísticas del motor de reglas' 
  })
  @ApiResponse({ status: 200, description: 'Estadísticas obtenidas exitosamente' })
  async getStatistics() {
    return this.rulesEngineService.getStatistics();
  }
}
