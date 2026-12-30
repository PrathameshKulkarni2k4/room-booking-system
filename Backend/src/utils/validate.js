import mongoose from "mongoose";
import { ApiError } from "./ApiError.js";

// Reject a malformed :id before it reaches Mongoose, so it becomes a 400
// instead of a CastError turned 500.
export const assertObjectId = (value, label = "id") => {
  if (!mongoose.isValidObjectId(value)) {
    throw new ApiError(400, `Invalid ${label}`);
  }
};

export const isValidObjectId = (value) => mongoose.isValidObjectId(value);
