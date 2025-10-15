import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entities
import { System } from '@common/entities/system.entity';
import { Action } from '@common/entities/action.entity';
import { Message } from '@common/entities/message.entity';
import { Rule } from '@common/entities/rule.entity';
import { RulePrecondition } from '@common/entities/rule-precondition.entity';
import { RuleCondition } from '@common/entities/rule-condition.entity';
import { RuleAction } from '@common/entities/rule-action.entity';

// Services
import { RulesEngineService } from '@modules/rules/services/rules-engine.service';
import { RulesAdminService } from '@modules/rules/services/rules-admin.service';
import { ConditionEvaluatorService } from '@modules/rules/services/condition-evaluator.service';

// Controllers
import { RulesEngineController } from '@modules/rules/controllers/rules-engine.controller';
import { RulesAdminController } from '@modules/rules/controllers/rules-admin.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Rule,
      RulePrecondition,
      RuleCondition,
      RuleAction,
      System,
      Action,
      Message,
    ]),
  ],
  controllers: [
    RulesEngineController,
    RulesAdminController,
  ],
  providers: [
    RulesEngineService,
    RulesAdminService,
    ConditionEvaluatorService,
  ],
  exports: [
    RulesEngineService,
    RulesAdminService,
    TypeOrmModule,
  ],
})
export class RulesModule {}
