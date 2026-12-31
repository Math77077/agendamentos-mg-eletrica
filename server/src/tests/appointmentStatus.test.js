jest.mock('../models/Appointment', () => ({
  findById: jest.fn(),
}));
jest.mock('../models/Service', () => ({}));

const Appointment = require('../models/Appointment');
const { updateAppointmentStatus } = require('../controllers/appointmentController');

describe('updateAppointmentStatus', () => {
  it('does not allow a cancelled appointment to be marked as completed', async () => {
    const appointment = {
      status: 'cancelled',
      save: jest.fn(),
    };
    Appointment.findById.mockResolvedValue(appointment);

    const req = {
      body: { status: 'completed' },
      params: { id: 'appointment-123' },
      app: { get: jest.fn() },
    };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await updateAppointmentStatus(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Cancelled appointments cannot be marked as completed',
    });
    expect(appointment.save).not.toHaveBeenCalled();
  });

  it('saves an optional manual price when confirming an appointment', async () => {
    const appointment = {
      status: 'pending',
      save: jest.fn().mockResolvedValue(undefined),
    };
    Appointment.findById.mockResolvedValue(appointment);

    const req = {
      body: { status: 'confirmed', manualPrice: 125.5 },
      params: { id: 'appointment-123' },
      app: { get: jest.fn() },
    };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await updateAppointmentStatus(req, res);

    expect(appointment.manualPrice).toBe(125.5);
    expect(appointment.status).toBe('confirmed');
    expect(appointment.save).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
  });
});
