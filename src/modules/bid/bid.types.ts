export interface GetPrebidParams {
  auctionId: string;
  inventoryId: string;
  userId?: string;
}

export interface GetBidsParams {
  userId?: string;
  auctionId?: string;
  inventoryId?: string;
  status?: string;
  bidType?: string;
  search?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  pageLimit?: number;
}

export interface GetBidHistoryParams {
  userId?: string;
  inventoryId?: string;
  status?: string;
  bidType?: string;
  search?: string;
  page?: number;
  pageLimit?: number;
}

export interface BidServiceResponse {
  status: boolean;
  data?: any;
  statusCode?: number;
  message?: string;
  hasMore?: boolean;
  totalCount?: number;
}
