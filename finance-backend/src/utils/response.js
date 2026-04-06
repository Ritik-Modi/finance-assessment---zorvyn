export const success = (res, data, statusCode = 200, message = 'Success') =>
  res.status(statusCode).json({ success: true, message, data })

export const error = (res, message = 'Something went wrong', statusCode = 400) =>
  res.status(statusCode).json({ success: false, error: message })
