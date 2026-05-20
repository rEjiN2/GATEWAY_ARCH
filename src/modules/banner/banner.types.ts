/**
 * Banner module types and interfaces
 */

import { IBanner } from "../../models/Banner";

/**
 * Banner response DTO - transformed format for API responses
 */
export interface BannerResponse {
  image: string;
}

/**
 * Standard service response wrapper
 */
export interface BannerServiceResponse {
  status: boolean;
  data?: BannerResponse[];
  statusCode?: number;
  message?: string;
}

/**
 * Query parameters for banner filtering
 */
export interface BannerQueryParams {
  status?: string;
  langspec?: string;
}

/**
 * Maps IBanner document to BannerResponse DTO
 * Optimized transformation function - returns only image field
 */
export const mapBannerToResponse = (banner: IBanner): BannerResponse => ({
  image: banner.image,
});

