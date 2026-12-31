const Joi = require('joi');

const calendarBlockValidation = (data) => Joi.object({
  date: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .custom((value, helpers) => {
      const date = new Date(`${value}T00:00:00.000Z`);
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
        ? value
        : helpers.error('date.format');
    })
    .required(),
  reason: Joi.string().trim().min(2).max(120).required(),
  serviceId: Joi.string().hex().length(24).allow('', null),
}).validate(data);

module.exports = { calendarBlockValidation };
