import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SystemsModule } from "@modules/systems/v1/systems.module";
import { ActionsModule } from "@modules/actions/v1/actions.module";
import { MessagesModule } from "@modules/messages/v1/messages.module";

import { RulesModule } from '@modules/rules/rules.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Database
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 3306),
        username: configService.get<string>('DB_USERNAME', 'root'),
        password: configService.get<string>('DB_PASSWORD', ''),
        database: configService.get<string>('DB_DATABASE', 'bantrab_rules_engine'),
        autoLoadEntities: true,
        synchronize: configService.get<string>('DB_SYNCHRONIZE', 'false') === 'true',
        logging: configService.get<string>('DB_LOGGING', 'false') === 'true',
        timezone: '+00:00',
        charset: 'utf8mb4',
      }),
    }),

    // Modules
    SystemsModule,
    ActionsModule,
    MessagesModule,
    RulesModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
