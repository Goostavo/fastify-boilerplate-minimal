import { FastifyPluginAsync } from 'fastify';

const exampleRoute: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    '/',
    {
      schema: {
        response: {
          200: { type: 'string' },
        },
      },
    },
    async () => 'this is an example'
  );
};

export default exampleRoute;
