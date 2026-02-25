import { ForbiddenException } from '@nestjs/common';

export class BannedException extends ForbiddenException {
  constructor(message: string = 'Your account has been banned.') {
    super(message);
  }
}
