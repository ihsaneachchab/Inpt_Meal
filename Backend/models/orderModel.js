const orderSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: Date,
  mealType: String,
  entreesChosen: [String],
  platChosen: {
    name: String,
    accompagnements: [String]
  },
  dessertsChosen: [String]
});
