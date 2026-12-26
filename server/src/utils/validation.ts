import {ErrorHandler} from "../errors/ErrorHandler"

// Helper function to validate if the input data is a valid integer number
export function parseId(value: unknown): number{
    const id = Number(value);
    if ( !Number.isInteger(id) || id < 1)
        throw new ErrorHandler(400, "Invalid Number");
    return id;
}

// Helper function to valide if the input data is a non empty string
export function queryString(value:unknown) : string | undefined{
    if ( typeof(value) === "string" && value.trim()!== "")
        return value.trim();
    return undefined
}

// Helper function to validate if the input string is a valid permitted value
export function requireEnum<T extends string>(value: unknown, field: string, allowed: readonly T[]): T {
  if (typeof value !== "string" || !allowed.includes(value as T)) {
    throw new ErrorHandler(400, `${field} must be one of: ${allowed.join(", ")}`);
  }
  return value as T;
}

/*
** Helper function to validate if an input string is non empty and within character limits
** if specificed, if not between 1 and 255 characters
*/
export function requireString(value: unknown, field: string, opts: { min?: number; max?: number } = {}): string {
  const { min = 1, max = 255 } = opts;
  console.log("reqString function : value = ", value);
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ErrorHandler(400, `${field} is required`);
  }
  const trimmed = value.trim();
  if (trimmed.length < min) throw new ErrorHandler(400, `${field} must be at least ${min} characters`);
  if (trimmed.length > max) throw new ErrorHandler(400, `${field} must be at most ${max} characters`);
  return trimmed;
}

// Helper function to validate if input data is a number and is within the range if specified
export function requireInt(value: unknown, field: string, opts: { min: number; max: number }): number {
  const num = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  if (typeof num !== "number" || !Number.isInteger(num)) {
    throw new ErrorHandler(400, `${field} must be a whole number`);
  }
  if (num < opts.min || num > opts.max) {
    throw new ErrorHandler(400, `${field} must be between ${opts.min} and ${opts.max}`);
  }
  return num;
}

// Helper function to validate if input data is a valid date

export function requireDate(value: unknown, field: string): Date {
  if (typeof value !== "string" && !(value instanceof Date)) {
    throw new ErrorHandler(400, `${field} is required`);
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new ErrorHandler(400, `${field} must be a valid date`);
  return date;
}

export function optionalString(value: unknown, field: string, max = 255): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || (typeof value === "string" && value.trim() === "")) return null;
  if (typeof value !== "string") throw new ErrorHandler(400, `${field} must be text`);
  const trimmed = value.trim();
  if (trimmed.length > max) throw new ErrorHandler(400, `${field} must be at most ${max} characters`);
  return trimmed;
}