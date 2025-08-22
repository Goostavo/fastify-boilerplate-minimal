import path from 'path';
import AutoLoad from '@fastify/autoload';
import { FastifyInstance, FastifyPluginAsync } from 'fastify';

// Pass --options via CLI arguments in command to enable these options.
export const options = {};

const app: FastifyPluginAsync = async function (fastify: FastifyInstance, opts): Promise<void> {
  // Register plugins
  fastify.register(AutoLoad, {
    dir: path.join(__dirname, 'plugins'),
    options: { ...opts },
  });

  // Register routes
  fastify.register(AutoLoad, {
    dir: path.join(__dirname, 'routes'),
    options: { ...opts },
  });
};

export default app;
