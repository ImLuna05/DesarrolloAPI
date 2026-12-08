const AppointmentService = require('../services/appointments.service');

const getAll = async (req, res, next) => {
  try {
    const appointments = await AppointmentService.getAllAppointments();
    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const appointment = await AppointmentService.getAppointmentById(Number(req.params.id));
    res.status(200).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const created = await AppointmentService.createAppointment(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const updated = await AppointmentService.updateAppointment(Number(req.params.id), req.body);
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await AppointmentService.deleteAppointment(Number(req.params.id));
    res.status(200).json({ success: true, message: 'Cita eliminada correctamente' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };