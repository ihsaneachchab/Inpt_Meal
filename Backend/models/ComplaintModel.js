const complaintSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: { type: String, enum: ['reclamation', 'suggestion', 'vote'] },
  mealDate: Date,
  description: String,
  status: { type: String, enum: ['pending', 'answered', 'resolved'], default: 'pending' },
  response: String,
  votes: [{ studentId: mongoose.Schema.Types.ObjectId }]
});