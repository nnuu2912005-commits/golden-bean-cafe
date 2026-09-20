import { asyncHandler } from '../utils/asyncHandler.js';
import * as contactService from '../services/contact.service.js';

/** POST /api/contact */
export const create = asyncHandler(async (req, res) => {
  const message = await contactService.createContactMessage(req.body);
  res.status(201).json({
    success: true,
    message: 'Thanks for reaching out — we will get back to you soon.',
    data: message,
  });
});
