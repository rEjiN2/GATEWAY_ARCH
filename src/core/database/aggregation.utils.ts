import mongoose from "mongoose";
import { makeObjectId } from "./db.utils";

/**
 * Aggregation pipeline helper functions
 * These functions help build MongoDB aggregation pipelines in a clean, reusable way
 */

type PipelineStage = mongoose.PipelineStage;

/**
 * Adds a $match stage to the pipeline
 */
export const Match = (query: PipelineStage[], value: any): void => {
  query.push({ $match: value });
};

/**
 * Adds an exact match $match stage
 */
export const ExactMatch = (query: PipelineStage[], field: string, value: any): void => {
  const match = { [field]: value };
  query.push({ $match: match });
};

/**
 * Adds an $in match stage
 */
export const InMatch = (query: PipelineStage[], field: string, values: any[]): void => {
  const match = { [field]: { $in: values } };
  query.push({ $match: match });
};

/**
 * Adds a $nin (not in) match stage
 */
export const NotInMatch = (query: PipelineStage[], field: string, values: any[]): void => {
  const match = { [field]: { $nin: values } };
  query.push({ $match: match });
};

/**
 * Adds an ObjectId match stage
 */
export const IDMatch = (query: PipelineStage[], field: string, value: string | mongoose.Types.ObjectId): void => {
  const match = { [field]: makeObjectId(value) };
  query.push({ $match: match });
};

/**
 * Adds a $ne (not equal) match stage
 */
export const NEMatch = (query: PipelineStage[], field: string, value: any): void => {
  const match = { [field]: { $ne: value } };
  query.push({ $match: match });
};

/**
 * Adds a date range match stage
 */
export const DateMatch = (
  query: PipelineStage[],
  field: string,
  startDate: string | Date,
  endDate: string | Date
): void => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setDate(end.getDate() + 1);

  const match = {
    [field]: {
      $gte: start,
      $lt: end,
    },
  };

  query.push({ $match: match });
};

/**
 * Adds a not null match stage
 */
export const NotNullMatch = (query: PipelineStage[], field: string): void => {
  const match = { [field]: { $exists: true, $nin: [null, ""] } };
  query.push({ $match: match });
};

/**
 * Adds a regex match stage
 */
export const RegexMatch = (query: PipelineStage[], field: string, pattern: string): void => {
  const match = { [field]: { $regex: pattern, $options: "i" } };
  query.push({ $match: match });
};

/**
 * Adds a $lte (less than or equal) match stage
 */
export const LEMatch = (query: PipelineStage[], field: string, value: any): void => {
  const match = { [field]: { $lte: value } };
  query.push({ $match: match });
};

/**
 * Adds a $gte (greater than or equal) match stage
 */
export const GEMatch = (query: PipelineStage[], field: string, value: any): void => {
  const match = { [field]: { $gte: value } };
  query.push({ $match: match });
};

/**
 * Adds a regex search across multiple fields
 */
export const RegexSearch = (query: PipelineStage[], fields: string[], pattern: string): void => {
  const or = fields.map((field) => ({
    [field]: {
      $regex: pattern,
      $options: "i",
    },
  }));

  query.push({
    $match: {
      $or: or,
    },
  });
};

/**
 * Adds a $lookup stage
 */
export const Lookup = (
  query: PipelineStage[],
  fromCollection: string,
  localField: string,
  foreignField: string,
  as: string
): void => {
  query.push({
    $lookup: {
      from: fromCollection,
      localField: localField,
      foreignField: foreignField,
      as: as,
    },
  });
};

/**
 * Adds a $lookup stage with custom pipeline
 */
export const LookupWithPipeline = (
  query: PipelineStage[],
  fromCollection: string,
  letVars: Record<string, any>,
  pipeline: PipelineStage[],
  as: string
): void => {
  query.push({
    $lookup: {
      from: fromCollection,
      let: letVars,
      pipeline: pipeline as any,
      as: as,
    },
  });
};

/**
 * Adds a $lookup stage with extra pipeline
 */
export const LookupWithExtraPipeline = (
  query: PipelineStage[],
  fromCollection: string,
  localField: string,
  foreignField: string,
  as: string,
  extraPipeline: PipelineStage[]
): void => {
  query.push({
    $lookup: {
      from: fromCollection,
      localField: localField,
      foreignField: foreignField,
      as: as,
      pipeline: extraPipeline as any,
    },
  });
};

/**
 * Adds an $unwind stage with preserveNullAndEmptyArrays: true
 */
export const Unwind = (query: PipelineStage[], field: string): void => {
  query.push({
    $unwind: {
      path: field,
      preserveNullAndEmptyArrays: true,
    },
  });
};

/**
 * Adds an $unwind stage with preserveNullAndEmptyArrays: false
 */
export const UnwindWithPreserve = (query: PipelineStage[], field: string): void => {
  query.push({
    $unwind: {
      path: field,
      preserveNullAndEmptyArrays: false,
    },
  });
};

/**
 * Adds an $addFields stage with a single field
 */
export const AddFields = (query: PipelineStage[], fieldName: string, value: any): void => {
  const addFields = { [fieldName]: value };
  query.push({
    $addFields: addFields,
  });
};

/**
 * Adds an $addFields stage with multiple fields
 */
export const AddFieldsObject = (query: PipelineStage[], fields: Record<string, any>): void => {
  query.push({
    $addFields: fields,
  });
};

/**
 * Adds a $project stage
 */
export const Project = (query: PipelineStage[], fields: Record<string, any>): void => {
  query.push({
    $project: fields,
  });
};

/**
 * Adds a $group stage
 */
export const Group = (query: PipelineStage[], fields: Record<string, any>): void => {
  query.push({
    $group: fields,
  });
};

/**
 * Adds a $facet stage
 */
export const Facet = (query: PipelineStage[], fields: Record<string, PipelineStage[]>): void => {
  query.push({
    $facet: fields as any,
  });
};

/**
 * Adds a $sort stage
 */
export const Sort = (query: PipelineStage[], options: Record<string, 1 | -1>): void => {
  query.push({
    $sort: options,
  });
};

/**
 * Adds a $limit stage
 */
export const Limit = (query: PipelineStage[], value: number): void => {
  query.push({
    $limit: value,
  });
};

/**
 * Adds a $skip stage
 */
export const Skip = (query: PipelineStage[], count: number): void => {
  query.push({
    $skip: count,
  });
};

/**
 * Adds a $count stage
 */
export const AddCountStage = (query: PipelineStage[], value: string): void => {
  query.push({
    $count: value,
  });
};

/**
 * Adds a $set stage
 */
export const SetFields = (query: PipelineStage[], fields: Record<string, any>): void => {
  query.push({
    $set: fields,
  });
};

/**
 * Adds a $replaceRoot stage
 */
export const ReplaceRoot = (query: PipelineStage[], value: any): void => {
  query.push({
    $replaceRoot: {
      newRoot: value,
    },
  });
};

/**
 * Adds a $setWindowFields stage
 */
export const AddWindowFields = (
  query: PipelineStage[],
  fieldName: string,
  sortBy: Record<string, 1 | -1>,
  windowOperator: any
): void => {
  const setWindowFieldsStage = {
    $setWindowFields: {
      sortBy: sortBy,
      output: {
        [fieldName]: windowOperator,
      },
    },
  };
  query.push(setWindowFieldsStage);
};

