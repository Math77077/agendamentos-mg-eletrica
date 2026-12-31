const { calendarBlockValidation } = require('../validations/calendarBlockValidation');

describe('Calendar block validation', () => {
  it('accepts a recurring date with a reason and all-service scope', () => {
    const { error } = calendarBlockValidation({
      date: '2026-12-25',
      reason: 'Natal',
      serviceId: '',
    });

    expect(error).toBeUndefined();
  });

  it('rejects impossible dates and malformed service IDs', () => {
    expect(calendarBlockValidation({
      date: '2026-02-30',
      reason: 'Feriado',
    }).error).toBeDefined();
    expect(calendarBlockValidation({
      date: '2026-12-25',
      reason: 'Feriado',
      serviceId: 'not-an-id',
    }).error).toBeDefined();
  });
});
