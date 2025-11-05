/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, Logger } from '@nestjs/common';
import { Property, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma.service';
import { FilterPropertyDto } from './dto/filter-property.dto';

@Injectable()
export class PropertyService {
  private readonly logger = new Logger(PropertyService.name);
  constructor(private readonly prismaService: PrismaService) {}

  async find(queryParams: FilterPropertyDto): Promise<Property[]> {
    this.logger.log(
      'Fetching properties with params: ' + JSON.stringify(queryParams),
    );
    console.time('findProperties');

    try {
      // Building Prisma filters dynamically
      const where: Prisma.PropertyWhereInput =
        this.buildWhereClause(queryParams);

      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      const data = await this.prismaService.property.findMany({
        where,
      });

      console.timeEnd('findProperties');
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return data;
    } catch (error) {
      this.logger.error('Error fetching properties:', error);
      throw error;
    }
  }

  private buildWhereClause(
    queryParams: FilterPropertyDto,
  ): Prisma.PropertyWhereInput {
    const where: any = {};

    if (queryParams.sourceId) {
      where.sourceId = {
        contains: queryParams.sourceId,
        mode: 'insensitive',
      };
    }

    if (queryParams.sourceType) {
      where.sourceType = {
        contains: queryParams.sourceType,
        mode: 'insensitive',
      };
    }

    if (queryParams.propertyId) {
      where.propertyId = {
        contains: queryParams.propertyId,
        mode: 'insensitive',
      };
    }

    if (queryParams.city) {
      where.city = {
        contains: queryParams.city,
        mode: 'insensitive',
      };
    }

    if (queryParams.country) {
      where.country = {
        contains: queryParams.country,
        mode: 'insensitive',
      };
    }

    if (queryParams.name) {
      where.name = {
        contains: queryParams.name,
        mode: 'insensitive',
      };
    }

    if (queryParams.priceSegment) {
      where.priceSegment = {
        contains: queryParams.priceSegment,
        mode: 'insensitive',
      };
    }

    if (queryParams.available !== undefined) {
      where.available = queryParams.available;
    }

    // Gestion des prix
    const priceFilter: {
      equals?: number;
      gte?: number;
      lte?: number;
      gt?: number;
      lt?: number;
    } = {};

    if (queryParams.pricePerNight !== undefined) {
      priceFilter.equals = queryParams.pricePerNight;
    }

    if (queryParams.pricePerNight_gte !== undefined) {
      priceFilter.gte = queryParams.pricePerNight_gte;
    }

    if (queryParams.pricePerNight_lte !== undefined) {
      priceFilter.lte = queryParams.pricePerNight_lte;
    }

    if (queryParams.pricePerNight_gt !== undefined) {
      priceFilter.gt = queryParams.pricePerNight_gt;
    }

    if (queryParams.pricePerNight_lt !== undefined) {
      priceFilter.lt = queryParams.pricePerNight_lt;
    }

    if (Object.keys(priceFilter).length > 0) {
      where.pricePerNight = priceFilter;
    }

    // Date filters for createdAt
    const createdAtFilter: {
      equals?: Date;
      gte?: Date;
      lte?: Date;
      gt?: Date;
      lt?: Date;
    } = {};

    if (queryParams.createdAt) {
      createdAtFilter.equals = new Date(queryParams.createdAt);
    }

    if (queryParams.createdAt_gte) {
      createdAtFilter.gte = new Date(queryParams.createdAt_gte);
    }

    if (queryParams.createdAt_lte) {
      createdAtFilter.lte = new Date(queryParams.createdAt_lte);
    }

    if (queryParams.createdAt_gt) {
      createdAtFilter.gt = new Date(queryParams.createdAt_gt);
    }

    if (queryParams.createdAt_lt) {
      createdAtFilter.lt = new Date(queryParams.createdAt_lt);
    }

    if (Object.keys(createdAtFilter).length > 0) {
      where.createdAt = createdAtFilter;
    }

    // Date filters for updatedAt
    const updatedAtFilter: {
      equals?: Date;
      gte?: Date;
      lte?: Date;
      gt?: Date;
      lt?: Date;
    } = {};

    if (queryParams.updatedAt) {
      updatedAtFilter.equals = new Date(queryParams.updatedAt);
    }

    if (queryParams.updatedAt_gte) {
      updatedAtFilter.gte = new Date(queryParams.updatedAt_gte);
    }

    if (queryParams.updatedAt_lte) {
      updatedAtFilter.lte = new Date(queryParams.updatedAt_lte);
    }

    if (queryParams.updatedAt_gt) {
      updatedAtFilter.gt = new Date(queryParams.updatedAt_gt);
    }

    if (queryParams.updatedAt_lt) {
      updatedAtFilter.lt = new Date(queryParams.updatedAt_lt);
    }

    if (Object.keys(updatedAtFilter).length > 0) {
      where.updatedAt = updatedAtFilter;
    }

    return where as Prisma.PropertyWhereInput;
  }
}
