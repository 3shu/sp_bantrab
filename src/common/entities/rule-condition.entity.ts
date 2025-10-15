import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, OneToMany, Index } from 'typeorm';
import { Rule } from './rule.entity';
import { LogicalOperator } from './rule-precondition.entity';

export enum FieldType {
  STRING = 'STRING',
  NUMBER = 'NUMBER',
  BOOLEAN = 'BOOLEAN',
  DATE = 'DATE',
  ARRAY = 'ARRAY',
  OBJECT = 'OBJECT',
}

export enum ConditionOperator {
  EQUALS = 'EQUALS',
  NOT_EQUALS = 'NOT_EQUALS',
  GREATER_THAN = 'GREATER_THAN',
  GREATER_THAN_OR_EQUALS = 'GREATER_THAN_OR_EQUALS',
  LESS_THAN = 'LESS_THAN',
  LESS_THAN_OR_EQUALS = 'LESS_THAN_OR_EQUALS',
  IN = 'IN',
  NOT_IN = 'NOT_IN',
  CONTAINS = 'CONTAINS',
  NOT_CONTAINS = 'NOT_CONTAINS',
  STARTS_WITH = 'STARTS_WITH',
  ENDS_WITH = 'ENDS_WITH',
  IS_NULL = 'IS_NULL',
  IS_NOT_NULL = 'IS_NOT_NULL',
  BETWEEN = 'BETWEEN',
}

@Entity('rule_conditions')
@Index('idx_rule_id', ['ruleId'])
@Index('idx_parent_id', ['parentConditionId'])
@Index('idx_nesting', ['ruleId', 'nestingLevel', 'orderIndex'])
@Index('idx_group', ['conditionGroup'])
export class RuleCondition {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ type: 'int', unsigned: true, name: 'rule_id', comment: 'Regla a la que pertenece' })
  ruleId: number;

  @Column({ type: 'int', unsigned: true, nullable: true, name: 'parent_condition_id', comment: 'Condición padre para anidamiento' })
  parentConditionId: number;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'condition_group', comment: 'Grupo de condiciones relacionadas' })
  conditionGroup: string;

  @Column({ type: 'varchar', length: 100, name: 'field_name', comment: 'Campo del cliente a evaluar' })
  fieldName: string;

  @Column({ 
    type: 'enum', 
    enum: FieldType,
    default: FieldType.STRING,
    name: 'field_type',
    comment: 'Tipo de dato del campo' 
  })
  fieldType: FieldType;

  @Column({ 
    type: 'enum', 
    enum: ConditionOperator,
    comment: 'Operador de comparación' 
  })
  operator: ConditionOperator;

  @Column({ type: 'text', nullable: true, name: 'field_value', comment: 'Valor a comparar (JSON para valores complejos)' })
  fieldValue: string;

  @Column({ type: 'text', nullable: true, name: 'field_value_end', comment: 'Valor final para operador BETWEEN' })
  fieldValueEnd: string;

  @Column({ 
    type: 'enum', 
    enum: LogicalOperator,
    default: LogicalOperator.AND,
    name: 'logical_operator',
    comment: 'Operador lógico con la siguiente condición al mismo nivel' 
  })
  logicalOperator: LogicalOperator;

  @Column({ type: 'tinyint', default: 0, name: 'nesting_level', comment: 'Nivel de anidamiento (0 = raíz)' })
  nestingLevel: number;

  @Column({ type: 'int', default: 0, name: 'order_index', comment: 'Orden de evaluación dentro del mismo nivel' })
  orderIndex: number;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => Rule, rule => rule.conditions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'rule_id' })
  rule: Rule;

  @ManyToOne(() => Rule, (rule) => rule.conditions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'parent_condition_id' })
  parent: RuleCondition;

  @OneToMany(() => RuleCondition, (condition) => condition.parent)
  children: RuleCondition[];
}
