import { Router } from "express";
import clientRoutes from "./client.routes";

// Export all routes for swagger generation
export const routes = {
  clientRoutes: clientRoutes as Router,
  // Add more route groups here as needed
  // buyerRoutes: buyerRoutes,
  // sellerRoutes: sellerRoutes,
};

