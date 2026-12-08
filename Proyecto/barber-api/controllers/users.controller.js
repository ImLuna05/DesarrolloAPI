const UserService = require('../services/users.service');

const getAll = async (req, res, next) => {
  try {
    const users = await UserService.getAllUsers();
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const user = await UserService.getUserById(Number(req.params.id));
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const created = await UserService.createUser(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const updated = await UserService.updateUser(Number(req.params.id), req.body);
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await UserService.deleteUser(Number(req.params.id));
    res.status(200).json({ success: true, message: 'Usuario eliminado correctamente' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };