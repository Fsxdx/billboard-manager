function errorHandler(err, req, res, next) {
  console.error('Error:', err);

  if (err.message === 'Billboard not found' || err.message === 'Request not found') {
    return res.status(404).json({ error: err.message });
  }

  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message 
  });
}

module.exports = errorHandler;
