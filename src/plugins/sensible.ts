import fp from 'fastify-plugin';
import sensible from '@fastify/sensible';
import { FastifyPluginAsync } from 'fastify';

// This plugin adds utilities to handle http errors
// https://github.com/fastify/fastify-sensible
const sensiblePlugin: FastifyPluginAsync = fp(async (fastify) => {
  fastify.register(sensible);
});

export default sensiblePlugin;
