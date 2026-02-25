import { Request } from "express";

export interface RequestUser {
  id: string | number;
  isBanned?: boolean;
  role?: any;
  // Allow attaching arbitrary user properties
  [key: string]: any;
}

export interface RequestWithUser extends Request {
  user?: RequestUser;
}

