import config from "../../config/config.js";
import AppError from "../../utils/AppError.js";

const handleDuplicateFieldsDB = err => {
  const valueMatch = err.errmsg ? err.errmsg.match(/(["'])(\\?.)*?\1/)[0] : '';
  const message = `Duplicate field value: ${valueMatch}. Please use another value.`;
  return new AppError(message, 400);
};

const handleJWTError = () =>
  new AppError('Invalid token. Please log in again!', 401);

const handleJWTExpiredError = () =>
  new AppError('Your token has expired! Please log in again.', 401);

const globalErrorHandler = (err, req, res, next) => {
  let error = { ...err, message: err.message, name: err.name, code: err.code, statusCode: err.statusCode, status: err.status };

  if (error.code === 11000) error = handleDuplicateFieldsDB(error); 
  if (error.name === 'JsonWebTokenError') error = handleJWTError();
  if (error.name === 'TokenExpiredError') error = handleJWTExpiredError();

  if (!error.isOperational) {
    console.error('FATAL ERROR:', err);
  }

  const statusCode = error.statusCode || 500;

  const response = {
    status: error.status || (statusCode >= 500 ? "error" : "fail"),
    message: error.isOperational ? error.message : "Something went very wrong!",
  };

  if (config.env === "development") {
    response.errorStack = err.stack;
    response.originalError = err;
  }

  res.status(statusCode).json(response);
};

export default globalErrorHandler;
