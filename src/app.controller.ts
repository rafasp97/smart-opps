import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { AppService } from './app.service.js';
import { LogDto } from './dto/log.dto.js';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Logs')
@Controller('logs')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Post()
  @ApiOperation({ summary: 'Analisar um log utilizando inteligência artificial' })
  async analyseLog(@Body() log: LogDto): Promise<string> {
    return this.appService.analyze(log);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os logs analisados' })
  findAll() {
    return this.appService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar um log pelo ID' })
  findById(@Param('id') id: string) {
    return this.appService.findById(id);
  }

}
