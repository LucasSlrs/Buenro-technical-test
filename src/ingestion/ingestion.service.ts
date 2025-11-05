/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SOURCE_URL } from './sources/constants/source-url';
import { HttpHelper } from 'src/common/helpers/http.helper';
import { Source1 } from './sources/interfaces/source1.interface';
import { PrismaService } from 'src/prisma.service';
import { PropertyMapper } from './transformers/property.mapper';
import { NormalizedProperty } from './transformers/interfaces/normalized-property.interface';
import { Source2 } from './sources/interfaces/source2.interface';

@Injectable()
export class IngestionService {
  private readonly logger = new Logger(IngestionService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly propertyMapper: PropertyMapper,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleCronIngestion() {
    this.logger.log('Cron job triggered: Starting automatic data ingestion');
    try {
      await this.ingestAllSources();
      this.logger.log('Cron job completed successfully');
    } catch (error) {
      this.logger.error('Cron job failed:', error);
    }
  }

  async ingestAllSources() {
    this.logger.log('Starting ingestion of all sources of data for S3 bucket');

    try {
      // Promise.allSettled for better error handling and for parallele tasks.
      await Promise.allSettled([this.ingestSource1(), this.ingestSource2()]);

      this.logger.log('Data ingested successfully');

      return 'Data ingested successfully';
    } catch (error) {
      this.logger.error('An error occured while ingesting the data', error);
      throw new Error('An error occured while ingesting the data', {
        cause: error,
      });
    }
  }

  async ingestSource1() {
    try {
      const url = SOURCE_URL.source1;
      this.logger.log(`Ingesting data from source 1: ${url}`);
      const data = await HttpHelper.get<Source1[]>(url);

      this.logger.log(`Fetched ${data.length} properties from source 1`);

      const normalizedData = this.propertyMapper.mapBatch('source1', data);

      const inserteData = await this.upsertByBatch(normalizedData);

      this.logger.log(`Source 1: ${inserteData} properties ingested`);

      return inserteData;
    } catch (error) {
      this.logger.error(`Source 1 ingestion failed: ${error}`);
      throw error;
    }
  }
  async ingestSource2() {
    const url = SOURCE_URL.source2;
    this.logger.log(`Ingesting data from source 1: ${url}`);

    try {
      const data = await HttpHelper.get<Source2[]>(url);

      this.logger.log(`Fetched ${data.length} properties from Source 2`);

      // Upserting by batch because large size files
      const CHUNK_SIZE = 10000;
      let totalInserted = 0;

      for (let i = 0; i < data.length; i += CHUNK_SIZE) {
        const chunk: Source2[] = data.slice(i, i + CHUNK_SIZE);

        const normalizedData = this.propertyMapper.mapBatch('source2', chunk);

        const upserted = await this.upsertByBatch(normalizedData);
        totalInserted += upserted;

        this.logger.debug(
          `Chunk ${i / CHUNK_SIZE + 1}: ${upserted} properties ingested`,
        );
      }

      this.logger.log(`✅ Source 2: ${totalInserted} properties ingested`);

      return totalInserted;
    } catch (error) {
      this.logger.error(`Source 2 ingestion failed`, error);
      throw error;
    }
  }

  // PRIVATE METHODS

  private async upsertByBatch(
    properties: NormalizedProperty[],
  ): Promise<number> {
    try {
      if (properties.length === 0) {
        return 0;
      }

      const BATCH_SIZE = 50;
      let successCount = 0;

      for (let i = 0; i < properties.length; i += BATCH_SIZE) {
        const batch = properties.slice(i, i + BATCH_SIZE);

        const operations = batch.map((prop) =>
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
          this.prisma.property.upsert({
            where: {
              sourceType_propertyId: {
                sourceType: prop.sourceType,
                propertyId: prop.propertyId,
              },
            },
            create: {
              ...prop,
              sourceId: prop.propertyId,
            },
            update: {
              ...prop,
              updatedAt: new Date(),
            },
          }),
        );

        // Retry mechanism pour les deadlocks
        await this.executeWithRetry(async () => {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-call
          await this.prisma.$transaction(operations);
        });

        successCount += batch.length;
      }

      return successCount;
    } catch (error) {
      this.logger.error(`Failed to upsert batch: ${error}`);
      throw error;
    }
  }

  // This method executes a given asynchronous function with a retry mechanism to handle deadlocks.
  // A deadlock is a situation where two or more transactions are waiting for each other to release locks,
  // causing them to be stuck indefinitely. This method retries the operation a specified number of times
  // if a deadlock is detected (identified by error code 'P2034').
  private async executeWithRetry<T>(
    fn: () => Promise<T>,
    maxRetries = 3,
    delay = 1000,
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error as Error;

        if (
          error instanceof Error &&
          'code' in error &&
          error.code === 'P2034'
        ) {
          if (attempt < maxRetries) {
            this.logger.warn(
              `Deadlock detected, retrying (${attempt}/${maxRetries})...`,
            );
            await new Promise((resolve) =>
              setTimeout(resolve, delay * attempt),
            );
            continue;
          }
        }
        throw error;
      }
    }

    throw lastError!;
  }
}
