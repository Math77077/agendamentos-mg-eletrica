const CalendarBlock = require('../models/CalendarBlock');
const Service = require('../models/Service');
const { calendarBlockValidation } = require('../validations/calendarBlockValidation');

const emitAvailabilityChanged = (req) => {
  const io = req.app.get('io');
  if (io) {
    io.emit('availability_changed');
  }
};

const getCalendarBlocks = async (req, res) => {
  try {
    const blocks = await CalendarBlock.find()
      .populate('service', 'title')
      .sort({ monthDay: 1, date: 1 });
    res.status(200).json(blocks);
  } catch (error) {
    res.status(500).json({ message: 'Não foi possível carregar os dias indisponíveis.' });
  }
};

const saveCalendarBlock = async (req, res, isCreate) => {
  const { error } = calendarBlockValidation(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  const { date, reason, serviceId } = req.body;
  const service = serviceId ? await Service.findById(serviceId) : null;
  if (serviceId && (!service || (isCreate && !service.isActive))) {
    return res.status(404).json({ message: 'O serviço selecionado não está disponível.' });
  }

  const block = isCreate
    ? new CalendarBlock({ createdBy: req.user.id })
    : await CalendarBlock.findById(req.params.id);
  if (!block) {
    return res.status(404).json({ message: 'Dia indisponível não encontrado.' });
  }

  block.date = date;
  block.monthDay = date.slice(5);
  block.reason = reason.trim();
  block.service = service?._id || null;
  await block.save();
  await block.populate('service', 'title');

  emitAvailabilityChanged(req);
  return res.status(isCreate ? 201 : 200).json(block);
};

const createCalendarBlock = async (req, res) => {
  try {
    await saveCalendarBlock(req, res, true);
  } catch (error) {
    res.status(500).json({ message: 'Não foi possível salvar o dia indisponível.' });
  }
};

const updateCalendarBlock = async (req, res) => {
  try {
    await saveCalendarBlock(req, res, false);
  } catch (error) {
    res.status(500).json({ message: 'Não foi possível atualizar o dia indisponível.' });
  }
};

const deleteCalendarBlock = async (req, res) => {
  try {
    const block = await CalendarBlock.findById(req.params.id);
    if (!block) {
      return res.status(404).json({ message: 'Dia indisponível não encontrado.' });
    }

    await block.deleteOne();
    emitAvailabilityChanged(req);
    return res.status(200).json({ message: 'Dia indisponível removido.' });
  } catch (error) {
    return res.status(500).json({ message: 'Não foi possível remover o dia indisponível.' });
  }
};

module.exports = {
  getCalendarBlocks,
  createCalendarBlock,
  updateCalendarBlock,
  deleteCalendarBlock,
};
