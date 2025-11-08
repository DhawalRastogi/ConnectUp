const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: 'uploads/profileImages',
  filename: (req, file, cb) => {
    cb(null, `user-${req.user.id}${path.extname(file.originalname)}`);
  },
});

const upload = multer({ storage });
module.exports = upload.single('image');
