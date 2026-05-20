export interface CreateTicketParams {
  type: string;
  name: string;
  email: string;
  message: string;
  phoneNumber: number | string;
  branchId?: string;
  attachment?: string[];
}

export interface GetTicketsParams {
  userId?: string;
  ticketNo?: string;
  type?: string;
  status?: string;
  priority?: string;
  search?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  pageLimit?: number;
}

export interface UpdateTicketParams {
  status?: string;
  priority?: string;
  comment?: string;
  createdBy?: string;
  userType?: string;
  isInternal?: boolean;
  createdAt?: string;
}

export interface GetTicketCommentsParams {
  id: string;
  userId?: string;
  userType?: string;
  isInternal?: string;
  createdBy?: string;
}

export interface ContactServiceResponse {
  status: boolean;
  data?: any;
  message?: string;
  hasMore?: boolean;
  totalCount?: number;
}
