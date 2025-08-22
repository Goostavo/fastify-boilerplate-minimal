import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import argon2 from 'argon2';
import { User, toPublicUser } from '../../models/user';

export interface LoginBody {
  username: string;
  password: string;
}

export async function login(
  this: FastifyInstance,
  request: FastifyRequest<{ Body: LoginBody }>,
  reply: FastifyReply
) {
  if (this.config.NODE_ENV === 'development') {
    return reply.code(200).send({ devBypass: true });
  }
  const { username, password } = request.body;
  if (!username || !password) return reply.badRequest('Missing credentials');
  const col = this.mongo.db!.collection<User>('users');
  const user = await col.findOne({ username: username.toLowerCase() });
  if (!user) return reply.unauthorized('Invalid credentials');
  const valid = await argon2.verify(user.passwordHash, password);
  if (!valid) return reply.unauthorized('Invalid credentials');
  const token = await reply.jwtSign({ sub: user._id!.toHexString(), username: user.username });
  return reply.send({ token, user: toPublicUser(user) });
}

export async function ensureAuth(request: FastifyRequest, reply: FastifyReply) {
  const app = request.server as FastifyInstance;
  if (app.config.NODE_ENV === 'development') return; // bypass in dev
  try {
    await request.jwtVerify();
  } catch (e) {
    return reply.unauthorized();
  }
}
