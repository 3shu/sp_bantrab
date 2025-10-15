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
import { SystemsAdminService } from '../services/systems.service';
import {
  CreateSystemDto,
  UpdateSystemDto,
} from '../dto/systems.dto';
import { System } from '@common/entities/system.entity';

/**
 * Controlador para administración de sistemas (CRUD)
 */
@ApiTags('Systems Admin')
@Controller('rules/admin')
export class SystemsAdminController {
  private readonly logger = new Logger(SystemsAdminController.name);

  constructor(private readonly systemsAdminService: SystemsAdminService) {}

  // ==============================================
  // SYSTEMS ENDPOINTS (Rutas específicas primero)
  // ==============================================

  @Post('systems')
  @ApiOperation({ summary: 'Crear nuevo sistema', description: 'Crea un nuevo sistema' })
  @ApiResponse({ status: 201, description: 'Sistema creado exitosamente', type: System })
  @ApiResponse({ status: 409, description: 'El código del sistema ya existe' })
  async createSystem(@Body() createSystemDto: CreateSystemDto): Promise<System> {
    this.logger.log(`Creating system: ${createSystemDto.code}`);
    return this.systemsAdminService.create(createSystemDto);
  }
  @Get('systems')
  @ApiOperation({
    summary: 'Listar todos los sistemas',
    description: 'Obtiene todos los sistemas del sistema',
  })
  @ApiResponse({ status: 200, description: 'Lista de sistemas', type: [System] })
  async findAll(): Promise<System[]> {
    return this.systemsAdminService.findAll();
  }
  @Get('systems/:id')
  @ApiOperation({ summary: 'Obtener sistema por ID', description: 'Obtiene un sistema específico' })
  @ApiResponse({ status: 200, description: 'Sistema encontrado', type: System })
  @ApiResponse({ status: 404, description: 'Sistema no encontrado' })
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<System> {
    return this.systemsAdminService.findOne(id);
  }
  @Put('systems/:id')
  @ApiOperation({ summary: 'Actualizar sistema', description: 'Actualiza un sistema existente' })
  @ApiResponse({ status: 200, description: 'Sistema actualizado exitosamente', type: System })
  @ApiResponse({ status: 404, description: 'Sistema no encontrado' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSystemDto: UpdateSystemDto,
  ): Promise<System> {
    this.logger.log(`Updating system ID: ${id}`);
    return this.systemsAdminService.update(id, updateSystemDto);
  }
  @Delete('systems/:id')
  @ApiOperation({ summary: 'Eliminar sistema', description: 'Elimina un sistema existente' })
  @ApiResponse({ status: 200, description: 'Sistema eliminado exitosamente' })
  @ApiResponse({ status: 404, description: 'Sistema no encontrado' })
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    this.logger.log(`Deleting system ID: ${id}`);
    return this.systemsAdminService.remove(id);
  }
}
