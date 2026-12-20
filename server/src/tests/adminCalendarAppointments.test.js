jest.mock('../models/Appointment', () => ({
  find: jest.fn(),
}));
jest.mock('../models/Service', () => ({}));

const Appointment = require('../models/Appointment');
const { getAdminAppointmentAvailability } = require('../controllers/appointmentController');

describe('admin calendar appointment details', () => {
  it('includes appointment id, name, time, status, and service in the selected day data', async () => {
    const appointment = {
      _id: 'appointment-123',
      appointmentDate: new Date('2026-11-12T13:00:00.000Z'),
      service: { title: 'Visita técnica', durationMinutes: 60 },
      status: 'pending',
      name: 'Cliente de teste',
    };
    const query = {
      select: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue([appointment]),
    };
    Appointment.find.mockReturnValue(query);

    const req = { query: { month: '2026-11' } };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await getAdminAppointmentAvailability(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    const day = res.json.mock.calls[0][0].days.find(({ date }) => date === '2026-11-12');
    expect(day.appointments).toEqual([
      {
        _id: 'appointment-123',
        time: '09:00',
        name: 'Cliente de teste',
        status: 'pending',
        serviceTitle: 'Visita técnica',
      },
    ]);
  });
});
