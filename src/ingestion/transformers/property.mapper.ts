import { Injectable, Logger } from '@nestjs/common';
import { Source1 } from '../sources/interfaces/source1.interface';
import { NormalizedProperty } from './interfaces/normalized-property.interface';
import { Source2 } from '../sources/interfaces/source2.interface';

@Injectable()
export class PropertyMapper {
  private readonly logger = new Logger(PropertyMapper.name);

  fromSource1(data: Source1): NormalizedProperty {
    try {
      return {
        sourceType: 'source1',
        propertyId: String(data.id),
        city: data.address.city,
        available: data.isAvailable,
        pricePerNight: data.priceForNight,
        name: data.name,
        country: data.address.country,
        address: data.address,

        createdAt: new Date(),
      };
    } catch (error) {
      this.logger.error(`Failed to map source1 property ${data.id}`, error);
      throw new Error(`Failed to map source1 property ${data.id}`, {
        cause: error,
      });
    }
  }

  fromSource2(data: Source2): NormalizedProperty {
    try {
      return {
        sourceType: 'source2',
        propertyId: String(data.id),
        city: data.city,
        available: data.availability,
        pricePerNight: data.pricePerNight,
        priceSegment: data.priceSegment,

        createdAt: new Date(),
      };
    } catch (error) {
      this.logger.error(`Failed to map source2 property ${data.id}: ${error}`);
      throw new Error(`Failed to map source2 property ${data.id}`, {
        cause: error,
      });
    }
  }

  mapBatch(
    sourceType: 'source1' | 'source2',
    data: Source1[] | Source2[],
  ): NormalizedProperty[] {
    const mapper = this.getMapper(sourceType);

    return data
      .map((item, index) => {
        try {
          return mapper(item);
        } catch (error) {
          this.logger.warn(
            `Skipping invalid item at index ${index} from ${sourceType}`,
            error,
          );
          return null;
        }
      })
      .filter((item): item is NormalizedProperty => item !== null);
  }

  // PRIVATE METHODS
  private getMapper(
    sourceType: 'source1' | 'source2',
  ): (data: Source1 | Source2) => NormalizedProperty {
    return sourceType === 'source1'
      ? (data: Source1 | Source2) => this.fromSource1(data as Source1)
      : (data: Source1 | Source2) => this.fromSource2(data as Source2);
  }
}
