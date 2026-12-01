// Validates body / query / params with zod and stores the parsed result in
// req.validated. Zod strips unknown keys, so clients can't sneak in fields
// like `seller`, `status` or `reportCount` (mass assignment).
export const validate = (schemas) => (req, res, next) => {
  try {
    req.validated = {
      body: schemas.body ? schemas.body.parse(req.body ?? {}) : req.body,
      query: schemas.query ? schemas.query.parse(req.query) : req.query,
      params: schemas.params ? schemas.params.parse(req.params) : req.params,
    };
    next();
  } catch (err) {
    next(err);
  }
};
