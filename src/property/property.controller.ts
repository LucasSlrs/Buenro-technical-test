import { Controller, Get, Query } from '@nestjs/common';
import { PropertyService } from './property.service';
import { Property } from '@prisma/client';
import { FilterPropertyDto } from './dto/filter-property.dto';

@Controller('property')
export class PropertyController {
  constructor(private readonly propertyService: PropertyService) {}

  @Get()
  async getProperties(
    @Query() queryParams: FilterPropertyDto,
  ): Promise<Property[]> {
    return await this.propertyService.find(queryParams);
  }
}
