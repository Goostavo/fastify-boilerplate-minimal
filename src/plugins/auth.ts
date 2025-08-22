import fp from 'fastify-plugin';
import jwt from '@fastify/jwt';

declare module 'fastify' {
  interface FastifyInstance {
    authDisabled: boolean;
  }
}

const authPlugin = fp(async (fastify) => {
  const disable = fastify.config.NODE_ENV === 'development';
  fastify.decorate('authDisabled', disable);

  if (!disable) {
    fastify.register(jwt, {
      secret: fastify.config.COOKIE_SECRET,
      cookie: { cookieName: 'token', signed: false },
    });
  }

  // Routes moved to routes/auth.ts
});

export default authPlugin;
