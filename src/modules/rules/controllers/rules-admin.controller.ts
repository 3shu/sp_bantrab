import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  Logger,
  Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { RulesAdminService } from '../services/rules-admin.service';
import { CreateRuleDto, UpdateRuleDto } from '../dto/rule.dto';
import { Rule } from '@common/entities/rule.entity';

/**
 * Controlador para administración de reglas (CRUD)
 */
@ApiTags('Rules Admin')
@Controller('rules/admin')
export class RulesAdminController {
  private readonly logger = new Logger(RulesAdminController.name);

  constructor(private readonly rulesAdminService: RulesAdminService) {}

  // ==============================================
  // RULES ENDPOINTS (Orden crítico: rutas específicas primero)
  // ==============================================

  // 1. Rutas específicas sin parámetros dinámicos
  @Get('by-system-action')
  @ApiOperation({ summary: 'Buscar reglas por sistema y acción' })
  @ApiQuery({ name: 'systemCode', required: true, type: String })
  @ApiQuery({ name: 'actionCode', required: true, type: String })
  @ApiResponse({ status: 200, description: 'Lista de reglas filtradas', type: [Rule] })
  async findBySystemAndAction(
    @Query('systemCode') systemCode: string,
    @Query('actionCode') actionCode: string,
  ): Promise<Rule[]> {
    return this.rulesAdminService.findBySystemAndAction(systemCode, actionCode);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar todas las reglas',
    description: 'Obtiene todas las reglas del sistema',
  })
  @ApiQuery({ name: 'includeInactive', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Lista de reglas', type: [Rule] })
  async findAll(@Query('includeInactive') includeInactive?: boolean): Promise<Rule[]> {
    return this.rulesAdminService.findAll(includeInactive === true);
  }

  @Post()
  @ApiOperation({
    summary: 'Crear nueva regla',
    description: 'Crea una nueva regla con todas sus condiciones y acciones',
  })
  @ApiResponse({ status: 201, description: 'Regla creada exitosamente', type: Rule })
  @ApiResponse({ status: 409, description: 'El código de regla ya existe' })
  async create(@Body() createRuleDto: CreateRuleDto): Promise<Rule> {
    this.logger.log(`Creating rule: ${createRuleDto.code}`);
    return this.rulesAdminService.create(createRuleDto);
  }

  // 2. Rutas con parámetros dinámicos específicos (más específicas primero)
  @Patch(':id/toggle')
  @ApiOperation({
    summary: 'Activar/Desactivar regla',
    description: 'Alterna el estado activo de una regla',
  })
  @ApiResponse({ status: 200, description: 'Estado de regla actualizado', type: Rule })
  @ApiResponse({ status: 404, description: 'Regla no encontrada' })
  async toggleActive(@Param('id', ParseIntPipe) id: number): Promise<Rule> {
    this.logger.log(`Toggling active status for rule ID: ${id}`);
    return this.rulesAdminService.toggleActive(id);
  }

  @Delete(':id/hard')
  @ApiOperation({
    summary: 'Eliminar regla permanentemente',
    description: 'Elimina una regla de forma permanente',
  })
  @ApiResponse({ status: 200, description: 'Regla eliminada exitosamente' })
  @ApiResponse({ status: 404, description: 'Regla no encontrada' })
  async hardDelete(@Param('id', ParseIntPipe) id: number): Promise<void> {
    this.logger.log(`Hard deleting rule ID: ${id}`);
    return this.rulesAdminService.hardDelete(id);
  }

  // 3. Rutas con parámetros dinámicos genéricos (al final)
  @Get(':id')
  @ApiOperation({
    summary: 'Obtener regla por ID',
    description: 'Obtiene una regla específica con todas sus relaciones',
  })
  @ApiResponse({ status: 200, description: 'Regla encontrada', type: Rule })
  @ApiResponse({ status: 404, description: 'Regla no encontrada' })
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Rule> {
    return this.rulesAdminService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar regla', description: 'Actualiza una regla existente' })
  @ApiResponse({ status: 200, description: 'Regla actualizada exitosamente', type: Rule })
  @ApiResponse({ status: 404, description: 'Regla no encontrada' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRuleDto: UpdateRuleDto,
  ): Promise<Rule> {
    this.logger.log(`Updating rule ID: ${id}`);
    return this.rulesAdminService.update(id, updateRuleDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Desactivar regla', description: 'Desactiva una regla (soft delete)' })
  @ApiResponse({ status: 200, description: 'Regla desactivada exitosamente' })
  @ApiResponse({ status: 404, description: 'Regla no encontrada' })
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    this.logger.log(`Deactivating rule ID: ${id}`);
    return this.rulesAdminService.remove(id);
  }
}
