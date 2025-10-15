import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, Index } from 'typeorm';
import { RuleAction } from './rule-action.entity';

export enum MessageType {
  INFO = 'INFO',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  SUCCESS = 'SUCCESS',
}

@Entity('messages')
@Index('idx_code', ['code'])
@Index('idx_message_type', ['messageType'])
@Index('idx_is_active', ['isActive'])
export class Message {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true, comment: 'Código único del mensaje' })
  code: string;

  @Column({ type: 'varchar', length: 200, comment: 'Título del mensaje' })
  title: string;

  @Column({ type: 'text', comment: 'Contenido del mensaje' })
  content: string;

  @Column({ 
    type: 'enum', 
    enum: MessageType, 
    default: MessageType.INFO,
    name: 'message_type',
    comment: 'Tipo de mensaje' 
  })
  messageType: MessageType;

  @Column({ type: 'tinyint', unsigned: true, default: 1, comment: 'Nivel de severidad (1-5)' })
  severity: number;

  @Column({ type: 'boolean', default: true, name: 'is_active', comment: 'Estado activo/inactivo' })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => RuleAction, ruleAction => ruleAction.message)
  ruleActions: RuleAction[];
}
