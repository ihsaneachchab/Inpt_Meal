exports.validateMealTime = (req, res, next) => {
  const now = new Date();
  const hour = now.getHours();
  const { mealType } = req.body;
  
  // Vérifier que le choix est fait dans les horaires autorisés
  // Ex: Petit-déjeuner : 6h-10h, Déjeuner : 11h-15h, Dîner : 18h-22h
  next();
};