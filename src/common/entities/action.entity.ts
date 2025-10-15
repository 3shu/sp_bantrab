import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany, Index } from 'typeorm';
import { System } from './system.entity';
import { Rule } from './rule.entity';

@Entity('actions')
@Index('uk_system_code', ['systemId', 'code'], { unique: true })
@Index('idx_system_id', ['systemId'])
@Index('idx_is_active', ['isActive'])
export class Action {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ type: 'int', unsigned: true, name: 'system_id', comment: 'Referencia al sistema' })
  systemId: number;

  @Column({ type: 'varchar', length: 50, comment: 'Código único de la acción' })
  code: string;

  @Column({ type: 'varchar', length: 100, comment: 'Nombre de la acción' })
  name: string;

  @Column({ type: 'text', nullable: true, comment: 'Descripción de la acción' })
  description: string;

  @Column({ type: 'boolean', default: true, name: 'is_active', comment: 'Estado activo/inactivo' })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => System, system => system.actions, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'system_id' })
  system: System;

  @OneToMany(() => Rule, rule => rule.action)
  rules: Rule[];
}
