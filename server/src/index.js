const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const Service = require('./models/Service');
const app = require('./app');

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  },
});

app.set('io', io);

io.on('connection', (socket) => {
  console.log(`Client connected via Socket: ${socket.id}`);
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();
  await Service.updateMany(
    {
      title: { $regex: 'limpeza', $options: 'i' },
      panelPricingEnabled: true,
      'panelRates.upTo20': 25,
      'panelRates.from21To30': 22,
      'panelRates.above30': 20,
    },
    {
      $set: {
        'panelRates.upTo20': 30,
        'panelRates.from21To30': 25,
        'panelRates.above30': 22,
      },
    }
  );

  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error(`Server startup error: ${error.message}`);
  process.exit(1);
});