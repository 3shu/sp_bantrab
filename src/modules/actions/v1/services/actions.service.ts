import { Injectable, NotFoundException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Action } from '@common/entities/action.entity';
import {
  CreateActionDto,
  UpdateActionDto,
} from '@modules/actions/v1/dto/actions.dto';
/**
 * Servicio para administración de acciones (CRUD)
 */
@Injectable()
export class ActionsAdminService {
  private readonly logger = new Logger(ActionsAdminService.name);

  constructor(
    @InjectRepository(Action)
    private readonly actionRepository: Repository<Action>,
  ) {}
  /**
   * Crear una nueva acción
   */
  async create(createActionDto: CreateActionDto, userId?: number): Promise<Action> {
    this.logger.log(`Creating action: ${createActionDto.code}`);

    // Verificar que el código no exista
    const existing = await this.actionRepository.findOne({
      where: { code: createActionDto.code },
    });

    if (existing) {
      throw new ConflictException(`Action with code ${createActionDto.code} already exists`);
    }

    // Crear acción
    const action = this.actionRepository.create({
      ...createActionDto,
    });

    const savedAction = await this.actionRepository.save(action);
    this.logger.log(`Action created successfully: ${savedAction.code}`);

    return savedAction;
  }
  /**
   * Obtener todos los sistemas
   */
  async findAll(): Promise<Action[]> {
    this.logger.log(`Fetching all actions`);
    return this.actionRepository.find({
      order: { id: 'ASC' },
    });
  }

  /**
   * Obtener una acción por ID
   */
  async findOne(id: number): Promise<Action> {
    const action = await this.actionRepository.findOne({
      where: { id },
    });

    if (!action) {
      throw new NotFoundException(`Action with ID ${id} not found`);
    }

    return action;
  }

  /**
   * Actualizar una acción
   */
  async update(
    id: number,
    updateActionDto: UpdateActionDto,
    userId?: number,
  ): Promise<Action> {
    this.logger.log(`Updating action ID: ${id}`);

    const action = await this.findOne(id);

    // Si se cambia el código, verificar que no exista
    if (updateActionDto.code && updateActionDto.code !== action.code) {
      const existing = await this.actionRepository.findOne({
        where: { code: updateActionDto.code },
      });

      if (existing) {
        throw new ConflictException(`Action with code ${updateActionDto.code} already exists`);
      }
    }

    // Actualizar acción
    Object.assign(action, updateActionDto);
    const updatedAction = await this.actionRepository.save(action);

    this.logger.log(`Action updated successfully: ${id}`);

    return updatedAction;
  }

  /**
   * Eliminar una acción
   */
  async remove(id: number): Promise<void> {
    this.logger.log(`Deleting action ID: ${id}`);

    const action = await this.findOne(id);
    await this.actionRepository.remove(action);

    this.logger.log(`Action deleted successfully: ${id}`);
  }
}
