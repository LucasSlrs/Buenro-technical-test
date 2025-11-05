import { Test, TestingModule } from '@nestjs/testing';
import { PropertyService } from './property.service';
import { PrismaService } from '../prisma.service';

describe('PropertyService', () => {
  let service: PropertyService;

  const mockPrismaService = {
    property: {
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PropertyService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<PropertyService>(PropertyService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('find', () => {
    it('should return all properties without filters', async () => {
      const mockProperties = [
        {
          id: 1,
          sourceId: 'source1',
          sourceType: 'source1',
          name: 'Paris Apartment',
          city: 'Paris',
          country: 'France',
          pricePerNight: 150.0,
          available: true,
          priceSegment: 'medium',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.property.findMany.mockResolvedValue(mockProperties);

      const result = await service.find({});

      expect(result).toEqual(mockProperties);
      expect(mockPrismaService.property.findMany).toHaveBeenCalledWith({
        where: {},
      });
    });

    it('should filter by city', async () => {
      const mockProperties = [];
      mockPrismaService.property.findMany.mockResolvedValue(mockProperties);

      await service.find({ city: 'Paris' });

      expect(mockPrismaService.property.findMany).toHaveBeenCalledWith({
        where: {
          city: {
            contains: 'Paris',
            mode: 'insensitive',
          },
        },
      });
    });

    it('should filter by price', async () => {
      const mockProperties = [];
      mockPrismaService.property.findMany.mockResolvedValue(mockProperties);

      await service.find({ pricePerNight: 200 });

      expect(mockPrismaService.property.findMany).toHaveBeenCalledWith({
        where: {
          pricePerNight: {
            equals: 200,
          },
        },
      });
    });

    it('should filter by price range', async () => {
      const mockProperties = [];
      mockPrismaService.property.findMany.mockResolvedValue(mockProperties);

      await service.find({ pricePerNight_gte: 100, pricePerNight_lte: 200 });

      expect(mockPrismaService.property.findMany).toHaveBeenCalledWith({
        where: {
          pricePerNight: {
            gte: 100,
            lte: 200,
          },
        },
      });
    });

    it('should filter by availability', async () => {
      const mockProperties = [];
      mockPrismaService.property.findMany.mockResolvedValue(mockProperties);

      await service.find({ available: true });

      expect(mockPrismaService.property.findMany).toHaveBeenCalledWith({
        where: {
          available: true,
        },
      });
    });

    it('should combine multiple filters', async () => {
      const mockProperties = [];
      mockPrismaService.property.findMany.mockResolvedValue(mockProperties);

      await service.find({
        city: 'Paris',
        pricePerNight: 200,
        available: true,
      });

      expect(mockPrismaService.property.findMany).toHaveBeenCalledWith({
        where: {
          city: {
            contains: 'Paris',
            mode: 'insensitive',
          },
          pricePerNight: {
            equals: 200,
          },
          available: true,
        },
      });
    });
  });
});
