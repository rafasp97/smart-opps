import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LogDto } from './dto/log.dto.js';
import { Log } from './entities/log.entity.js';

@Injectable()
export class AppRepository {
  constructor(
    @InjectRepository(Log)
    private readonly repository: Repository<Log>,
  ) {}

  async save(log: LogDto, result: string) {
    const newLog = this.repository.create({
      level: log.level,
      environment: log.environment,
      app: log.app,
      value: log.value,
      result,
    });

    await this.repository.save(newLog);
  }

  async findAll(): Promise<Log[]> {
    return this.repository.find({
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findById(id: string): Promise<Log | null> {
    return this.repository.findOne({
      where: { id },
    });
  }
}