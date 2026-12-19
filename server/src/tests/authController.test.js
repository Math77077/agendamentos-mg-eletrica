jest.mock('../models/User');
jest.mock('bcryptjs');

const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { login } = require('../controllers/authController');

describe('login', () => {
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns a specific message when the email is not registered', async () => {
    User.findOne.mockResolvedValue(null);

    await login(
      { body: { email: 'unknown@example.com', password: 'password123' } },
      res,
    );

    expect(User.findOne).toHaveBeenCalledWith({ email: 'unknown@example.com' });
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'Email não encontrado.' });
    expect(bcrypt.compare).not.toHaveBeenCalled();
  });

  it('returns a specific message when the password is incorrect', async () => {
    User.findOne.mockResolvedValue({ password: 'hashed-password' });
    bcrypt.compare.mockResolvedValue(false);

    await login(
      { body: { email: 'user@example.com', password: 'wrong-password' } },
      res,
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'Senha incorreta.' });
  });
});
