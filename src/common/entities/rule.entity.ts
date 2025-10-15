import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany, Index } from 'typeorm';
import { System } from './system.entity';
import { Action } from './action.entity';
import { RulePrecondition } from './rule-precondition.entity';
import { RuleCondition } from './rule-condition.entity';
import { RuleAction } from './rule-action.entity';

@Entity('rules')
@Index('idx_system_action', ['systemId', 'actionId'])
@Index('idx_is_active', ['isActive'])
// @Index('idx_priority', ['priority'], { synchronize: false }) // DESC in migration
@Index('idx_valid_dates', ['validFrom', 'validUntil'])
export class Rule {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true, comment: 'Código único de la regla' })
  code: string;

  @Column({ type: 'varchar', length: 200, comment: 'Nombre descriptivo de la regla' })
  name: string;

  @Column({ type: 'text', nullable: true, comment: 'Descripción detallada de la regla' })
  description: string;

  @Column({ type: 'int', unsigned: true, name: 'system_id', comment: 'Sistema al que aplica' })
  systemId: number;

  @Column({ type: 'int', unsigned: true, name: 'action_id', comment: 'Acción a la que aplica' })
  actionId: number;

  @Column({ type: 'int', default: 0, comment: 'Prioridad de ejecución (mayor = más prioritario)' })
  priority: number;

  @Column({ type: 'boolean', default: true, name: 'is_active', comment: 'Estado activo/inactivo' })
  isActive: boolean;

  @Column({ type: 'timestamp', nullable: true, name: 'valid_from', comment: 'Fecha desde la cual la regla es válida' })
  validFrom: Date;

  @Column({ type: 'timestamp', nullable: true, name: 'valid_until', comment: 'Fecha hasta la cual la regla es válida' })
  validUntil: Date;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt: Date;

  @Column({ type: 'int', unsigned: true, nullable: true, name: 'created_by', comment: 'Usuario que creó la regla' })
  createdBy: number;

  @Column({ type: 'int', unsigned: true, nullable: true, name: 'updated_by', comment: 'Usuario que actualizó la regla' })
  updatedBy: number;

  @ManyToOne(() => System, (system) => system.rules, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'system_id' })
  system: System;

  @ManyToOne(() => Action, (action) => action.rules, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'action_id' })
  action: Action;

  @OneToMany(() => RulePrecondition, (precondition) => precondition.rule, { cascade: true })
  preconditions: RulePrecondition[];

  @OneToMany(() => RuleCondition, (condition) => condition.rule, { cascade: true })
  conditions: RuleCondition[];

  @OneToMany(() => RuleAction, (ruleAction) => ruleAction.rule, { cascade: true })
  ruleActions: RuleAction[];
}
