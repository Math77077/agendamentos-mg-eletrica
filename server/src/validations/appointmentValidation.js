const Joi = require('joi');

const appointmentValidation = (data, isAdmin = false) => {
  const schema = Joi.object({
    serviceId: Joi.string().hex().length(24).required(),
    appointmentDate: Joi.date().iso().greater('now').required(),
    name: Joi.string().trim().min(2).max(100).required(),
    phone: Joi.string().pattern(/^[0-9]{10,11}$/).required(),
    address: Joi.string().min(5).required(),
    notes: Joi.string().trim().max(1000).allow('', null),
    panelCount: Joi.number().integer().min(1),
    manualPrice: isAdmin ? Joi.number().min(0) : Joi.forbidden(),
  });
  return schema.validate(data);
};

const appointmentUpdateValidation = (data) => {
  const schema = Joi.object({
    serviceId: Joi.string().hex().length(24).required(),
    name: Joi.string().trim().min(2).max(100).required(),
    phone: Joi.string().pattern(/^[0-9]{10,11}$/).required(),
    address: Joi.string().trim().min(5).required(),
    appointmentDate: Joi.alternatives().try(
      Joi.string().pattern(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/),
      Joi.date().iso()
    ).required(),
    notes: Joi.string().trim().max(1000).allow('', null),
    panelCount: Joi.number().integer().min(1),
    manualPrice: Joi.number().min(0).allow(null),
  });
  return schema.validate(data);
};

module.exports = { appointmentValidation, appointmentUpdateValidation };