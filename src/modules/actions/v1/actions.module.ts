import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entities - Importar desde @common/entities para evitar duplicación
import { System } from '@common/entities/system.entity';
import { Action } from '@common/entities/action.entity';
import { Message } from '@common/entities/message.entity';
import { Rule } from '@common/entities/rule.entity';
import { RulePrecondition } from '@common/entities/rule-precondition.entity';
import { RuleCondition } from '@common/entities/rule-condition.entity';
import { RuleAction } from '@common/entities/rule-action.entity';

// Services
import { ActionsAdminService } from '@modules/actions/v1/services/actions.service';

// Controllers
import { ActionsAdminController } from '@modules/actions/v1/controllers/actions.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      System,
      Action,
      Message,
      Rule,
      RulePrecondition,
      RuleCondition,
      RuleAction,
    ]),
  ],
  controllers: [ActionsAdminController],
  providers: [ActionsAdminService],
  exports: [ActionsAdminService, TypeOrmModule],
})
export class ActionsModule {}
