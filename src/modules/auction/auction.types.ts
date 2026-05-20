export interface GetActiveAuctionsParams {
  fromDate: string;
  toDate: string;
}

export interface GetAuctionCalendarParams {
  startDate: string;
  endDate: string;
  branchId?: string;
  isAuctionActive?: boolean;
}

export interface GetAuctionDetailsParams {
  auctionId: string;
}

export interface AuctionServiceResponse {
  status: boolean;
  data?: any;
  statusCode?: number;
  message?: string;
}

