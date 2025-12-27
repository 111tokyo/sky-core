import { integer, json, pgEnum, pgTable, text } from 'drizzle-orm/pg-core';
import type { Afk, Language, Status, Subscription } from '../../typings/types';
import { DEFAULT_USER_STATUS_EMOJI, DEFAULT_USER_STATUS_TEXT } from '../common/constants';
export const languageEnum = pgEnum('language_enum', ['en-US', 'fr-FR']);

export const users = pgTable('users', {
  id: text('id').primaryKey().notNull().unique(),

  token: text('token').notNull().unique(),

  name: text('name').notNull().unique(),

  color: integer('color'),

  language: languageEnum('language').notNull().default('en-US').$type<Language>(),

  sponsorshipCode: text('sponsorship_code')
    .notNull()
    .unique()
    .$defaultFn(() => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      const getRandomPart = () =>
        Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');

      return `${getRandomPart()}-${getRandomPart()}`;
    }),

  status: json('status').$type<Status>().default({
    emoji: DEFAULT_USER_STATUS_EMOJI,
    text: DEFAULT_USER_STATUS_TEXT,
  }),

  premium: json('premium').$type<Subscription>().notNull().default({
    expireDate: null,
    active: false,
  }),

  afk: json('afk').$type<Afk>().notNull().default({
    message: null,
    isAfk: false,
    messages: [],
    duration: null,
  }),
});
