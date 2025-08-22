import fp from 'fastify-plugin';
import helmet from '@fastify/helmet';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import csrf from '@fastify/csrf-protection';
import cookie from '@fastify/cookie';
import env from '@fastify/env';
import mongodb from '@fastify/mongodb';
import { FastifyPluginAsync } from 'fastify';

declare module 'fastify' {
  interface FastifyInstance {
    config: {
      NODE_ENV: string;
      COOKIE_SECRET: string;
      CORS_ORIGIN: string;
      HOST: string;
      PORT: string;
      MAX_FILE_SIZE_MB: string;
      MAX_FILES: string;
      MAX_FIELDS: string;
      MONGO_DATABASE?: string;
      MONGO_USER?: string;
      MONGO_PWD?: string;
      MONGO_HOST?: string;
    };
  }
}

// Environment schema for @fastify/env
const envSchema = {
  type: 'object',
  required: ['COOKIE_SECRET'],
  properties: {
    NODE_ENV: { type: 'string', default: 'development' },
    COOKIE_SECRET: { type: 'string', minLength: 32 },
    CORS_ORIGIN: { type: 'string', default: 'http://localhost:3000' },
    HOST: { type: 'string', default: '0.0.0.0' },
    PORT: { type: 'string', default: '3000' },
    MAX_FILE_SIZE_MB: { type: 'string', default: '5' },
    MAX_FILES: { type: 'string', default: '5' },
    MAX_FIELDS: { type: 'string', default: '20' },
    MONGO_DATABASE: { type: 'string' },
    MONGO_USER: { type: 'string' },
    MONGO_PWD: { type: 'string' },
    MONGO_HOST: { type: 'string', default: 'mongodb://127.0.0.1:27017' },
  },
};

const securityPlugin: FastifyPluginAsync = fp(async (fastify) => {
  // Load and validate env vars
  if (!fastify.hasDecorator('config')) {
    await fastify.register(env, { schema: envSchema, dotenv: true });
    if (!fastify.config.COOKIE_SECRET && process.env.NODE_ENV === 'test') {
      // Provide deterministic secret for tests if not supplied
      fastify.config.COOKIE_SECRET = 'test-cookie-secret-test-cookie-secret-1234';
    }

    if (!fastify.config.MONGO_DATABASE) {
      if (fastify.config.NODE_ENV === 'test') fastify.config.MONGO_DATABASE = 'my-test';
      else if (fastify.config.NODE_ENV === 'development') fastify.config.MONGO_DATABASE = 'my-dev';
    }
  }

  // MongoDB connection (register after env defaults applied)
  if (fastify.config.MONGO_DATABASE) {
    const buildMongoUrl = () => {
      const base = fastify.config.MONGO_HOST || 'mongodb://127.0.0.1:27017';
      const db = fastify.config.MONGO_DATABASE;
      const hasProtocol = base.startsWith('mongodb://') || base.startsWith('mongodb+srv://');
      const protocol = base.startsWith('mongodb+srv://') ? 'mongodb+srv://' : 'mongodb://';
      const hostPart = hasProtocol ? base.replace(/^mongodb(?:\+srv)?:\/\//, '') : base;
      const auth =
        fastify.config.MONGO_USER && fastify.config.MONGO_PWD
          ? `${encodeURIComponent(fastify.config.MONGO_USER)}:${encodeURIComponent(fastify.config.MONGO_PWD)}@`
          : '';
      // Avoid double appending db if user already added a trailing /dbname
      if (/\/[A-Za-z0-9_-]+$/.test(hostPart)) return `${protocol}${auth}${hostPart}`;
      return `${protocol}${auth}${hostPart}/${db}`;
    };

    fastify.register(mongodb, {
      forceClose: true,
      url: buildMongoUrl(),
    });
  }

  // Cookies (required for CSRF if using cookie/session based flows)
  fastify.register(cookie, {
    secret: fastify.config.COOKIE_SECRET,
    hook: 'onRequest',
  });

  // Secure headers
  fastify.register(helmet, {
    contentSecurityPolicy: false, // enable & customize when ready
  });

  // CORS (tighten in production)
  fastify.register(cors, {
    origin: fastify.config.CORS_ORIGIN,
    credentials: true,
  });

  // Multipart handling with env-configurable limits
  const maxFileSize = Number(fastify.config.MAX_FILE_SIZE_MB) * 1024 * 1024 || 5 * 1024 * 1024;
  const maxFiles = Number(fastify.config.MAX_FILES) || 5;
  const maxFields = Number(fastify.config.MAX_FIELDS) || 20;
  fastify.register(multipart, {
    limits: {
      fileSize: maxFileSize,
      files: maxFiles,
      fields: maxFields,
    },
  });

  // CSRF protection (after cookie)
  fastify.register(csrf, {
    cookieOpts: {
      signed: true,
      httpOnly: true,
      sameSite: 'lax',
      secure: fastify.config.NODE_ENV === 'production',
    },
  });
});

export default securityPlugin;
