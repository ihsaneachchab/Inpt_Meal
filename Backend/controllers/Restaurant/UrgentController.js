exports.sendUrgentNotification = async (req, res) => {
  const { message, affectedMeal, alternatives } = req.body;
  // Envoyer notification à tous les étudiants
  // Ex: "Changement du plat X dû à rupture d'ingrédient"
};