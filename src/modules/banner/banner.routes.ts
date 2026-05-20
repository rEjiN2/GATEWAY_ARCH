import { Router } from "express";
import validate from "@middleware/validate.middleware";
import { bannerValidation } from "./banner.validation";
import { bannerController } from "./banner.controller";

const router: Router = Router();

router.route("/").get(validate(bannerValidation.getBanners), bannerController.getAllBanners);

export default router;
