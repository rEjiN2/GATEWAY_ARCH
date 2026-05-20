/**
 * Inventory module types and interfaces
 */

/**
 * Get Auction Vehicles request body
 */
export interface GetAuctionVehiclesParams {
  auctionId: string;
  buyerId?: string;
  search?: string;
  make?: string | number;
  model?: string | number;
  year?: number;
  bodies?: string[];
  transmissionTypes?: string[];
  interiorColors?: string[];
  exteriorColors?: string[];
  fuelTypes?: string[];
  minMilage?: number;
  maxMilage?: number;
  minPrice?: number;
  maxPrice?: number;
  sortKey?: string;
  sortOrder?: number;
  cursor?: object;
  limit?: number;
}

/**
 * Get Inventory Details query params
 */
export interface GetInventoryDetailsParams {
  inventoryId?: string | number;
  buyerId?: string | number;
  vin?: string;
  search?: string;
  make?: string | number;
  model?: string | number;
  sortKey?: string;
  sortOrder?: number;
}

export interface InventoryServiceResponse {
  status: boolean;
  data?: any;
  statusCode?: number;
  message?: string;
  pagination?: {
    hasMore: boolean;
    nextCursor: string | object | null;
    count: number;
  };
  hasMore?: boolean;
  totalCount?: number;
}

export interface WatchlistAddParams {
  inventoryId: string;
  auctionId: string;
  buyerId?: string;
}

export interface WatchlistDeleteParams {
  watchlistId: string;
}

export interface WatchlistListParams {
  page?: number;
  pageLimit?: number;
  buyerId?: string;
}

