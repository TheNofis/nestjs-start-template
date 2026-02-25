// Lightweight Prometheus-like metrics used by PrometheusMiddleware.
// This implementation is intentionally minimal and does not depend on
// any external metrics library to avoid adding runtime dependencies.

type CounterLabels = [method: string, route: string, statusCode: string];

class Counter {
  // Matches the usage: requestCounter.labels(...).inc()
  labels(..._labels: CounterLabels) {
    return {
      inc: (_value?: number) => {
        // no-op metric increment
      }
    };
  }
}

class Histogram {
  // Matches the usage: const end = requestDurationHistogram.startTimer(); end({ ... })
  startTimer() {
    return (_labels: {
      method: string;
      route: string;
      status_code: string;
    }) => {
      // no-op timer
    };
  }
}

export const requestCounter = new Counter();
export const requestDurationHistogram = new Histogram();

