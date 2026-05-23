module.exports = (req, res, next) => {
  const { text, source, target } = req.body;

  if (text === undefined || text === null) {
    return res.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'The "text" field is required.'
      }
    });
  }

  if (typeof text !== 'string') {
    return res.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'The "text" field must be a string.'
      }
    });
  }

  const trimmedLength = text.trim().length;
  if (trimmedLength === 0) {
    return res.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'The "text" field cannot be empty.'
      }
    });
  }

  if (text.length > 5000) {
    return res.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'The "text" field exceeds the limit of 5000 characters.'
      }
    });
  }

  if (source !== undefined && source !== null) {
    if (typeof source !== 'string' || (!/^[a-zA-Z]{2,3}(-[a-zA-Z]{2,4})?$/.test(source) && source !== 'auto')) {
      return res.status(400).json({
        error: {
          code: 'INVALID_REQUEST',
          message: 'The "source" field must be a valid ISO language code or "auto".'
        }
      });
    }
  }

  if (target === undefined || target === null) {
    return res.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'The "target" field is required.'
      }
    });
  }

  if (typeof target !== 'string' || !/^[a-zA-Z]{2,3}(-[a-zA-Z]{2,4})?$/.test(target)) {
    return res.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'The "target" field must be a valid ISO language code.'
      }
    });
  }

  next();
};
