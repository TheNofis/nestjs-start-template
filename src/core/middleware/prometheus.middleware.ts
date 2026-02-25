import { Injectable, NestMiddleware } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import {
  requestCounter,
  requestDurationHistogram
} from "src/infrastructure/monitoring/prometheus.metrics";

@Injectable()
export class PrometheusMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const end = requestDurationHistogram.startTimer();

    res.on("finish", () => {
      requestCounter
        .labels(
          req.method,
          req.route ? req.route.path : req.path,
          res.statusCode.toString()
        )
        .inc();

      end({
        method: req.method,
        route: req.route ? req.route.path : req.path,
        status_code: res.statusCode.toString()
      });
    });

    next();
  }
}
