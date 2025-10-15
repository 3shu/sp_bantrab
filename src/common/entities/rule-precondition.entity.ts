import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Rule } from './rule.entity';

export enum PreconditionType {
  ROLE = 'ROLE',
  USER_ATTRIBUTE = 'USER_ATTRIBUTE',
  PERMISSION = 'PERMISSION',
}

export enum PreconditionOperator {
  EQUALS = 'EQUALS',
  NOT_EQUALS = 'NOT_EQUALS',
  IN = 'IN',
  NOT_IN = 'NOT_IN',
  GREATER_THAN = 'GREATER_THAN',
  GREATER_THAN_OR_EQUAL = 'GREATER_THAN_OR_EQUAL',
  LESS_THAN = 'LESS_THAN',
  LESS_THAN_OR_EQUAL = 'LESS_THAN_OR_EQUAL',
  CONTAINS = 'CONTAINS',
}

export enum LogicalOperator {
  AND = 'AND',
  OR = 'OR',
}

@Entity('rule_preconditions')
@Index('idx_rule_id', ['ruleId'])
@Index('idx_order', ['ruleId', 'orderIndex'])
export class RulePrecondition {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ type: 'int', unsigned: true, name: 'rule_id', comment: 'Regla a la que pertenece' })
  ruleId: number;

  @Column({ 
    type: 'enum', 
    enum: PreconditionType, 
    default: PreconditionType.ROLE,
    name: 'condition_type',
    comment: 'Tipo de precondición' 
  })
  conditionType: PreconditionType;

  @Column({ type: 'varchar', length: 50, name: 'field_name', comment: 'Nombre del campo a evaluar (ej: role_id)' })
  fieldName: string;

  @Column({ 
    type: 'enum', 
    enum: PreconditionOperator,
    comment: 'Operador de comparación' 
  })
  operator: PreconditionOperator;

  @Column({ type: 'text', name: 'field_value', comment: 'Valor(es) a comparar (JSON para arrays)' })
  fieldValue: string;

  @Column({ 
    type: 'enum', 
    enum: LogicalOperator,
    default: LogicalOperator.AND,
    name: 'logical_operator',
    comment: 'Operador lógico con la siguiente condición' 
  })
  logicalOperator: LogicalOperator;

  @Column({ type: 'int', default: 0, name: 'order_index', comment: 'Orden de evaluación' })
  orderIndex: number;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => Rule, (rule) => rule.preconditions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'rule_id' })
  rule: Rule;
}
