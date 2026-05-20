/**
 * Master module types and interfaces
 */

/**
 * Get Make List request body
 */
export interface GetMakeListParams {
  make?: string;
}

/**
 * Get Body List request body
 */
export interface GetBodyListParams {
  body?: string;
}

/**
 * Get Model List request body
 */
export interface GetModelListParams {
  make?: string;
  model?: string;
  makeId?: string;
}

/**
 * Get Branch List request body
 */
export interface GetBranchListParams {
  branchName?: string;
  branchIds?: string[];
}

/**
 * Standard service response wrapper
 */
export interface MasterServiceResponse {
  status: boolean;
  data?: any;
  statusCode?: number;
  message?: string;
}

export interface GetSellerPlanListParams {
  branchId?: string;
}

