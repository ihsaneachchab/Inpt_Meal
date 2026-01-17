const joi = require('joi');

exports.signupSchema = joi.object({
  fullName: joi.string()
    .min(3)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Le nom complet est obligatoire',
      'string.min': 'Le nom complet doit contenir au moins 3 caractères'
    }),

  matricule: joi.string()
    .alphanum()
    .min(4)
    .max(20)
    .required()
    .messages({
      'string.empty': 'Le matricule est obligatoire'
    }),

  email: joi.string()
    .min(6)
    .max(60)
    .required()
    .email()
    .custom((value, helpers) => {
      const allowedDomains = [
        'ine.inpt.ac.ma',
        'ms.inpt.ac.ma',
        'dt.inpt.ac.ma'
      ];

      const domain = value.split('@')[1];
      if (!allowedDomains.includes(domain)) {
        return helpers.message(
          'Email institutionnel INPT obligatoire (@ine.inpt.ac.ma, @ms.inpt.ac.ma, @dt.inpt.ac.ma)'
        );
      }
      return value;
    }),

  password: joi.string()
    .required()
    .pattern(
      new RegExp(
        '^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\\$%\\^&\\*])(?=.{8,})'
      )
    )
    .messages({
      'string.pattern.base':
        'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial'
    })
});

exports.signinSchema = joi.object({
  matricule: joi.string()
    .required()
    .min(3)
    .messages({
      'string.empty': 'Matricule is required'
    }),

  password: joi.string()
    .required()
});

exports.acceptCodeSchema = joi.object({
    email: joi.string()
    .min(6)
    .max(60)
    .required()
    .email()
    .custom((value, helpers) => {
      const allowedDomains = [
        'ine.inpt.ac.ma',
        'ms.inpt.ac.ma',
        'dt.inpt.ac.ma'
      ];

      const domain = value.split('@')[1];
      if (!allowedDomains.includes(domain)) {
        return helpers.message(
          'Email institutionnel INPT obligatoire (@ine.inpt.ac.ma, @ms.inpt.ac.ma, @dt.inpt.ac.ma)'
        );
      }
      return value;
    }),

    providedCode: joi.number().required()
});

exports.changePaswordSchema = joi.object({
    oldPassword: joi.string()
        .required()
        .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})')),
    newPassword: joi.string()
        .required()
        .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})')),
});

exports.acceptFPcodeSchema = joi.object({

  email: joi.string()
    .min(6)
    .max(60)
    .required()
    .email()
    .custom((value, helpers) => {
      const allowedDomains = [
        'ine.inpt.ac.ma',
        'ms.inpt.ac.ma',
        'dt.inpt.ac.ma'
      ];

      const domain = value.split('@')[1];
      if (!allowedDomains.includes(domain)) {
        return helpers.message(
          'Email institutionnel INPT obligatoire (@ine.inpt.ac.ma, @ms.inpt.ac.ma, @dt.inpt.ac.ma)'
        );
      }
      return value;
    }),

    providedCode: joi.number().required(),
    newPassword: joi.string()
        .required()
        .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})')),
});

exports.createPostSchema = joi.object({
    title: joi.string()
                .min(3)
                .max(60)
                .required(),

    description: joi.string()
                .min(10)
                .max(600)
                .required(),

    userId: joi.string()
                .required(),

}); 

    