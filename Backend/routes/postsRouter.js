const  express =require('express');
const router = express.Router();
const PostsController = require('../controllers/PostsController');
const { identifier } = require('../middlewares/identification');

router.get('/all-posts', PostsController.getPosts);
router.get('/single-post', PostsController.singlePost);
router.post('/create-post',identifier, PostsController.createPost);
// router.put('/update-post',identifier,PostsController.sendVerificationCode);
// router.delete('/delete-post',identifier,PostsController.VerifyVerificationCode);
module.exports = router;