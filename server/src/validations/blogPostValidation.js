const Joi = require('joi');

const blogPostValidation = (data) => {
  const schema = Joi.object({
    title: Joi.string().trim().min(3).max(120).required(),
    excerpt: Joi.string().trim().min(5).max(240).required(),
    content: Joi.string().trim().min(10).max(10000).required(),
    coverImageUrl: Joi.string().uri().allow('').default(''),
    published: Joi.boolean().default(false),
  });

  return schema.validate(data);
};

module.exports = { blogPostValidation };
