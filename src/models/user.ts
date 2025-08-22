import { ObjectId } from 'mongodb';

export interface User {
  _id?: ObjectId;
  username: string; // unique, lowercase
  passwordHash: string; // argon2 hashed password
  displayName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserInput {
  username: string;
  password: string;
  displayName?: string;
}

export interface PublicUser {
  id: string;
  username: string;
  displayName: string;
  createdAt: string;
  updatedAt: string;
}

export function toPublicUser(u: User): PublicUser {
  return {
    id: u._id!.toHexString(),
    username: u.username,
    displayName: u.displayName,
    createdAt: u.createdAt.toISOString(),
    updatedAt: u.updatedAt.toISOString(),
  };
}
