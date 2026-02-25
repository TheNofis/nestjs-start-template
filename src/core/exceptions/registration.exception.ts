import { ForbiddenException } from '@nestjs/common';

export class RegistrationException extends ForbiddenException {
  constructor(message: string = 'Your registration is not complete.') {
    super(message);
  }
}
