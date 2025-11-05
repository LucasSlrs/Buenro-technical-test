import { Test, TestingModule } from '@nestjs/testing';
import { IngestionController } from './ingestion.controller';
import { IngestionService } from './ingestion.service';

describe('IngestionController', () => {
  let controller: IngestionController;

  const mockIngestionService = {
    ingestAllSources: jest.fn(),
    ingestSource1: jest.fn(),
    ingestSource2: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [IngestionController],
      providers: [
        {
          provide: IngestionService,
          useValue: mockIngestionService,
        },
      ],
    }).compile();

    controller = module.get<IngestionController>(IngestionController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('manualTrigger', () => {
    it('should call ingestAllSources and return success message', async () => {
      mockIngestionService.ingestAllSources.mockResolvedValue(
        'Data ingested successfully',
      );

      const result = await controller.manualTrigger();

      expect(result).toBe('Data ingested successfully');
      expect(mockIngestionService.ingestAllSources).toHaveBeenCalled();
    });
  });
});
