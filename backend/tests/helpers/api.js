import request from 'supertest';
import { createApp } from '../../src/app.js';

/** Shared supertest instance bound to the app (no port binding needed). */
export const api = request(createApp());
