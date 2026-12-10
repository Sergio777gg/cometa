import { BadRequestException, HttpException } from '@nestjs/common';
import type { ZodType } from 'zod';

export function validate<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const fields = Object.fromEntries(result.error.issues.map(({ path, message }) => [String(path[0] ?? 'body'), message]));
  throw new BadRequestException({ statusCode: 400, message: 'Revisa los datos enviados.', fields });
}

export function fieldError(statusCode: 400 | 409, field: string, message: string): never {
  throw new HttpException({ statusCode, message, fields: { [field]: message } }, statusCode);
}
