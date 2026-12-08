const ServiceService = require('../services/services.service');

const getAll = async (req, res, next) => {
  try {
    const services = await ServiceService.getAllServices();
    res.status(200).json({ success: true, count: services.length, data: services });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const service = await ServiceService.getServiceById(Number(req.params.id));
    res.status(200).json({ success: true, data: service });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const created = await ServiceService.createService(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const updated = await ServiceService.updateService(Number(req.params.id), req.body);
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await ServiceService.deleteService(Number(req.params.id));
    res.status(200).json({ success: true, message: 'Servicio desactivado correctamente' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };