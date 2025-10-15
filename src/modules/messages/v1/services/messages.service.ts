import { Injectable, NotFoundException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from '@common/entities/message.entity';
import { CreateMessageDto, UpdateMessageDto } from '@modules/messages/v1/dto/messages.dto';
/**
 * Servicio para administración de mensajes (CRUD)
 */
@Injectable()
export class MessagesAdminService {
  private readonly logger = new Logger(MessagesAdminService.name);

  constructor(
    @InjectRepository(Message)
    private readonly messagesRepository: Repository<Message>,
  ) {}
  /**
   * Crear un nuevo mensaje
   */
  async create(createMessageDto: CreateMessageDto, userId?: number): Promise<Message> {
    this.logger.log(`Creating message: ${createMessageDto.code}`);

    // Verificar que el código no exista
    const existing = await this.messagesRepository.findOne({
      where: { code: createMessageDto.code },
    });

    if (existing) {
      throw new ConflictException(`Message with code ${createMessageDto.code} already exists`);
    }

    // Crear mensaje
    const message = this.messagesRepository.create({
      ...createMessageDto,
    });

    const savedMessage = await this.messagesRepository.save(message);
    this.logger.log(`Message created successfully: ${savedMessage.code}`);

    return savedMessage;
  }
  /**
   * Obtener todos los mensajes
   */
  async findAll(): Promise<Message[]> {
    this.logger.log(`Fetching all messages`);
    return this.messagesRepository.find({
      order: { id: 'ASC' },
    });
  }

  /**
   * Obtener un mensaje por ID
   */
  async findOne(id: number): Promise<Message> {
    const message = await this.messagesRepository.findOne({
      where: { id },
    });

    if (!message) {
      throw new NotFoundException(`Message with ID ${id} not found`);
    }

    return message;
  }

  /**
   * Actualizar un mensaje
   */
  async update(
    id: number,
    updateMessageDto: UpdateMessageDto,
    userId?: number,
  ): Promise<Message> {
    this.logger.log(`Updating message ID: ${id}`);

    const message = await this.findOne(id);

    // Si se cambia el código, verificar que no exista
    if (updateMessageDto.code && updateMessageDto.code !== message.code) {
      const existing = await this.messagesRepository.findOne({
        where: { code: updateMessageDto.code },
      });

      if (existing) {
        throw new ConflictException(`Message with code ${updateMessageDto.code} already exists`);
      }
    }

    // Actualizar mensaje
    Object.assign(message, updateMessageDto);
    const updatedMessage = await this.messagesRepository.save(message);

    this.logger.log(`Message updated successfully: ${id}`);

    return updatedMessage;
  }

  /**
   * Eliminar un mensaje
   */
  async remove(id: number): Promise<void> {
    this.logger.log(`Deleting message ID: ${id}`);

    const message = await this.findOne(id);
    await this.messagesRepository.remove(message);

    this.logger.log(`Message deleted successfully: ${id}`);
  }
}
