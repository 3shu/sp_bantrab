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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ActionsAdminService } from '@modules/actions/v1/services/actions.service';
import { CreateActionDto, UpdateActionDto } from '@modules/actions/v1/dto/actions.dto';
import { Action } from '@common/entities/action.entity';

/**
 * Controlador para administración de acciones (CRUD)
 */
@ApiTags('Actions Admin')
@Controller('rules/admin')
export class ActionsAdminController {
  private readonly logger = new Logger(ActionsAdminController.name);

  constructor(private readonly actionsAdminService: ActionsAdminService) {}

  // ==============================================
  // ACTIONS ENDPOINTS
  // ==============================================

  @Post('actions')
  @ApiOperation({ summary: 'Crear nueva acción', description: 'Crea una nueva acción' })
  @ApiResponse({ status: 201, description: 'Acción creada exitosamente', type: Action })
  @ApiResponse({ status: 409, description: 'El código de la acción ya existe para el sistema' })
  async create(@Body() createActionDto: CreateActionDto): Promise<Action> {
    this.logger.log(`Creating action: ${createActionDto.code}`);
    return this.actionsAdminService.create(createActionDto);
  }
  @Get('actions')
  @ApiOperation({
    summary: 'Listar todas las acciones',
    description: 'Obtiene todas las acciones del sistema',
  })
  @ApiResponse({ status: 200, description: 'Lista de acciones', type: [Action] })
  async findAll(): Promise<Action[]> {
    return this.actionsAdminService.findAll();
  }
  @Get('actions/:id')
  @ApiOperation({ summary: 'Obtener acción por ID', description: 'Obtiene una acción específica' })
  @ApiResponse({ status: 200, description: 'Acción encontrada', type: Action })
  @ApiResponse({ status: 404, description: 'Acción no encontrada' })
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Action> {
    return this.actionsAdminService.findOne(id);
  }
  @Put('actions/:id')
  @ApiOperation({ summary: 'Actualizar acción', description: 'Actualiza una acción existente' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateActionDto: UpdateActionDto,
  ): Promise<Action> {
    this.logger.log(`Updating action ID: ${id}`);
    return this.actionsAdminService.update(id, updateActionDto);
  }
  @Delete('actions/:id')
  @ApiOperation({ summary: 'Eliminar acción', description: 'Elimina una acción existente' })
  @ApiResponse({ status: 200, description: 'Acción eliminada exitosamente' })
  @ApiResponse({ status: 404, description: 'Acción no encontrada' })
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    this.logger.log(`Deleting action ID: ${id}`);
    return this.actionsAdminService.remove(id);
  }
}
