import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, Index } from 'typeorm';
import { Action } from './action.entity';
import { Rule } from './rule.entity';

@Entity('systems')
@Index('idx_code', ['code'])
@Index('idx_is_active', ['isActive'])
export class System {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true, comment: 'Código único del sistema' })
  code: string;

  @Column({ type: 'varchar', length: 100, comment: 'Nombre del sistema' })
  name: string;

  @Column({ type: 'text', nullable: true, comment: 'Descripción del sistema' })
  description: string;

  @Column({ type: 'boolean', default: true, name: 'is_active', comment: 'Estado activo/inactivo' })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Action, action => action.system)
  actions: Action[];

  @OneToMany(() => Rule, rule => rule.system)
  rules: Rule[];
}
