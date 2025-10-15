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
import { MessagesAdminService } from '@modules/messages/v1/services/messages.service';

// Controllers
import { MessagesAdminController } from '@modules/messages/v1/controllers/messages.controller';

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
  controllers: [MessagesAdminController],
  providers: [MessagesAdminService],
  exports: [MessagesAdminService, TypeOrmModule],
})
export class MessagesModule {}
