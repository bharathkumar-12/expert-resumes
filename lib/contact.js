import { isEmail } from './resume.js';
import { serviceBySlug } from './services.js';

export const TOPICS = [{ slug: 'general', title: 'A general question' }];
export const MESSAGE_LIMIT = 2000;

/** @returns {{valid: boolean, errors: Record<string,string>, value: object}} */
export function validateContact(input) {
  const v = {
    name: String(input?.name ?? '').trim().slice(0, 100),
    email: String(input?.email ?? '').trim().slice(0, 160),
    topic: serviceBySlug(input?.topic) || input?.topic === 'general' ? String(input.topic) : 'general',
    message: String(input?.message ?? '').trim().slice(0, MESSAGE_LIMIT),
  };
  const errors = {};
  if (!v.name) errors.name = 'Please tell us your name.';
  if (!v.email) errors.email = 'Please enter your email so we can reply.';
  else if (!isEmail(v.email)) errors.email = 'That email address looks incomplete.';
  if (!v.message) errors.message = 'Please write a message.';
  else if (v.message.length < 10) errors.message = 'A little more detail will help us answer well.';
  return { valid: Object.keys(errors).length === 0, errors, value: v };
}

export function topicFromQuery(q) {
  const t = Array.isArray(q) ? q[0] : q;
  return serviceBySlug(t) ? t : 'general';
}
