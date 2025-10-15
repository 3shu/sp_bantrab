import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rule } from '@common/entities/rule.entity';
import { System } from '@common/entities/system.entity';
import { Action } from '@common/entities/action.entity';
import { ConditionEvaluatorService } from '@modules/rules/services/condition-evaluator.service';
import {
  EvaluateRulesDto,
  EvaluationResponseDto,
  RuleEvaluationResultDto,
  RuleActionResultDto,
} from '@modules/rules/dto/evaluation.dto';

/**
 * Motor de evaluación de reglas
 * Orquesta la evaluación de reglas y retorna las acciones aplicables
 */
@Injectable()
export class RulesEngineService {
  private readonly logger = new Logger(RulesEngineService.name);

  constructor(
    @InjectRepository(Rule)
    private readonly ruleRepository: Repository<Rule>,
    @InjectRepository(System)
    private readonly systemRepository: Repository<System>,
    @InjectRepository(Action)
    private readonly actionRepository: Repository<Action>,
    private readonly conditionEvaluator: ConditionEvaluatorService,
  ) {}

  /**
   * Evalúa todas las reglas aplicables para un contexto dado
   */
  async evaluateRules(dto: EvaluateRulesDto): Promise<EvaluationResponseDto> {
    const startTime = Date.now();

    this.logger.log(
      `Starting rule evaluation for System: ${dto.systemCode}, Action: ${dto.actionCode}`
    );

    // 1. Obtener sistema y acción
    const system = await this.systemRepository.findOne({
      where: { code: dto.systemCode, isActive: true },
    });

    if (!system) {
      throw new NotFoundException(`System with code ${dto.systemCode} not found or inactive`);
    }

    const action = await this.actionRepository.findOne({
      where: { code: dto.actionCode, systemId: system.id, isActive: true },
    });

    if (!action) {
      throw new NotFoundException(
        `Action with code ${dto.actionCode} not found or inactive for system ${dto.systemCode}`
      );
    }

    // 2. Obtener reglas aplicables
    const rules = await this.getApplicableRules(system.id, action.id);

    this.logger.log(`Found ${rules.length} applicable rules`);

    // 3. Evaluar cada regla
    const results: RuleEvaluationResultDto[] = [];
    const allActions: RuleActionResultDto[] = [];
    let hasBlockingActions = false;

    for (const rule of rules) {
      const ruleStartTime = Date.now();

      // Evaluar precondiciones (basadas en usuario)
      const preconditionsMatch = this.conditionEvaluator.evaluatePreconditions(
        rule.preconditions,
        dto.userContext
      );

      if (!preconditionsMatch) {
        this.logger.debug(`Rule ${rule.code} - Preconditions not met`);
        results.push({
          ruleId: rule.id,
          ruleCode: rule.code,
          ruleName: rule.name,
          matched: false,
          actions: [],
          executionTimeMs: Date.now() - ruleStartTime,
        });
        continue;
      }

      // Evaluar condiciones (basadas en cliente)
      const conditionsMatch = this.conditionEvaluator.evaluateConditions(
        rule.conditions,
        dto.clientContext
      );

      if (!conditionsMatch) {
        this.logger.debug(`Rule ${rule.code} - Conditions not met`);
        results.push({
          ruleId: rule.id,
          ruleCode: rule.code,
          ruleName: rule.name,
          matched: false,
          actions: [],
          executionTimeMs: Date.now() - ruleStartTime,
        });
        continue;
      }

      // Regla coincide, preparar acciones
      this.logger.log(`Rule ${rule.code} matched!`);

      const ruleActions = this.prepareRuleActions(rule);
      
      if (ruleActions.some(a => a.isBlocking)) {
        hasBlockingActions = true;
      }

      allActions.push(...ruleActions);

      results.push({
        ruleId: rule.id,
        ruleCode: rule.code,
        ruleName: rule.name,
        matched: true,
        actions: ruleActions,
        executionTimeMs: Date.now() - ruleStartTime,
      });
    }

    const matchedRulesCount = results.filter(r => r.matched).length;
    const totalExecutionTimeMs = Date.now() - startTime;

    this.logger.log(
      `Evaluation completed. Matched: ${matchedRulesCount}/${rules.length} rules in ${totalExecutionTimeMs}ms`
    );

    // 4. Retornar resultado
    return {
      hasMatches: matchedRulesCount > 0,
      totalRulesEvaluated: rules.length,
      matchedRulesCount,
      hasBlockingActions,
      results,
      allActions,
      totalExecutionTimeMs,
      evaluatedAt: new Date(),
    };
  }

  /**
   * Obtiene reglas aplicables ordenadas por prioridad
   */
  private async getApplicableRules(systemId: number, actionId: number): Promise<Rule[]> {
    const now = new Date();

    return this.ruleRepository.find({
      where: {
        systemId,
        actionId,
        isActive: true,
      },
      relations: ['preconditions', 'conditions', 'ruleActions', 'ruleActions.message'],
      order: {
        priority: 'DESC',
        id: 'ASC',
      },
    });
  }

  /**
   * Prepara las acciones de una regla para su ejecución
   */
  private prepareRuleActions(rule: Rule): RuleActionResultDto[] {
    if (!rule.ruleActions || rule.ruleActions.length === 0) {
      return [];
    }

    // Ordenar acciones por orderIndex
    const sortedActions = [...rule.ruleActions].sort((a, b) => a.orderIndex - b.orderIndex);

    return sortedActions.map(action => ({
      actionType: action.actionType,
      messageId: action.messageId,
      messageCode: action.message?.code,
      messageTitle: action.message?.title,
      messageContent: action.message?.content,
      messageType: action.message?.messageType,
      severity: action.message?.severity,
      isBlocking: action.isBlocking,
      actionData: action.actionData,
    }));
  }

  /**
   * Obtiene estadísticas del motor de reglas
   */
  async getStatistics() {
    const [totalRules, activeRules, totalSystems, totalActions] = await Promise.all([
      this.ruleRepository.count(),
      this.ruleRepository.count({ where: { isActive: true } }),
      this.systemRepository.count({ where: { isActive: true } }),
      this.actionRepository.count({ where: { isActive: true } }),
    ]);

    return {
      totalRules,
      activeRules,
      inactiveRules: totalRules - activeRules,
      totalSystems,
      totalActions,
    };
  }
}
