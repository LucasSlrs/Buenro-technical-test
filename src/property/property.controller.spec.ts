import { Test, TestingModule } from '@nestjs/testing';
import { PropertyController } from './property.controller';
import { PropertyService } from './property.service';

describe('PropertyController', () => {
  let controller: PropertyController;

  const mockPropertyService = {
    find: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PropertyController],
      providers: [
        {
          provide: PropertyService,
          useValue: mockPropertyService,
        },
      ],
    }).compile();

    controller = module.get<PropertyController>(PropertyController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getProperties', () => {
    it('should return an array of properties', async () => {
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

      mockPropertyService.find.mockResolvedValue(mockProperties);

      const result = await controller.getProperties({});

      expect(result).toEqual(mockProperties);
      expect(mockPropertyService.find).toHaveBeenCalledWith({});
    });

    it('should pass filters to service', async () => {
      const filters = {
        city: 'Paris',
        pricePerNight: 200,
        available: true,
      };

      mockPropertyService.find.mockResolvedValue([]);

      await controller.getProperties(filters);

      expect(mockPropertyService.find).toHaveBeenCalledWith(filters);
    });
  });
});
