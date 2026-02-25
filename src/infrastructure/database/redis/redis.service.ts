import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createClient } from "redis";

@Injectable()
export class RedisService {
  private readonly logger = new Logger(RedisService.name);
  private redisClient: any;

  constructor(private readonly configService: ConfigService) {
    this.redisClient = createClient({
      url: `redis://${configService.get<string>(
        "db.redisHost"
      )}:${configService.get<number>("db.redisPort")}`
    });
    this.redisClient.on("error", () => {
      this.logger.error("Redis connection error");
    });
    this.redisClient.on("connect", () => {
      this.logger.log("Redis connected");
    });
  }

  onModuleInit() {
    this.redisClient.connect();
  }

  onModuleDestroy() {
    this.redisClient.disconnect();
  }

  get client() {
    return this.redisClient;
  }

  async get<T>(key: string): Promise<T | null> {
    return (await JSON.parse(await this.redisClient.get(key))) || null;
  }

  async set(
    key: string,
    value: string,
    expiresIn: number = this.configService.get<number>("db.cacheTTL") as number
  ): Promise<void> {
    await this.redisClient.set(key, value, { EX: expiresIn });
  }

  async flushall(): Promise<void> {
    await this.redisClient.flushAll();
  }

  async delete(key: string): Promise<void> {
    await this.redisClient.del(key);
  }

  async exists(key: string): Promise<boolean> {
    const result = await this.redisClient.exists(key);
    return result === 1;
  }

  async getCachedData(
    key: string,
    fetchFunction: () => Promise<any>,
    ex: number = this.configService.get<number>("db.cacheTTL") as number
  ) {
    const cache = await this.redisClient.get(key);

    if (cache) return JSON.parse(cache);

    const data = await fetchFunction();
    this.set(key, JSON.stringify(data), ex).catch(() =>
      this.logger.error("Redis set error")
    );
    return data;
  }
}
