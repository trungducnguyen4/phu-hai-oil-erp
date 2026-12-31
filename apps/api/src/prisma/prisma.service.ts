import { Injectable, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
    // Production SQLite tuning: WAL mode for concurrent reads + 5s busy timeout
    await this.$queryRawUnsafe("PRAGMA journal_mode = WAL;");
    await this.$queryRawUnsafe("PRAGMA busy_timeout = 5000;");
    await this.$queryRawUnsafe("PRAGMA synchronous = NORMAL;");
    await this.$queryRawUnsafe("PRAGMA foreign_keys = ON;");
  }
}
