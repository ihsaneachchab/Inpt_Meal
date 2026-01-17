exports.createComplaint = async (req, res) => {
  const { userId } = req.user;
  const { type, mealDate, description } = req.body;
  
  // Types : 'reclamation', 'suggestion', 'vote'
  // Pour les votes : créer un sujet de vote pour changement de menu
};