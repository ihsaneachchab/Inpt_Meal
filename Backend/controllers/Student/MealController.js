exports.chooseMeal = async (req, res) => {
  const { userId } = req.user;
  const { date, mealType, choices } = req.body;
  
  // Vérifier les règles :
  // - Petit déjeuner : max 3 choix
  // - Déjeuner/Dîner : 1 entrée, 1 plat (+ accompagnements), desserts (max 4 si autres choix nuls)
  
  // Sauvegarder le choix
};