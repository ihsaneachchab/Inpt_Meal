
const mealSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  mealType: { type: String, enum: ['petit_dejeuner', 'dejeuner', 'diner'], required: true },
  entrees: [{ name: String, maxChoices: Number }],
  plats: [{
    name: String,
    typeViande: String,
    accompagnements: [String],
    maxAccompagnements: Number
  }],
  desserts: [{ name: String }],
  maxDesserts: { type: Number, default: 4 }
});


