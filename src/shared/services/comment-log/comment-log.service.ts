import mongoose from "mongoose";
import logger from "@core/logger";
import { Create } from "@core/database";
import { CommentLog } from "models";
import { POST_REGISTRATION_MESSAGES } from "@shared/constants";

export interface CommentLogInput {
  referenceType: string;
  referenceId: mongoose.Types.ObjectId;
  message?: string;
  commentBy?: string;
  referenceName?: string;
}

class CommentLogService {
  async create(input: CommentLogInput): Promise<void> {
    await Create(CommentLog, input);
  }

  fire(input: CommentLogInput): void {
    this.create(input).catch((err: Error) =>
      logger.error(`${POST_REGISTRATION_MESSAGES.COMMENT_LOG_FAIL}: ${err.message}`)
    );
  }
}

export const commentLogService = new CommentLogService();
