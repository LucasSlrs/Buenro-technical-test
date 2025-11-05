export interface NormalizedProperty {
  sourceType: string;
  propertyId: string;
  city: string;
  available: boolean;
  pricePerNight: number;
  name?: string;
  country?: string;
  address?: {
    country?: string;
    city: string;
  };
  priceSegment?: string;

  createdAt: Date;
  updatedAt?: Date;
}
