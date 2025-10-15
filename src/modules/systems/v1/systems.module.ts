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
import { SystemsAdminService } from './services/systems.service';

// Controllers
import { SystemsAdminController } from './controllers/systems.controller';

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
  controllers: [SystemsAdminController],
  providers: [SystemsAdminService],
  exports: [SystemsAdminService, TypeOrmModule],
})
export class SystemsModule {}
