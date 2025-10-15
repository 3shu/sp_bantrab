import { Injectable, NotFoundException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { System } from '@common/entities/system.entity';
import {
  CreateSystemDto,
  UpdateSystemDto,
} from '../dto/systems.dto';
/**
 * Servicio para administración de sistemas (CRUD)
 */
@Injectable()
export class SystemsAdminService {
  private readonly logger = new Logger(SystemsAdminService.name);

  constructor(
    @InjectRepository(System)
    private readonly systemRepository: Repository<System>,
  ) {}
  /**
   * Crear un nuevo sistema
   */
  async create(createSystemDto: CreateSystemDto, userId?: number): Promise<System> {
    this.logger.log(`Creating system: ${createSystemDto.code}`);

    // Verificar que el código no exista
    const existing = await this.systemRepository.findOne({
      where: { code: createSystemDto.code },
    });

    if (existing) {
      throw new ConflictException(`System with code ${createSystemDto.code} already exists`);
    }

    // Crear sistema
    const system = this.systemRepository.create({
      ...createSystemDto,
    });

    const savedSystem = await this.systemRepository.save(system);
    this.logger.log(`System created successfully: ${savedSystem.code}`);

    return savedSystem;
  }
  /**
   * Obtener todos los sistemas
   */
  async findAll(): Promise<System[]> {
    this.logger.log(`Fetching all systems`);
    return this.systemRepository.find({
      order: { id: 'ASC' },
    });
  }

  /**
   * Obtener un sistema por ID
   */
  async findOne(id: number): Promise<System> {
    const system = await this.systemRepository.findOne({
      where: { id },
    });

    if (!system) {
      throw new NotFoundException(`System with ID ${id} not found`);
    }

    return system;
  }

  /**
   * Actualizar un sistema
   */
  async update(
    id: number,
    updateSystemDto: UpdateSystemDto,
    userId?: number,
  ): Promise<System> {
    this.logger.log(`Updating system ID: ${id}`);

    const system = await this.findOne(id);

    // Si se cambia el código, verificar que no exista
    if (updateSystemDto.code && updateSystemDto.code !== system.code) {
      const existing = await this.systemRepository.findOne({
        where: { code: updateSystemDto.code },
      });

      if (existing) {
        throw new ConflictException(`System with code ${updateSystemDto.code} already exists`);
      }
    }

    // Actualizar sistema
    Object.assign(system, updateSystemDto);
    const updatedSystem = await this.systemRepository.save(system);

    this.logger.log(`System updated successfully: ${id}`);

    return updatedSystem;
  }

  /**
   * Eliminar un sistema
   */
  async remove(id: number): Promise<void> {
    this.logger.log(`Deleting system ID: ${id}`);

    const system = await this.findOne(id);
    await this.systemRepository.remove(system);

    this.logger.log(`System deleted successfully: ${id}`);
  }
}
