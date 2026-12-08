const ServiceModel = require('../models/services.model');

const createHttpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

const getAllServices = async () => {
  return ServiceModel.findAllActive();
};

const getServiceById = async (id) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw createHttpError(400, 'ID de servicio inválido');
  }
  const service = await ServiceModel.findById(id);
  if (!service || !service.is_active) {
    throw createHttpError(404, 'Servicio no encontrado');
  }
  return service;
};

const createService = async (data) => {
  const { name, description, duration_minutes, price } = data;
  const parsedDuration = Number(duration_minutes);
  const parsedPrice = Number(price);

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    throw createHttpError(400, 'El nombre del servicio es obligatorio (mínimo 2 caracteres)');
  }
  if (!Number.isInteger(parsedDuration) || parsedDuration <= 0) {
    throw createHttpError(400, 'La duración debe ser un número entero mayor a 0 minutos');
  }
  if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
    throw createHttpError(400, 'El precio debe ser un número válido mayor o igual a 0');
  }

  return ServiceModel.create({
    name: name.trim(),
    description: description ? String(description).trim() : null,
    duration_minutes: parsedDuration,
    price: parsedPrice,
  });
};

const updateService = async (id, data) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw createHttpError(400, 'ID de servicio inválido');
  }
  const existing = await ServiceModel.findById(id);
  if (!existing) {
    throw createHttpError(404, 'Servicio no encontrado');
  }

  const nextDuration =
    data.duration_minutes !== undefined ? Number(data.duration_minutes) : existing.duration_minutes;
  const nextPrice =
    data.price !== undefined ? Number(data.price) : Number(existing.price);

  if (!Number.isInteger(nextDuration) || nextDuration <= 0 || Number.isNaN(nextPrice) || nextPrice < 0) {
    throw createHttpError(400, 'Duración o precio inválidos');
  }

  const updatedData = {
    name: data.name !== undefined ? String(data.name).trim() : existing.name,
    description: data.description !== undefined ? data.description : existing.description,
    duration_minutes: nextDuration,
    price: nextPrice,
    is_active: data.is_active !== undefined ? Boolean(data.is_active) : Boolean(existing.is_active),
  };

  if (updatedData.name.length < 2) {
    throw createHttpError(400, 'El nombre del servicio debe tener al menos 2 caracteres');
  }

  return ServiceModel.update(id, updatedData);
};

const deleteService = async (id) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw createHttpError(400, 'ID de servicio inválido');
  }
  const existing = await ServiceModel.findById(id);
  if (!existing || !existing.is_active) {
    throw createHttpError(404, 'Servicio no encontrado');
  }
  await ServiceModel.softDelete(id);
};

module.exports = {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};