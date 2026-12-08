const crypto = require('crypto');
const UserModel = require('../models/users.model');

const ALLOWED_ROLES = ['client', 'barber', 'admin'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const createHttpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

const validateId = (id) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw createHttpError(400, 'ID de usuario inválido');
  }
};

const hashPassword = (plainPassword) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plainPassword, salt, 64).toString('hex');
  return `${salt}:${derived}`;
};

const getAllUsers = async () => {
  return UserModel.findAll();
};

const getUserById = async (id) => {
  validateId(id);
  const user = await UserModel.findById(id);
  if (!user) {
    throw createHttpError(404, 'Usuario no encontrado');
  }
  return user;
};

const createUser = async (data) => {
  const { name, email, password, password_hash, phone, role } = data || {};
  const rawPassword = password !== undefined ? password : password_hash;

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    throw createHttpError(400, 'El nombre es obligatorio (mínimo 2 caracteres)');
  }
  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    throw createHttpError(400, 'El correo electrónico no es válido');
  }
  if (!rawPassword || typeof rawPassword !== 'string' || rawPassword.length < 6) {
    throw createHttpError(400, 'La contraseña es obligatoria (mínimo 6 caracteres)');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedRole = role !== undefined ? String(role).trim() : 'client';

  if (!ALLOWED_ROLES.includes(normalizedRole)) {
    throw createHttpError(400, `Rol inválido. Valores permitidos: ${ALLOWED_ROLES.join(', ')}`);
  }

  const duplicate = await UserModel.findByEmail(normalizedEmail);
  if (duplicate) {
    throw createHttpError(409, 'Ya existe un usuario registrado con ese correo');
  }

  try {
    return await UserModel.create({
      name: name.trim(),
      email: normalizedEmail,
      password_hash: hashPassword(rawPassword),
      phone: phone !== undefined && phone !== null && String(phone).trim() !== ''
        ? String(phone).trim()
        : null,
      role: normalizedRole,
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw createHttpError(409, 'Ya existe un usuario registrado con ese correo');
    }
    throw err;
  }
};

const updateUser = async (id, data) => {
  validateId(id);

  const existing = await UserModel.findById(id);
  if (!existing) {
    throw createHttpError(404, 'Usuario no encontrado');
  }

  const payload = data || {};
  const updates = {};

  if (payload.name !== undefined) {
    if (typeof payload.name !== 'string' || payload.name.trim().length < 2) {
      throw createHttpError(400, 'El nombre debe tener al menos 2 caracteres');
    }
    updates.name = payload.name.trim();
  }

  if (payload.email !== undefined) {
    if (typeof payload.email !== 'string' || !EMAIL_REGEX.test(payload.email.trim())) {
      throw createHttpError(400, 'El correo electrónico no es válido');
    }
    const normalizedEmail = payload.email.trim().toLowerCase();
    const emailOwner = await UserModel.findByEmail(normalizedEmail);
    if (emailOwner && emailOwner.id !== id) {
      throw createHttpError(409, 'Ese correo ya está en uso por otro usuario');
    }
    updates.email = normalizedEmail;
  }

  if (payload.phone !== undefined) {
    updates.phone = payload.phone === null || String(payload.phone).trim() === ''
      ? null
      : String(payload.phone).trim();
  }

  if (payload.role !== undefined) {
    const nextRole = String(payload.role).trim();
    if (!ALLOWED_ROLES.includes(nextRole)) {
      throw createHttpError(400, `Rol inválido. Valores permitidos: ${ALLOWED_ROLES.join(', ')}`);
    }
    updates.role = nextRole;
  }

  const rawPassword = payload.password !== undefined ? payload.password : payload.password_hash;
  if (rawPassword !== undefined) {
    if (typeof rawPassword !== 'string' || rawPassword.length < 6) {
      throw createHttpError(400, 'La contraseña debe tener al menos 6 caracteres');
    }
    updates.password_hash = hashPassword(rawPassword);
  }

  try {
    return await UserModel.update(id, updates);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw createHttpError(409, 'Ese correo ya está en uso por otro usuario');
    }
    throw err;
  }
};

const deleteUser = async (id) => {
  validateId(id);
  const existing = await UserModel.findById(id);
  if (!existing) {
    throw createHttpError(404, 'Usuario no encontrado');
  }
  await UserModel.removeById(id);
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};