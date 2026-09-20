/**
 * Validates a request part (body/params/query) against a Zod schema.
 * On success the parsed (and stripped) value replaces the original.
 */
export const validate =
  (schema, source = 'body') =>
  (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed',
          details: result.error.flatten(),
        },
      });
    }

    req[source] = result.data;
    return next();
  };
