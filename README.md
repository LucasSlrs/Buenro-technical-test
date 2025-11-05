# Buenro Technical Test

REST API for property management and filtering with multi-source data ingestion.

## Notes

The ingestion of data that you will trigger with:

```bash
curl -X POST http://localhost:3000/ingestion/trigger
```

can take a little bit of time (6-7 minutes) as it insert a large dataset. I chose the safe way to insert it, with upsert to avoid duplication and also throught Prisma's transactions to manage error if there are and not inserting data with errors.

The code can be improved in property.service.ts to avoid ifs for filtering but might need more time to do it.

## Prerequisites

- Docker Desktop installed and running
- Port 3000 and 27017 available

## Quick Start

```bash
# Start the application (MongoDB + API)
docker-compose -p buenro-technical-test up -d

```

That's it! The application is now running.

## Stop the Application

```bash
docker-compose -p buenro-technical-test down
```

## View Logs

```bash
# Follow logs in real-time
docker-compose -p buenro-technical-test logs -f app

```

## Technical Stack

- **Framework**: NestJS 11
- **Database**: MongoDB
- **ORM**: Prisma
- **Validation**: class-validator & class-transformer
- **Containerization**: Docker & Docker Compose
- **Language**: TypeScript

## API Endpoints

### Data Ingestion

#### Automatic Ingestion (Cron Job)

The system automatically ingests data **every day at midnight** using a cron job. This can be configured in `src/ingestion/ingestion.service.ts`.

To change the schedule, modify the `@Cron()` decorator. See [CRON_SCHEDULE.md](./CRON_SCHEDULE.md) for available options.

#### Manual Ingestion

```bash
curl -X POST http://localhost:3000/ingestion/trigger
# Empty request body to ingest from all sources
```

This endpoint:

- Fetches data from source1 and source2
- Normalizes properties into a common format
- Saves to MongoDB with duplicate handling (upsert on `sourceType` + `propertyId`)

### Property Filtering and Retrieval

```bash
GET /property
```

Available query parameters:

**Text filters** (case-insensitive search with `contains`):

- `id`: MongoDB ID
- `sourceId`: Source ID
- `sourceType`: Source type (source1, source2)
- `propertyId`: Property ID in the source
- `city`: City
- `country`: Country
- `name`: Property name
- `priceSegment`: Price segment

**Boolean filters**:

- `available`: Availability (true/false)

**Numeric filters** (price per night):

- `pricePerNight`: Exact price
- `pricePerNight_gte`: Minimum price (>=)
- `pricePerNight_lte`: Maximum price (<=)
- `pricePerNight_gt`: Strictly greater than (>)
- `pricePerNight_lt`: Strictly less than (<)

**Date filters** (ISO 8601 format):

- `createdAt`: Exact creation date
- `createdAt_gte`: Created on or after (>=)
- `createdAt_lte`: Created on or before (<=)
- `createdAt_gt`: Created after (>)
- `createdAt_lt`: Created before (<)
- `updatedAt`: Exact update date
- `updatedAt_gte`: Updated on or after (>=)
- `updatedAt_lte`: Updated on or before (<=)
- `updatedAt_gt`: Updated after (>)
- `updatedAt_lt`: Updated before (<)

### Usage Examples

```bash
# All available properties
curl "http://localhost:3000/property?available=true"

# Properties in Paris
curl "http://localhost:3000/property?city=Paris"

# Properties with price between 100 and 200
curl "http://localhost:3000/property?pricePerNight_gte=100&pricePerNight_lte=200"

# Available properties in Paris between 50 and 150
curl "http://localhost:3000/property?city=Paris&available=true&pricePerNight_gte=50&pricePerNight_lte=150"

# Properties by price segment
curl "http://localhost:3000/property?priceSegment=medium"

# Properties created after a specific date
curl "http://localhost:3000/property?createdAt_gte=2025-11-05T10:00:00Z"

# Properties updated in a date range
curl "http://localhost:3000/property?updatedAt_gte=2025-11-05&updatedAt_lte=2025-11-06"

# Combine filters: available properties in Paris created today
curl "http://localhost:3000/property?city=Paris&available=true&createdAt_gte=2025-11-05"

```

### Validation

All query parameters are automatically validated:

- Prices must be >= 0
- Booleans are automatically converted ('true' -> true)
- Numbers are automatically transformed
- Dates must be in ISO 8601 format (e.g., '2025-11-05' or '2025-11-05T10:00:00Z')
- Invalid parameters return a 400 error with an explicit message

Failed validation example:

```bash
curl "http://localhost:3000/property?pricePerNight_gte=-10"
# Returns: {"message":["pricePerNight_gte must not be less than 0"],"error":"Bad Request","statusCode":400}
```

**Indexes**:
In my previous experience we encounter issues with slow requests even with index. So we worked with MongoDB and they told us that a request is considerate slow above 100ms.
The code I did with index and composite index realize that under 100ms for most request.
Of course when it gets too complex with mutiple filters it take more time as the data to return can be bigger. With more time we can implement more thing like which fields to return etc...
Also we cannot have all of our fields indexed, it will do the opposite and slow down the application. So the ideal is to see what the users are searching the most and adapting (after basic setup from our side of course).

- Composite indexes to optimize frequent queries (city + availability, price, etc.)
- Unique constraint on `sourceType + propertyId` to prevent duplicates

## MongoDB Configuration

- Host: localhost
- Port: 27017
- Database: buenro_db
- Authentication: Disabled (no username/password)
- Connection String: `mongodb://localhost:27017/buenro_db?replicaSet=rs0&retryWrites=true&w=majority`
- Replica Set: rs0 (configured for transactions support)

## Key Features

- **Multi-source data ingestion**: Extensible architecture with source adapters
- **Data normalization**: Automatic transformation to unified format
- **Advanced filtering**: Search on all fields with comparison operators
- **Robust validation**: DTOs with class-validator for strict input validation
- **Duplicate handling**: Smart upsert based on sourceType + propertyId
- **Optimized performance**: MongoDB indexes for fast queries
- **Type-safety**: Strict TypeScript with Prisma for complete type safety
