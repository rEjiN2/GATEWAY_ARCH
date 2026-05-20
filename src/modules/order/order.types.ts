export interface CreateOrderParams {
  orderType: "Plan" | "Deposit" | "Withdraw";
  paymentMethod?: "cash" | "card" | "online" | "wallet";
  buyMethod?: "offline" | "online";
  plan?: string;
  deposit?: number;
  creditLimit?: number;
  bankReferenceNo?: string;
  transactionReferenceNo?: string;
  transactionDate?: string;
  withdrawType?: string;
  withdrawReason?: string;
  userBank?: {
    bankName?: string;
    accountName?: string;
    accountNumber?: string;
    ibanNumber?: string;
  };
  depositorName?: string;
  attachments?: string[];
  branchId?: string;
}

export interface GetOrdersParams {
  userId?: string;
  branchId?: string;
  orderType?: string;
  status?: string;
  paymentMethod?: string;
  withdrawType?: string;
  search?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  pageLimit?: number;
}

export interface BuyerAnalyticsParams {
  userId?: string;
}

export interface TransactionAnalyticsParams {
  userId?: string;
}

export interface OrderServiceResponse {
  status: boolean;
  data?: any;
  message?: string;
  hasMore?: boolean;
  totalCount?: number;
}
