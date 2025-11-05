import { Module } from '@nestjs/common';
import { IngestionService } from './ingestion.service';
import { IngestionController } from './ingestion.controller';
import { PrismaService } from 'src/prisma.service';
import { PropertyMapper } from './transformers/property.mapper';

@Module({
  controllers: [IngestionController],
  providers: [IngestionService, PrismaService, PropertyMapper],
})
export class IngestionModule {}
