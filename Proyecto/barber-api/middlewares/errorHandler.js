const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Error interno del servidor';

  // JSON mal formado enviado en el body por express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    status = 400;
    message = 'El cuerpo de la petición no contiene un JSON válido';
  }

  // Errores comunes de MySQL / mysql2
  if (err.code === 'ER_DUP_ENTRY') {
    status = 409;
    message = 'Ya existe un registro con ese valor único';
  } else if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_ROW_IS_REFERENCED_2') {
    status = 400;
    message = 'Operación inválida por restricción de llave foránea';
  } else if (err.code === 'ER_BAD_FIELD_ERROR' || err.code === 'WARN_DATA_TRUNCATED') {
    status = 400;
    message = 'Datos inválidos para uno o más campos';
  } else if (
    err.code === 'ECONNREFUSED' ||
    err.code === 'PROTOCOL_CONNECTION_LOST' ||
    err.code === 'ETIMEDOUT'
  ) {
    status = 503;
    message = 'No se pudo conectar con la base de datos';
  }

  // En producción evita filtrar detalles internos en errores 500
  if (status >= 500 && process.env.NODE_ENV === 'production') {
    message = 'Error interno del servidor';
  }

  const response = {
    success: false,
    message,
  };

  if (err.details) {
    response.details = err.details;
  }

  if (process.env.NODE_ENV !== 'production') {
    response.error = {
      code: err.code || null,
      stack: err.stack,
    };
  }

  console.error(`[${req.method} ${req.originalUrl}] -> ${status}:`, err.message);
  return res.status(status).json(response);
};

module.exports = errorHandler;