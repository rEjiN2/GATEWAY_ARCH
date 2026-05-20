import { Router } from "express";
import decryptMiddleware from "@middleware/decryptMiddleware";
import clientRoutes from "./client.routes";

const clientApp: Router = Router();

clientApp.use(decryptMiddleware);

clientApp.use("/", clientRoutes);

export default clientApp;

