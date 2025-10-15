import { Injectable, NotFoundException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rule } from '@common/entities/rule.entity';
import { RulePrecondition } from '@common/entities/rule-precondition.entity';
import { RuleCondition } from '@common/entities/rule-condition.entity';
import { RuleAction } from '@common/entities/rule-action.entity';
import { CreateRuleDto, UpdateRuleDto } from '../dto/rule.dto';
import { System } from '@common/entities/system.entity';
import { Action } from '@common/entities/action.entity';
import { Message } from '@common/entities/message.entity';

/**
 * Servicio para administración de reglas (CRUD)
 */
@Injectable()
export class RulesAdminService {
  private readonly logger = new Logger(RulesAdminService.name);

  constructor(
    @InjectRepository(Rule)
    private readonly ruleRepository: Repository<Rule>,
    @InjectRepository(RulePrecondition)
    private readonly preconditionRepository: Repository<RulePrecondition>,
    @InjectRepository(RuleCondition)
    private readonly conditionRepository: Repository<RuleCondition>,
    @InjectRepository(RuleAction)
    private readonly ruleActionRepository: Repository<RuleAction>,
    @InjectRepository(System)
    private readonly systemRepository: Repository<System>,
    @InjectRepository(Action)
    private readonly actionRepository: Repository<Action>,
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
  ) {}

  /**
   * Crear una nueva regla completa
   */
  async create(createRuleDto: CreateRuleDto, userId?: number): Promise<Rule> {
    this.logger.log(`Creating rule: ${createRuleDto.code}`);

    // Verificar que el código no exista
    const existing = await this.ruleRepository.findOne({
      where: { code: createRuleDto.code },
    });

    if (existing) {
      throw new ConflictException(`Rule with code ${createRuleDto.code} already exists`);
    }

    // Crear regla - Excluir relaciones para evitar duplicación
    const { preconditions, conditions, ruleActions, ...ruleData } = createRuleDto;
    
    const rule = this.ruleRepository.create({
      ...ruleData,
      createdBy: 1,
    });

    const savedRule = await this.ruleRepository.save(rule);

    // Crear precondiciones
    if (preconditions && preconditions.length > 0) {
      const preconditionsToSave = preconditions.map((pc, index) =>
        this.preconditionRepository.create({
          ...pc,
          ruleId: savedRule.id,
          orderIndex: pc.orderIndex ?? index,
        }),
      );
      await this.preconditionRepository.save(preconditionsToSave);
    }

    // Crear condiciones
    if (conditions && conditions.length > 0) {
      const conditionsToSave = conditions.map((c, index) =>
        this.conditionRepository.create({
          ...c,
          ruleId: savedRule.id,
          orderIndex: c.orderIndex ?? index,
        }),
      );
      await this.conditionRepository.save(conditionsToSave);
    }

    // Crear acciones
    if (ruleActions && ruleActions.length > 0) {
      const actionsToSave = ruleActions.map((a, index) =>
        this.ruleActionRepository.create({
          ...a,
          ruleId: savedRule.id,
          orderIndex: a.orderIndex ?? index,
        }),
      );
      await this.ruleActionRepository.save(actionsToSave);
    }

    this.logger.log(`Rule created successfully: ${savedRule.code}`);

    return this.findOne(savedRule.id);
  }

  /**
   * Obtener todas las reglas
   */
  async findAll(includeInactive = false): Promise<Rule[]> {
    const where = includeInactive ? {} : { isActive: true };

    return this.ruleRepository.find({
      where,
      relations: {
        system: true,
        action: true,
        preconditions: true,
        conditions: true,
        ruleActions: {
          message: true,
        },
      },
      order: { priority: 'DESC', id: 'ASC' },
    });
  }

  /**
   * Obtener una regla por ID
   */
  async findOne(id: number): Promise<Rule> {
    const rule = await this.ruleRepository.findOne({
      where: { id },
      relations: {
        system: true,
        action: true,
        preconditions: true,
        conditions: true,
        ruleActions: {
          message: true,
        },
      },
    });

    if (!rule) {
      throw new NotFoundException(`Rule with ID ${id} not found`);
    }

    return rule;
  }

