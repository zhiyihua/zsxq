import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import authRoutes from './routes/auth';
import planetRoutes from './routes/planet';
import questionRoutes from './routes/question';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/planets', planetRoutes);
app.use('/api/questions', questionRoutes);

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/zsxq')
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
