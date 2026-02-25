import "express";

declare global {
  namespace Express {
    interface User {
      id: string | number;
      role?: any;
      isBanned?: boolean;
      // Allow additional properties on the user object
      [key: string]: any;
    }

    interface Request {
      user?: User;
      logout(callback: (err: any) => void): void;
      isAuthenticated?(): boolean;
      session: any;
    }
  }
}

export {};