  /**
   * Obtener reglas por sistema y acción
   */
  async findBySystemAndAction(systemCode: string, actionCode: string): Promise<Rule[]> {
    return this.ruleRepository
      .createQueryBuilder('rule')
      .innerJoinAndSelect('rule.system', 'system')
      .innerJoinAndSelect('rule.action', 'action')
      .leftJoinAndSelect('rule.preconditions', 'preconditions')
      .leftJoinAndSelect('rule.conditions', 'conditions')
      .leftJoinAndSelect('rule.ruleActions', 'ruleActions')
      .leftJoinAndSelect('ruleActions.message', 'message')
      .where('system.code = :systemCode', { systemCode })
      .andWhere('action.code = :actionCode', { actionCode })
      .andWhere('rule.isActive = :isActive', { isActive: true })
      .orderBy('rule.priority', 'DESC')
      .addOrderBy('rule.id', 'ASC')
      .getMany();
  }

  /**
   * Actualizar una regla
   */
  async update(id: number, updateRuleDto: UpdateRuleDto, userId?: number): Promise<Rule> {
    this.logger.log(`Updating rule ID: ${id}`);

    const rule = await this.findOne(id);

    // Si se cambia el código, verificar que no exista
    if (updateRuleDto.code && updateRuleDto.code !== rule.code) {
      const existing = await this.ruleRepository.findOne({
        where: { code: updateRuleDto.code },
      });

      if (existing) {
        throw new ConflictException(`Rule with code ${updateRuleDto.code} already exists`);
      }
    }

    // Actualizar regla
    const { preconditions, conditions, ruleActions, ...ruleData } = updateRuleDto;
    Object.assign(rule, ruleData);
    rule.updatedBy = userId;
    await this.ruleRepository.save(rule);

    // Actualizar precondiciones si se proveen
    if (updateRuleDto.preconditions !== undefined) {
      await this.preconditionRepository.delete({ ruleId: id });

      if (updateRuleDto.preconditions.length > 0) {
        const preconditions = updateRuleDto.preconditions.map((pc, index) =>
          this.preconditionRepository.create({
            ...pc,
            ruleId: id,
            orderIndex: pc.orderIndex ?? index,
          }),
        );
        await this.preconditionRepository.save(preconditions);
      }
    }

    // Actualizar condiciones si se proveen
    if (updateRuleDto.conditions !== undefined) {
      await this.conditionRepository.delete({ ruleId: id });

      if (updateRuleDto.conditions.length > 0) {
        const conditions = updateRuleDto.conditions.map((c, index) =>
          this.conditionRepository.create({
            ...c,
            ruleId: id,
            orderIndex: c.orderIndex ?? index,
          }),
        );
        await this.conditionRepository.save(conditions);
      }
    }

    // Actualizar acciones si se proveen
    if (updateRuleDto.ruleActions !== undefined) {
      await this.ruleActionRepository.delete({ ruleId: id });

      if (updateRuleDto.ruleActions.length > 0) {
        const actions = updateRuleDto.ruleActions.map((a, index) =>
          this.ruleActionRepository.create({
            ...a,
            ruleId: id,
            orderIndex: a.orderIndex ?? index,
          }),
        );
        await this.ruleActionRepository.save(actions);
      }
    }

    this.logger.log(`Rule updated successfully: ${id}`);

    return this.findOne(id);
  }

  /**
   * Eliminar una regla (soft delete desactivando)
   */
  async remove(id: number): Promise<void> {
    this.logger.log(`Deactivating rule ID: ${id}`);

    const rule = await this.findOne(id);
    rule.isActive = false;
    await this.ruleRepository.save(rule);

    this.logger.log(`Rule deactivated successfully: ${id}`);
  }

  /**
   * Eliminar permanentemente una regla
   */
  async hardDelete(id: number): Promise<void> {
    this.logger.log(`Hard deleting rule ID: ${id}`);

    const rule = await this.findOne(id);
    await this.ruleRepository.remove(rule);

    this.logger.log(`Rule hard deleted successfully: ${id}`);
  }

  /**
   * Activar/desactivar una regla
   */
  async toggleActive(id: number): Promise<Rule> {
    const rule = await this.findOne(id);
    rule.isActive = !rule.isActive;
    await this.ruleRepository.save(rule);

    this.logger.log(`Rule ${rule.code} ${rule.isActive ? 'activated' : 'deactivated'}`);

    return this.findOne(id);
  }
}
