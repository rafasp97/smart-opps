import { ApiProperty } from '@nestjs/swagger';

export class LogDto {
  @ApiProperty({
    example: 'ERROR',
    description: 'Nível de severidade do log',
  })
  level: string;

  @ApiProperty({
    example: 'production',
    description: 'Ambiente onde ocorreu o erro',
  })
  environment: string;

  @ApiProperty({
    example: 'payment-api',
    description: 'Nome da aplicação que gerou o log',
  })
  app: string;

  @ApiProperty({
    example: '[2026-12-08 13:15:42] ERROR: Connection refused...',
    description: 'Conteúdo completo do log, incluindo stack trace',
  })
  value: string;
}