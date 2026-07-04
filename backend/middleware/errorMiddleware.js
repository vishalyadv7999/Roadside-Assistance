const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Server error';

  if (err.name === 'ValidationError') {
    message = Object.values(err.errors)
      .map((error) => error.message)
      .join(', ');
  }

  if (err.code === 11000) {
    res.status(409);
    if (err.keyPattern?.email) {
      message = 'Email is already registered';
    } else if (err.keyPattern?.request) {
      message = 'This request has already been reviewed';
    } else if (err.keyPattern?.registrationNumber) {
      message = 'Registration number already exists for this user';
    } else if (err.keyPattern?.user) {
      message = 'Partner profile already exists';
    } else {
      message = 'Duplicate record already exists';
    }
  }

  if (err.type === 'entity.too.large') {
    res.status(413);
    message = 'Request body is too large';
  }

  res.status(res.statusCode === 200 ? statusCode : res.statusCode).json({
    message,
  });
};

export default errorHandler;
