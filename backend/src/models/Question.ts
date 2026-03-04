import mongoose, { Document, Schema } from 'mongoose';

export interface IQuestion extends Document {
  planet: mongoose.Types.ObjectId;
  asker: mongoose.Types.ObjectId;
  answerer: mongoose.Types.ObjectId;
  content: string;
  answer?: string;
  answeredAt?: Date;
  createdAt: Date;
}

const questionSchema = new Schema<IQuestion>({
  planet: { type: Schema.Types.ObjectId, ref: 'Planet', required: true },
  asker: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  answerer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  answer: { type: String },
  answeredAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IQuestion>('Question', questionSchema);
