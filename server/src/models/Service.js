const mongoose = require('mongoose');

const normalizeTitle = (title = '') => String(title)
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase();

const isPanelCountService = (title) => [
  'limpeza de placas solares',
  'manutencao corretiva',
  'instalacao de sistema solar',
].includes(normalizeTitle(title));

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Service title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Service description is required'],
    },
    durationMinutes: {
      type: Number,
      required: [true, 'Duration in minutes is required'],
      min: 15,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    requiresPanelCount: {
      type: Boolean,
      default() {
        return isPanelCountService(this.title);
      },
    },
    panelPricingEnabled: {
      type: Boolean,
      default() {
        return normalizeTitle(this.title).includes('limpeza');
      },
    },
    panelRates: {
      type: new mongoose.Schema({
        upTo20: { type: Number, min: 0, default: 30 },
        from21To30: { type: Number, min: 0, default: 25 },
        above30: { type: Number, min: 0, default: 22 },
      }, { _id: false }),
      default() {
        return this.panelPricingEnabled || normalizeTitle(this.title).includes('limpeza')
          ? {}
          : undefined;
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);