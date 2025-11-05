import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma.service';
import { PropertyModule } from './property/property.module';
import { IngestionModule } from './ingestion/ingestion.module';

@Module({
  imports: [PropertyModule, IngestionModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
  exports: [PrismaService],
})
export class AppModule {}
