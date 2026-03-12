import { Type } from '@sinclair/typebox';

export class GetDeceasedLocationQueryDto {
  originalId: string;

  static readonly schema = Type.Object(
    { originalId: Type.String({ minLength: 3, maxLength: 3 }) },
    { additionalProperties: false },
  );
}
