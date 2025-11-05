import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma.service';
import { PropertyModule } from './property/property.module';
import { IngestionModule } from './ingestion/ingestion.module';

@Module({
  imports: [ScheduleModule.forRoot(), PropertyModule, IngestionModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
  exports: [PrismaService],
})
export class AppModule {}
