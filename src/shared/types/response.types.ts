export interface IStatus {
  content?: object | string;
  error?: Error | string | object;
}

export interface IResponse extends IStatus {
  status: string;
  code: number;
  time: number;
}

export enum Status {
  Success = 'Success',
  Error = 'Error',
  Unknown = 'Unknown',
}
