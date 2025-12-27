import { eq } from 'drizzle-orm';
import type { Language, NewUserRegistrationData } from '../../../typings/types';
import { decryptToken, encryptToken } from '../../common/utils';
import db from '../client';
import { users } from '../schema';

export const getUsers = () => db.select().from(users);

export const getAfk = async (userId: string) =>
  (await db.select().from(users).where(eq(users.id, userId)).limit(1))[0]?.afk;

export const getUser = async (userId: string) => {
  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (result[0]) result[0].token = decryptToken(result[0].token);
  return result[0];
};

export const setLanguage = (userId: string, language: Language) =>
  db.update(users).set({ language }).where(eq(users.id, userId)).execute();

export const disableAfk = (userId: string, message: string) =>
  db
    .update(users)
    .set({ afk: { isAfk: false, message, messages: [], duration: null } })
    .where(eq(users.id, userId))
    .execute();

export const enableAfk = (userId: string, message: string, duration: number | string) =>
  db
    .update(users)
    .set({ afk: { isAfk: true, message, messages: [], duration } })
    .where(eq(users.id, userId))
    .execute();

export const setColor = (userId: string, color: number | null) =>
  db.update(users).set({ color }).where(eq(users.id, userId)).execute();

export const deleteUser = (userId: string) => db.delete(users).where(eq(users.id, userId)).execute();

export const createUser = (newUser: NewUserRegistrationData) =>
  db
    .insert(users)
    .values({ id: newUser.id, name: newUser.name, token: encryptToken(newUser.token) })
    .execute();
