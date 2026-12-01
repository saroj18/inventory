import { sanitizeUser } from '../../utils/sanitizeUser.js';
import type { User } from './user.model.js';

export type PublicUserDTO = ReturnType<typeof sanitizeUser>;

export function toPublicUser(user: User): PublicUserDTO {
  return sanitizeUser(user);
}
