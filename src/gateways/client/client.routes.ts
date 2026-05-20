import { Router } from "express";
import bannerRoutes from "@modules/banner/banner.routes";
import auctionRoutes from "@modules/auction/auction.routes";
import masterRoutes from "@modules/master/master.routes";
import inventoryRoutes from "@modules/inventory/inventory.routes";
import bidRoutes from "@modules/bid/bid.routes";
import commonRoutes from "@modules/common/common.routes";
import { CLIENT_PUBLIC_ROUTE_PREFIXES } from "@shared/constants";
import { userRoutes } from "@modules/user";
import { authRoutes } from "@modules/auth";
import { contactRoutes } from "@modules/contact";
import { orderRoutes } from "@modules/order";
import authenticate from "@middleware/auth.middleware";

const clientRoutes: Router = Router();

// ── Public routes ────────────────────────────────────────────────────────────
const publicRoutes: Router = Router();
publicRoutes.use(CLIENT_PUBLIC_ROUTE_PREFIXES.BANNER, bannerRoutes);
publicRoutes.use(CLIENT_PUBLIC_ROUTE_PREFIXES.AUCTION, auctionRoutes);
publicRoutes.use(CLIENT_PUBLIC_ROUTE_PREFIXES.MASTER, masterRoutes);
publicRoutes.use(CLIENT_PUBLIC_ROUTE_PREFIXES.VEHICLE, inventoryRoutes);
publicRoutes.use(CLIENT_PUBLIC_ROUTE_PREFIXES.BID, bidRoutes);
publicRoutes.use(CLIENT_PUBLIC_ROUTE_PREFIXES.COMMON, commonRoutes);
publicRoutes.use(CLIENT_PUBLIC_ROUTE_PREFIXES.USER, userRoutes);
publicRoutes.use(CLIENT_PUBLIC_ROUTE_PREFIXES.AUTH, authRoutes);

// ── Authenticated routes ─────────────────────────────────────────────────────
const authenticatedRoutes: Router = Router();
authenticatedRoutes.use(CLIENT_PUBLIC_ROUTE_PREFIXES.USER, userRoutes);
authenticatedRoutes.use(CLIENT_PUBLIC_ROUTE_PREFIXES.AUTH, authRoutes);
authenticatedRoutes.use(CLIENT_PUBLIC_ROUTE_PREFIXES.INVENTORY, inventoryRoutes);
authenticatedRoutes.use(CLIENT_PUBLIC_ROUTE_PREFIXES.BID, bidRoutes);
authenticatedRoutes.use(CLIENT_PUBLIC_ROUTE_PREFIXES.CONTACT, contactRoutes);
authenticatedRoutes.use(CLIENT_PUBLIC_ROUTE_PREFIXES.ORDER, orderRoutes);

clientRoutes.use("/", publicRoutes);
clientRoutes.use("/api", authenticate, authenticatedRoutes);

export default clientRoutes;

