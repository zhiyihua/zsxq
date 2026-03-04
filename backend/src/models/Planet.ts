import mongoose, { Document, Schema } from 'mongoose';

export interface IPlanet extends Document {
  name: string;
  description: string;
  creator: mongoose.Types.ObjectId;
  members: mongoose.Types.ObjectId[];
  answerers: mongoose.Types.ObjectId[];
  createdAt: Date;
}

const planetSchema = new Schema<IPlanet>({
  name: { type: String, required: true },
  description: { type: String, required: true },
  creator: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  answerers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now }
});

planetSchema.statics.findByIdAndDelete = async function(id: string) {
  const planet = await this.findById(id);
  if (!planet) {
    return null;
  }
  await this.deleteOne({ _id: id });
  return planet;
};

export default mongoose.model<IPlanet>('Planet', planetSchema);
