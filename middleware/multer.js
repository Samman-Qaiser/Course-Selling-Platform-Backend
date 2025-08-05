import multer from 'multer';

const storage = multer.memoryStorage(); // use memoryStorage for Cloudinary
const uploadImg = multer({ storage });

export default uploadImg;
