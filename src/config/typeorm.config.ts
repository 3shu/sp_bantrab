import { DataSource, DataSourceOptions } from 'typeorm';
import { ConfigService } from '@nestjs/config';

// Entities
import { System } from '@common/entities/system.entity';
import { Action } from '@common/entities/action.entity';
import { Message } from '@common/entities/message.entity';
import { Rule } from '@common/entities/rule.entity';
import { RulePrecondition } from '@common/entities/rule-precondition.entity';
import { RuleCondition } from '@common/entities/rule-condition.entity';
import { RuleAction } from '@common/entities/rule-action.entity';

export const getTypeOrmConfig = (configService: ConfigService): DataSourceOptions => ({
  type: 'mysql',
  host: configService.get('DB_HOST', 'localhost'),
  port: configService.get('DB_PORT', 3306),
  username: configService.get('DB_USERNAME', 'root'),
  password: configService.get('DB_PASSWORD', ''),
  database: configService.get('DB_DATABASE', 'bantrab_rules_engine'),
  entities: [
    System,
    Action,
    Message,
    Rule,
    RulePrecondition,
    RuleCondition,
    RuleAction,
  ],
  synchronize: configService.get('DB_SYNCHRONIZE', 'false') === 'true',
  logging: configService.get('DB_LOGGING', 'false') === 'true',
  timezone: '+00:00',
  charset: 'utf8mb4',
});

// For migrations (if needed)
export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'bantrab_rules_engine',
  entities: [
    System,
    Action,
    Message,
    Rule,
    RulePrecondition,
    RuleCondition,
    RuleAction,
  ],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
  logging: false,
});
