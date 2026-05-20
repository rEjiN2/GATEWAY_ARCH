import mongoose from "mongoose";
import logger from "@core/logger";
import { Find, Create, UpdateOne, FindById, InsertMany, makeObjectId } from "@core/database";
import { User, Master, Sellermappingbranch, VinImage, UserNote } from "models";
import { commentLogService } from "@shared/services/comment-log/comment-log.service";
import { USER_TYPE_STATUS, SELLER_PLAN_TYPE, SELLER_DOC_TYPES, VIN_IMAGE_TYPE, POST_REGISTRATION_MESSAGES, } from "@shared/constants";

export interface PostRegistrationInput {
  userType: number;
  branchIds?: string[];
  createdBy?: string;
  status?: number;
  trnCertificate?: string;
  tradeLicense?: string;
  eidCertificate?: string;
  eidBackCertificate?: string;
  commercialAgreement?: string;
}

const SELLER_DOC_FIELDS: ReadonlyArray<{ key: keyof PostRegistrationInput; type: string }> = [
  { key: "trnCertificate",    type: SELLER_DOC_TYPES.TRN       },
  { key: "tradeLicense",      type: SELLER_DOC_TYPES.TRADE     },
  { key: "eidCertificate",    type: SELLER_DOC_TYPES.EID       },
  { key: "eidBackCertificate",type: SELLER_DOC_TYPES.EID_BACK  },
  { key: "commercialAgreement",type: SELLER_DOC_TYPES.AGREEMENT },
];

export class PostRegistrationService {
  private async assignSellerPlan(userId: mongoose.Types.ObjectId, userType: number): Promise<void> {
    const planFor = SELLER_PLAN_TYPE[userType];
    if (!planFor) return;

    const plans = await Find(Master.Sellerplan, { defaultbranchplan: 1, planFor }, { branchId: 1 }, { createdAt: -1 });
    if (!plans?.length) return;

    const mappings = plans.map((plan: any) => ({
      sellerId: makeObjectId(userId),
      branchId: makeObjectId(plan.branchId),
      planId  : makeObjectId(plan._id),
    }));

    await InsertMany(Sellermappingbranch, mappings);

    const lastPlanId = plans[plans.length - 1]._id;
    await UpdateOne(User, { _id: userId }, { $set: { planId: makeObjectId(lastPlanId) } });
  }

  private async mapBranches(userId: mongoose.Types.ObjectId, branchIds: string[]): Promise<void> {
    if (!branchIds.length) return;

    const mappings = branchIds.map((branchId) => ({
      userId  : makeObjectId(userId),
      branchId: makeObjectId(branchId),
    }));

    await InsertMany(Master.Branchusermapping, mappings);
  }

  private async saveSellerDocuments(userId: mongoose.Types.ObjectId, input: PostRegistrationInput): Promise<void> {
    const docs = SELLER_DOC_FIELDS
      .filter(({ key }) => !!input[key])
      .map(({ key, type }) => ({
        imageType : VIN_IMAGE_TYPE.SELLER_DOCUMENT,
        referenceId: makeObjectId(userId),
        image     : input[key] as string,
        type,
      }));

    if (docs.length) await InsertMany(VinImage, docs);
  }

  private async addUserNote(userId: mongoose.Types.ObjectId, createdBy: mongoose.Types.ObjectId, status?: number,): Promise<void> {
    const creator = await FindById(User, createdBy.toString());
    if (!creator) return;
    const action = status === 1 ? POST_REGISTRATION_MESSAGES.USER_NOTE_APPROVED : POST_REGISTRATION_MESSAGES.USER_NOTE_CREATED;
    await Create(UserNote, {
      note        : POST_REGISTRATION_MESSAGES.userNote(action, creator.name ?? ""),
      userId,
      createdBy,
      createdByName: creator.name,
      createdAt   : new Date(),
    });
  }

  async run(userId: mongoose.Types.ObjectId, input: PostRegistrationInput): Promise<void> {
    const isSeller = (USER_TYPE_STATUS.seller as readonly number[]).includes(input.userType);
    const parallelTasks: Promise<void>[] = [ this.mapBranches(userId, input.branchIds ?? []),];
    if (isSeller) parallelTasks.push(this.assignSellerPlan(userId, input.userType), this.saveSellerDocuments(userId, input),);
    await Promise.all(parallelTasks);

    if (input.createdBy) {
      const createdById = makeObjectId(input.createdBy);
      await this.addUserNote(userId, createdById, input.status).catch((err: Error) =>
        logger.error(`${POST_REGISTRATION_MESSAGES.USER_NOTE_FAIL}: ${err.message}`)
      );

      if (isSeller) commentLogService.fire({
        referenceType: "seller",
        referenceId  : userId,
        message      : POST_REGISTRATION_MESSAGES.sellerCommentLog(input.createdBy),
        commentBy    : input.createdBy,
      });
    }
  }
}

export const postRegistrationService = new PostRegistrationService();
