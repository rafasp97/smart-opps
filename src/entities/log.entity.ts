import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('logs')
export class Log {
    
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  level: string;

  @Column()
  environment: string;

  @Column()
  app: string;

  @Column({ type: 'text' })
  value: string;

  @Column({ type: 'text' })
  result: string;

  @CreateDateColumn()
  createdAt: Date;
}