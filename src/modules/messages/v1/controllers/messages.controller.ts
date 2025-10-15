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
import { MessagesAdminService } from '@modules/messages/v1/services/messages.service';
import {
  CreateMessageDto,
  UpdateMessageDto,
} from '@modules/messages/v1/dto/messages.dto';
import { Message } from '@common/entities/message.entity';

/**
 * Controlador para administración de mensajes (CRUD)
 */
@ApiTags('Messages Admin')
@Controller('messages/admin')
export class MessagesAdminController {
  private readonly logger = new Logger(MessagesAdminController.name);

  constructor(private readonly messagesAdminService: MessagesAdminService) {}

  // ==============================================
    // MESSAGES ENDPOINTS
    // ==============================================
    @Post('messages')
    @ApiOperation({ summary: 'Crear nuevo mensaje', description: 'Crea un nuevo mensaje' })
    @ApiResponse({ status: 201, description: 'Mensaje creado exitosamente', type: Message })
    @ApiResponse({ status: 409, description: 'El código del mensaje ya existe' })
    async create(@Body() createMessageDto: CreateMessageDto): Promise<Message> {
      this.logger.log(`Creating message: ${createMessageDto.code}`);
      return this.messagesAdminService.create(createMessageDto);
    }
    @Get('messages')
    @ApiOperation({ summary: 'Listar todos los mensajes', description: 'Obtiene todos los mensajes del sistema' })
    @ApiResponse({ status: 200, description: 'Lista de mensajes', type: [Message] })
    async findAll(): Promise<Message[]> {
      return this.messagesAdminService.findAll();
    }
    @Get('messages/:id')
    @ApiOperation({ summary: 'Obtener mensaje por ID', description: 'Obtiene un mensaje específico' })
    @ApiResponse({ status: 200, description: 'Mensaje encontrado', type: Message })
    @ApiResponse({ status: 404, description: 'Mensaje no encontrado' })
    async findOne(@Param('id', ParseIntPipe) id: number): Promise<Message> {
      return this.messagesAdminService.findOne(id);
    }
    @Put('messages/:id')
    @ApiOperation({ summary: 'Actualizar mensaje', description: 'Actualiza un mensaje existente' })
    @ApiResponse({ status: 200, description: 'Mensaje actualizado exitosamente', type: Message })
    @ApiResponse({ status: 404, description: 'Mensaje no encontrado' })
    async update(
      @Param('id', ParseIntPipe) id: number,
      @Body() updateMessageDto: UpdateMessageDto,
    ): Promise<Message> {
      this.logger.log(`Updating message ID: ${id}`);
      return this.messagesAdminService.update(id, updateMessageDto);
    }
    @Delete('messages/:id')
    @ApiOperation({ summary: 'Eliminar mensaje', description: 'Elimina un mensaje existente' })
    @ApiResponse({ status: 200, description: 'Mensaje eliminado exitosamente' })
    @ApiResponse({ status: 404, description: 'Mensaje no encontrado' })
    async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
      this.logger.log(`Removing message ID: ${id}`);
      return this.messagesAdminService.remove(id);
    }
}
