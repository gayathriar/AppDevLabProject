import {ErrorHandler} from "../errors/ErrorHandler"
export function parseId(value: unknown): number{
    const id = Number(value);
    if ( !Number.isInteger(id) || id < 1)
        throw new ErrorHandler(400, "Invalid Number");
    return id;
}

export function queryString(value:unknown) : string | undefined{
    if ( typeof(value) === "string" && value.trim()!== "")
        return value.trim();
    return undefined
}

export function requireEnum<T extends string>(value: unknown, field: string, allowed: readonly T[]): T {
  if (typeof value !== "string" || !allowed.includes(value as T)) {
    throw new ErrorHandler(400, `${field} must be one of: ${allowed.join(", ")}`);
  }
  return value as T;
}