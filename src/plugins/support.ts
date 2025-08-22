import fp from 'fastify-plugin';
import { FastifyPluginAsync } from 'fastify';

// the use of fastify-plugin is required to be able
// to export the decorators to the outer scope
const supportPlugin: FastifyPluginAsync = fp(async (fastify) => {
  fastify.decorate('someSupport', function () {
    return 'hugs';
  });
});

declare module 'fastify' {
  interface FastifyInstance {
    someSupport(): string;
  }
}

export default supportPlugin;
