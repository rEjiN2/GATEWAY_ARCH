import mongoose, { Model, Document, ClientSession, SortOrder } from "mongoose";
import logger from "../logger";

// Type aliases for better compatibility with Mongoose v9
// Using 'any' since Mongoose v9 doesn't export FilterQuery and UpdateQuery types directly
// @ts-ignore - Type parameter kept for API consistency
type FilterQuery<T = any> = any;
// @ts-ignore - Type parameter kept for API consistency
type UpdateQuery<T = any> = any;

/**
 * Converts a string or ObjectId to mongoose.Types.ObjectId
 */
export const makeObjectId = (id: string | mongoose.Types.ObjectId): mongoose.Types.ObjectId => {
  if (id instanceof mongoose.Types.ObjectId) {
    return id;
  }
  if (typeof id === "string" && mongoose.Types.ObjectId.isValid(id)) {
    return new mongoose.Types.ObjectId(id);
  }
  throw new Error(`Invalid ObjectId: ${id}`);
};

/**
 * Creates a new document in the database
 */
export const Create = async <T extends Document>(
  Model: Model<T>,
  data: any,
  session?: ClientSession
): Promise<T> => {
  try {
    if (session) {
      // When using session, create with array and session option
      const docs = await Model.create([data], { session });
      return docs[0] as unknown as T;
    } else {
      // Without session, can use single document create
      return (await Model.create(data)) as unknown as T;
    }
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Inserts multiple documents into the database
 */
export const InsertMany = async <T extends Document>(
  Model: Model<T>,
  data: any[],
  session?: ClientSession
): Promise<T[]> => {
  try {
    const options = session ? { session } : {};
    return (await Model.insertMany(data, options)) as unknown as T[];
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Finds documents matching the filter
 */
export const Find = async <T extends Document>(
  Model: Model<T>,
  filter: FilterQuery<T> = {},
  projection: Record<string, number> | string = {},
  sort: Record<string, SortOrder> = {},
  limit: number = 0,
  skip: number = 0,
  session?: ClientSession
): Promise<T[]> => {
  try {
    const query = Model.find(filter, projection);

    if (session) {
      query.session(session);
    }

    if (sort && Object.keys(sort).length > 0) {
      query.sort(sort);
    }

    if (limit > 0) {
      query.limit(limit);
    }

    if (skip > 0) {
      query.skip(skip);
    }

    const results = await query.exec();
    return results;
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Finds a single document matching the filter
 */
export const FindOne = async <T extends Document>(
  Model: Model<T>,
  filter: FilterQuery<T>,
  projection: Record<string, number> | string = {},
  sort: Record<string, SortOrder> = {},
  session?: ClientSession
): Promise<T | null> => {
  try {
    const query = Model.findOne(filter, projection);

    if (session) {
      query.session(session);
    }

    if (sort && Object.keys(sort).length > 0) {
      query.sort(sort);
    }

    return await query.exec();
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Finds a single document and returns a specific key value
 */
export const FindOneWithKey = async <T extends Document>(
  Model: Model<T>,
  filter: FilterQuery<T>,
  key: string,
  sort: Record<string, SortOrder> = {},
  session?: ClientSession
): Promise<any> => {
  try {
    const projection = { [key]: 1 };
    const query = Model.findOne(filter, projection);

    if (session) {
      query.session(session);
    }

    if (sort && Object.keys(sort).length > 0) {
      query.sort(sort);
    }

    const doc = await query.exec();

    if (!doc) throw new Error("doc not found!");

    if (key in doc) return (doc as any)[key];
    return null;
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Finds a document by its ID
 */
export const FindById = async <T extends Document>(
  Model: Model<T>,
  objectId: string | mongoose.Types.ObjectId,
  projection: Record<string, number> | string = {},
  session?: ClientSession
): Promise<T | null> => {
  try {
    const id = makeObjectId(objectId);
    const query = Model.findById(id, projection);

    if (session) {
      query.session(session);
    }

    return await query.exec();
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Finds a document by ID and returns a specific key value
 */
export const FindByIdWithKey = async <T extends Document>(
  Model: Model<T>,
  objectId: string | mongoose.Types.ObjectId,
  key: string,
  session?: ClientSession
): Promise<any> => {
  try {
    const id = makeObjectId(objectId);
    const projection = { [key]: 1 };
    const query = Model.findById(id, projection);

    if (session) {
      query.session(session);
    }

    const doc = await query.exec();

    if (!doc) throw new Error("doc not found!");

    if (key in doc) return (doc as any)[key];
    return null;
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Finds documents and sorts them in memory
 */
export const FindAndSort = async <T extends Document>(
  Model: Model<T>,
  filter: FilterQuery<T>,
  projection: Record<string, number> | string = {},
  sort: Record<string, SortOrder> = {},
  session?: ClientSession
): Promise<T[]> => {
  try {
    const query = Model.find(filter, projection);

    if (session) {
      query.session(session);
    }

    const docs = await query.exec();

    // Note: In-memory sorting is less efficient for large datasets
    // Consider using database-level sorting instead
    return docs.sort((a: any, b: any) => {
      for (const key in sort) {
        const order = sort[key];
        if (a[key] < b[key]) return order === 1 ? -1 : 1;
        if (a[key] > b[key]) return order === 1 ? 1 : -1;
      }
      return 0;
    });
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Performs an aggregation pipeline
 */
export const Aggregate = async <T extends Document>(
  Model: Model<T>,
  pipeline: mongoose.PipelineStage[],
  session?: ClientSession
): Promise<any[]> => {
  try {
    const options = session ? { session } : {};
    return await Model.aggregate(pipeline, options);
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Performs multiple aggregation pipelines in parallel
 */
export const MultiAggregate = async <T extends Document>(
  Model: Model<T>,
  pipelines: mongoose.PipelineStage[][],
  session?: ClientSession
): Promise<any[][]> => {
  try {
    return await Promise.all(
      pipelines.map((pipeline) => Aggregate(Model as any, pipeline, session))
    );
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Updates a single document
 */
export const UpdateOne = async <T extends Document>(
  Model: Model<T>,
  filter: FilterQuery<T>,
  update: UpdateQuery<T>,
  options: any = {},
  session?: ClientSession
): Promise<mongoose.UpdateWriteOpResult> => {
  try {
    const updateOptions = session ? { ...options, session } : options;
    return await Model.updateOne(filter, update, updateOptions);
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Updates multiple documents
 */
export const UpdateMany = async <T extends Document>(
  Model: Model<T>,
  filter: FilterQuery<T>,
  update: UpdateQuery<T>,
  options: any = {},
  session?: ClientSession
): Promise<mongoose.UpdateWriteOpResult> => {
  try {
    const updateOptions = session ? { ...options, session } : options;
    return await Model.updateMany(filter, update, updateOptions);
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Finds a single document and updates it
 */
export const FindOneAndUpdate = async <T extends Document>(
  Model: Model<T>,
  filter: FilterQuery<T>,
  update: UpdateQuery<T>,
  projection: Record<string, number> | string = {},
  sort: Record<string, SortOrder> = {},
  session?: ClientSession
): Promise<T | null> => {
  try {
    const options: any = {
      new: true,
      projection,
    };

    if (session) {
      options.session = session;
    }

    if (sort && Object.keys(sort).length > 0) {
      options.sort = sort;
    }

    const updatedDoc = await Model.findOneAndUpdate(filter, update, options);

    if (!updatedDoc) {
      throw new Error("doc not found or failed to update");
    }

    return updatedDoc as unknown as T;
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Finds a document by ID and updates it
 */
export const FindByIdAndUpdate = async <T extends Document>(
  Model: Model<T>,
  objectId: string | mongoose.Types.ObjectId,
  update: UpdateQuery<T>,
  projection: Record<string, number> | string = {},
  session?: ClientSession
): Promise<T | null> => {
  try {
    const id = makeObjectId(objectId);
    const options: any = {
      new: true,
      projection,
    };

    if (session) {
      options.session = session;
    }

    const updatedDoc = await Model.findByIdAndUpdate(id, update, options);

    if (!updatedDoc) {
      throw new Error("doc not found or failed to update");
    }

    return updatedDoc as unknown as T;
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Finds a document by ID and deletes it
 */
export const FindByIdAndDelete = async <T extends Document>(
  Model: Model<T>,
  objectId: string | mongoose.Types.ObjectId,
  session?: ClientSession
): Promise<T | null> => {
  try {
    const id = makeObjectId(objectId);
    const options: any = {};

    if (session) {
      options.session = session;
    }

    const deletedDoc = await Model.findByIdAndDelete(id, options);

    if (!deletedDoc) {
      throw new Error("doc not found or failed to delete");
    }

    return deletedDoc as unknown as T;
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Deletes multiple documents
 */
export const Delete = async <T extends Document>(
  Model: Model<T>,
  filter: FilterQuery<T>,
  session?: ClientSession
): Promise<mongoose.DeleteResult> => {
  try {
    const options = session ? { session } : {};
    return await Model.deleteMany(filter, options);
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Deletes a single document
 */
export const DeleteOne = async <T extends Document>(
  Model: Model<T>,
  filter: FilterQuery<T>,
  session?: ClientSession
): Promise<mongoose.DeleteResult> => {
  try {
    const options = session ? { session } : {};
    return await Model.deleteOne(filter, options);
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Deletes a document by ID
 */
export const DeleteById = async <T extends Document>(
  Model: Model<T>,
  id: string | mongoose.Types.ObjectId,
  session?: ClientSession
): Promise<T | null> => {
  try {
    const objectId = makeObjectId(id);
    const options: any = {};

    if (session) {
      options.session = session;
    }

    return (await Model.findByIdAndDelete(objectId, options)) as unknown as T | null;
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Counts documents matching the filter
 */
export const Count = async <T extends Document>(
  Model: Model<T>,
  filter: FilterQuery<T> = {},
  session?: ClientSession
): Promise<number> => {
  try {
    const query = Model.countDocuments(filter);

    if (session) {
      query.session(session);
    }

    const count = await query.exec();
    return count;
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Gets cursor condition for pagination
 */
export const getCursorCondition = (
  cursor: string | { value: any; id: string },
  sortKey: string,
  sortOrder: number
): FilterQuery<any> => {
  const operator = sortOrder === -1 ? "$lt" : "$gt";

  if (sortKey === "_id") {
    return {
      _id: { [operator]: makeObjectId(cursor as string) },
    };
  } else {
    // Convert cursor value to appropriate type
    const cursorObj = cursor as { value: any; id: string };
    let cursorValue = cursorObj.value;

    // Handle Date fields
    if (
      sortKey === "createdAt" ||
      sortKey === "updatedAt" ||
      sortKey.includes("Date") ||
      sortKey.includes("Time")
    ) {
      cursorValue = new Date(cursorObj.value);
    }

    // Handle numeric fields
    if (
      sortKey === "startingBid" ||
      sortKey === "milage" ||
      sortKey === "year" ||
      sortKey === "price"
    ) {
      cursorValue = Number(cursorObj.value);
    }

    // For other fields, we need to handle both the sort field and _id for consistent pagination
    return {
      $or: [
        { [sortKey]: { [operator]: cursorValue } },
        {
          [sortKey]: cursorValue,
          _id: { [operator]: makeObjectId(cursorObj.id) },
        },
      ],
    };
  }
};

/**
 * Gets the next cursor for pagination
 */
export const getNextCursor = (lastItem: any, sortKey: string): string | { value: any; id: string } => {
  if (sortKey === "_id") {
    return lastItem._id.toString();
  } else {
    return {
      value: lastItem[sortKey],
      id: lastItem._id.toString(),
    };
  }
};

/**
 * Performs aggregation with cursor-based pagination
 */
export const AggregateWithCursor = async <T extends Document>(
  Model: Model<T>,
  pipeline: mongoose.PipelineStage[],
  cursor: string | { value: any; id: string } | null,
  limit: number = 20,
  sortKey: string = "_id",
  sortOrder: number = -1,
  session?: ClientSession
): Promise<{
  data: any[];
  pagination: {
    hasMore: boolean;
    nextCursor: string | { value: any; id: string } | null;
    count: number;
  };
}> => {
  try {
    if (cursor) {
      const cursorStage = {
        $match: getCursorCondition(cursor, sortKey, sortOrder),
      };

      const matchIndex = pipeline.findIndex((stage) => (stage as any).$match);
      if (matchIndex !== -1) {
        pipeline.splice(matchIndex + 1, 0, cursorStage);
      } else {
        pipeline.unshift(cursorStage);
      }
    }

    pipeline.push({ $limit: limit + 1 });

    const results = await Aggregate<T>(Model, pipeline, session);

    const hasMore = results.length > limit;
    if (hasMore) {
      results.pop();
    }

    const nextCursor =
      results.length > 0 ? getNextCursor(results[results.length - 1], sortKey) : null;

    return {
      data: results,
      pagination: {
        hasMore,
        nextCursor,
        count: results.length,
      },
    };
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/**
 * Helper function to start a MongoDB transaction
 */
export const startTransaction = async (): Promise<ClientSession> => {
  const session = await mongoose.startSession();
  session.startTransaction();
  return session;
};

/**
 * Helper function to commit a transaction
 */
export const commitTransaction = async (session: ClientSession): Promise<void> => {
  await session.commitTransaction();
  session.endSession();
};

/**
 * Helper function to abort a transaction
 */
export const abortTransaction = async (session: ClientSession): Promise<void> => {
  await session.abortTransaction();
  session.endSession();
};

/**
 * Helper function to execute operations within a transaction
 */
export const withTransaction = async <T>(
  callback: (session: ClientSession) => Promise<T>
): Promise<T> => {
  const session = await startTransaction();
  try {
    const result = await callback(session);
    await commitTransaction(session);
    return result;
  } catch (error) {
    await abortTransaction(session);
    throw error;
  }
};

