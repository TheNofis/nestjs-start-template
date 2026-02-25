import { Injectable } from "@nestjs/common";
import { Status, IStatus, IResponse } from "src/shared/types/response.types";

@Injectable()
export class ResponseService {
  constructor() {
    this.startTime = Date.now();
  }

  private startTime: number;
  private response({
    status,
    code,
    content,
    error,
  }: {
    status: Status;
    code: IResponse['code'];
    content?: IStatus['content'];
    error?: IStatus['error'];
  }): IResponse {
    return {
      status,
      content,
      error,
      code,
      time: Date.now() - this.startTime,
    };
  }
  start() {
    this.startTime = Date.now();
  }

  error(
    error: IStatus["error"] = "Not error",
    code: IResponse["code"] = 200
  ): IResponse {
    return this.response({ status: Status.Error, error, code });
  }

  unknown(
    content: IStatus["content"] = "Unknown",
    code: IResponse["code"] = 200
  ): IResponse {
    return this.response({ status: Status.Unknown, content, code });
  }

  success(
    content: IStatus["content"] = "Not content",
    code: IResponse["code"] = 100
  ): IResponse {
    return this.response({ status: Status.Success, content, code });
  }
}
