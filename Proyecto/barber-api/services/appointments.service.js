const AppointmentModel = require('../models/appointments.model');
const UserModel = require('../models/users.model');
const ServiceModel = require('../models/services.model');

const ALLOWED_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];

const createHttpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

const validateId = (id, label = 'ID') => {
  if (!Number.isInteger(id) || id <= 0) {
    throw createHttpError(400, `${label} inválido`);
  }
};

const parseDate = (value, fieldName) => {
  if (!value || typeof value !== 'string') {
    throw createHttpError(400, `${fieldName} es obligatorio`);
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw createHttpError(400, `${fieldName} no tiene una fecha/hora válida`);
  }
  return parsed;
};

const formatMySqlDateTime = (dateObj) => {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())} ` +
    `${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}:${pad(dateObj.getSeconds())}`
  );
};

const getAllAppointments = async () => {
  return AppointmentModel.findAll();
};

const getAppointmentById = async (id) => {
  validateId(id, 'ID de cita');
  const appointment = await AppointmentModel.findById(id);
  if (!appointment) {
    throw createHttpError(404, 'Cita no encontrada');
  }
  return appointment;
};

const createAppointment = async (data) => {
  const {
    client_id,
    barber_id,
    service_id,
    start_datetime,
    end_datetime,
    status,
    notes,
  } = data || {};

  const clientId = Number(client_id);
  const barberId = Number(barber_id);
  const serviceId = Number(service_id);

  validateId(clientId, 'client_id');
  validateId(barberId, 'barber_id');
  validateId(serviceId, 'service_id');

  if (clientId === barberId) {
    throw createHttpError(400, 'El cliente y el barbero no pueden ser el mismo usuario');
  }

  const startDate = parseDate(start_datetime, 'start_datetime');

  const [client, barber, service] = await Promise.all([
    UserModel.findById(clientId),
    UserModel.findById(barberId),
    ServiceModel.findById(serviceId),
  ]);

  if (!client) {
    throw createHttpError(404, 'El cliente indicado no existe');
  }
  if (!barber) {
    throw createHttpError(404, 'El barbero indicado no existe');
  }
  if (!service || !service.is_active) {
    throw createHttpError(404, 'El servicio indicado no existe o está inactivo');
  }

  let endDate;
  if (end_datetime !== undefined && end_datetime !== null && end_datetime !== '') {
    endDate = parseDate(end_datetime, 'end_datetime');
  } else {
    const durationMs = Number(service.duration_minutes || 30) * 60 * 1000;
    endDate = new Date(startDate.getTime() + durationMs);
  }

  if (endDate <= startDate) {
    throw createHttpError(400, 'end_datetime debe ser posterior a start_datetime');
  }

  const normalizedStatus = status !== undefined ? String(status).trim() : 'pending';
  if (!ALLOWED_STATUSES.includes(normalizedStatus)) {
    throw createHttpError(
      400,
      `Estado inválido. Valores permitidos: ${ALLOWED_STATUSES.join(', ')}`
    );
  }

  try {
    return await AppointmentModel.create({
      client_id: clientId,
      barber_id: barberId,
      service_id: serviceId,
      start_datetime: formatMySqlDateTime(startDate),
      end_datetime: formatMySqlDateTime(endDate),
      status: normalizedStatus,
      notes: notes !== undefined && notes !== null && String(notes).trim() !== ''
        ? String(notes).trim().slice(0, 255)
        : null,
    });
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      throw createHttpError(400, 'Alguna referencia de usuario o servicio no existe');
    }
    throw err;
  }
};

const updateAppointment = async (id, data) => {
  validateId(id, 'ID de cita');

  const existing = await AppointmentModel.findById(id);
  if (!existing) {
    throw createHttpError(404, 'Cita no encontrada');
  }

  const payload = data || {};
  const updates = {};

  const nextClientId = payload.client_id !== undefined ? Number(payload.client_id) : existing.client_id;
  const nextBarberId = payload.barber_id !== undefined ? Number(payload.barber_id) : existing.barber_id;
  const nextServiceId = payload.service_id !== undefined ? Number(payload.service_id) : existing.service_id;

  if (payload.client_id !== undefined) {
    validateId(nextClientId, 'client_id');
    const client = await UserModel.findById(nextClientId);
    if (!client) {
      throw createHttpError(404, 'El cliente indicado no existe');
    }
    updates.client_id = nextClientId;
  }

  if (payload.barber_id !== undefined) {
    validateId(nextBarberId, 'barber_id');
    const barber = await UserModel.findById(nextBarberId);
    if (!barber) {
      throw createHttpError(404, 'El barbero indicado no existe');
    }
    updates.barber_id = nextBarberId;
  }

  if (nextClientId === nextBarberId) {
    throw createHttpError(400, 'El cliente y el barbero no pueden ser el mismo usuario');
  }

  if (payload.service_id !== undefined) {
    validateId(nextServiceId, 'service_id');
    const service = await ServiceModel.findById(nextServiceId);
    if (!service || !service.is_active) {
      throw createHttpError(404, 'El servicio indicado no existe o está inactivo');
    }
    updates.service_id = nextServiceId;
  }

  const startDate =
    payload.start_datetime !== undefined
      ? parseDate(payload.start_datetime, 'start_datetime')
      : new Date(existing.start_datetime);

  const endDate =
    payload.end_datetime !== undefined
      ? parseDate(payload.end_datetime, 'end_datetime')
      : new Date(existing.end_datetime);

  if (payload.start_datetime !== undefined || payload.end_datetime !== undefined) {
    if (endDate <= startDate) {
      throw createHttpError(400, 'end_datetime debe ser posterior a start_datetime');
    }
    if (payload.start_datetime !== undefined) {
      updates.start_datetime = formatMySqlDateTime(startDate);
    }
    if (payload.end_datetime !== undefined) {
      updates.end_datetime = formatMySqlDateTime(endDate);
    }
  }

  if (payload.status !== undefined) {
    const nextStatus = String(payload.status).trim();
    if (!ALLOWED_STATUSES.includes(nextStatus)) {
      throw createHttpError(
        400,
        `Estado inválido. Valores permitidos: ${ALLOWED_STATUSES.join(', ')}`
      );
    }
    updates.status = nextStatus;
  }

  if (payload.notes !== undefined) {
    updates.notes =
      payload.notes === null || String(payload.notes).trim() === ''
        ? null
        : String(payload.notes).trim().slice(0, 255);
  }

  try {
    return await AppointmentModel.update(id, updates);
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      throw createHttpError(400, 'Alguna referencia de usuario o servicio no existe');
    }
    throw err;
  }
};

const deleteAppointment = async (id) => {
  validateId(id, 'ID de cita');
  const existing = await AppointmentModel.findById(id);
  if (!existing) {
    throw createHttpError(404, 'Cita no encontrada');
  }
  await AppointmentModel.removeById(id);
};

module.exports = {
  getAllAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
};