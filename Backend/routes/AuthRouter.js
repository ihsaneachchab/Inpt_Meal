const  express =require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');
const { identifier } = require('../middlewares/identification');

router.post('/signup',AuthController.signup);
router.post('/signin',AuthController.signin);
router.post('/signout',identifier,AuthController.signout);

router.patch('/send-verification-code',identifier,AuthController.sendVerificationCode);
router.patch('/verify-account',identifier,AuthController.VerifyVerificationCode);
router.patch('/change-password',identifier,AuthController.changePassword);
router.patch('/send-forgot-password-code',AuthController.sendforgotPasswordCode);
router.patch('/verify-forgot-password-code',AuthController.VerifyforgotPasswordCode);
module.exports = router;