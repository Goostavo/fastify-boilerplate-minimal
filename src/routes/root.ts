import { FastifyPluginAsync } from 'fastify';

const rootRoute: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    '/',
    {
      schema: {
        response: {
          200: {
            type: 'object',
            properties: {
              root: { type: 'boolean' },
            },
            required: ['root'],
          },
        },
      },
    },
    async () => {
      return { root: true };
    }
  );
};

export default rootRoute;
