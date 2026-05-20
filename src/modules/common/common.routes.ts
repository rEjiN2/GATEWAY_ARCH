import { Router } from "express";
import validate from "@middleware/validate.middleware";
import { commonValidation } from "./common.validation";
import { commonController } from "./common.controller";


const router: Router = Router();

router.route("/get-current-db-time").get(validate(commonValidation.getCurrentTime), commonController.getCurrentTime);
router.route("/generate-captcha").get(commonController.generateCaptcha);
router.route("/create-ticket").post(validate(commonValidation.createTicket), commonController.createTicket);
router.route("/get-all-job-vaccancies").post(validate(commonValidation.getAllJobVaccancies), commonController.getAllJobVaccancies);
router.route("/job/:id").get(validate(commonValidation.getJobById), commonController.getJobById);
router.route("/apply-for-job").post(validate(commonValidation.applyForJob), commonController.applyForJob);
router.route("/send-otp").post(validate(commonValidation.sendOtp), commonController.sendOtp);


export default router;


