import { Test, TestingModule } from '@nestjs/testing';
import { IngestionService } from './ingestion.service';
import { PrismaService } from '../prisma.service';
import { PropertyMapper } from './transformers/property.mapper';
import { HttpHelper } from '../common/helpers/http.helper';

jest.mock('../common/helpers/http.helper');

const mockedHttpHelper = jest.mocked(HttpHelper);

describe('IngestionService', () => {
  let service: IngestionService;

  const mockPrismaService = {
    property: {
      upsert: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const mockPropertyMapper = {
    mapBatch: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IngestionService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: PropertyMapper,
          useValue: mockPropertyMapper,
        },
      ],
    }).compile();

    service = module.get<IngestionService>(IngestionService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('ingestAllSources', () => {
    it('should ingest from all sources successfully', async () => {
      const mockSource1Data = [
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
        },
      ];

      const mockNormalizedData = [
        {
          sourceType: 'source1',
          propertyId: 'prop1',
          name: 'Nice Apartment',
          city: 'Paris',
          pricePerNight: 150,
          available: true,
        },
      ];

      (HttpHelper.get as jest.Mock)
        .mockResolvedValueOnce(mockSource1Data)
        .mockResolvedValueOnce([]);

      mockPropertyMapper.mapBatch.mockReturnValue(mockNormalizedData);
      mockPrismaService.$transaction.mockResolvedValue([]);

      const result = await service.ingestAllSources();

      expect(result).toBe('Data ingested successfully');
      expect(mockedHttpHelper.get).toHaveBeenCalledTimes(2);
    });
  });

  describe('ingestSource1', () => {
    it('should fetch and normalize data from source1', async () => {
      const mockRawData = [
        {
          id: 'prop1',
          title: 'Nice Apartment',
          location: {
            city: 'Paris',
          },
        },
      ];

      const mockNormalizedData = [
        {
          sourceType: 'source1',
          propertyId: 'prop1',
          name: 'Nice Apartment',
          city: 'Paris',
        },
      ];

      (HttpHelper.get as jest.Mock).mockResolvedValue(mockRawData);
      mockPropertyMapper.mapBatch.mockReturnValue(mockNormalizedData);
      mockPrismaService.$transaction.mockResolvedValue([]);

      const result = await service.ingestSource1();

      expect(mockedHttpHelper.get).toHaveBeenCalled();
      expect(mockPropertyMapper.mapBatch).toHaveBeenCalledWith(
        'source1',
        mockRawData,
      );
      expect(result).toBe(1);
    });
  });
});
