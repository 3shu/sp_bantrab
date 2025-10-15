import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Rule } from './rule.entity';
import { Message } from './message.entity';

export enum ActionType {
  SHOW_MESSAGE = 'SHOW_MESSAGE',
  BLOCK_ACTION = 'BLOCK_ACTION',
  LOG_EVENT = 'LOG_EVENT',
  SEND_NOTIFICATION = 'SEND_NOTIFICATION',
  CUSTOM = 'CUSTOM',
}

@Entity('rule_actions')
@Index('idx_rule_id', ['ruleId'])
@Index('idx_order', ['ruleId', 'orderIndex'])
export class RuleAction {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ type: 'int', unsigned: true, name: 'rule_id', comment: 'Regla a la que pertenece' })
  ruleId: number;

  @Column({ 
    type: 'enum', 
    enum: ActionType,
    default: ActionType.SHOW_MESSAGE,
    name: 'action_type',
    comment: 'Tipo de acción' 
  })
  actionType: ActionType;

  @Column({ type: 'int', unsigned: true, nullable: true, name: 'message_id', comment: 'Mensaje a mostrar' })
  messageId: number;

  @Column({ type: 'json', nullable: true, name: 'action_data', comment: 'Datos adicionales de la acción' })
  actionData: any;

  @Column({ type: 'int', default: 0, name: 'order_index', comment: 'Orden de ejecución' })
  orderIndex: number;

  @Column({ type: 'boolean', default: false, name: 'is_blocking', comment: 'Si debe bloquear el flujo' })
  isBlocking: boolean;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => Rule, (rule) => rule.ruleActions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'rule_id' })
  rule: Rule;

  @ManyToOne(() => Message, (message) => message.ruleActions, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'message_id' })
  message: Message;
}
