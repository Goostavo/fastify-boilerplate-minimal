import { FastifyPluginAsync } from 'fastify';
import { ensureAuth, login, LoginBody } from '../controllers/auth/auth';

const authRoutes: FastifyPluginAsync = async function (fastify) {
  fastify.post<{ Body: LoginBody }>(
    '/login',
    {
      schema: {
        body: {
          type: 'object',
          required: ['username', 'password'],
          properties: {
            username: { type: 'string' },
            password: { type: 'string' },
          },
        },
      },
    },
    function (req, reply) {
      return login.call(this, req, reply);
    }
  );

  fastify.get('/protected/ping', { preHandler: [ensureAuth] }, async () => ({ pong: true }));
};

export default authRoutes;