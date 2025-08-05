
import { v2 as cloudinary } from 'cloudinary';
const cloudinaryConnect=async()=>{

cloudinary.config({
  cloud_name: process.env.CLOUDINRY_NAME,   // e.g. 'my-cloud'
  api_key: process.env.CLOUDINRY_API_KEY,         // e.g. '123456789012345'
  api_secret: process.env.CLOUDINRY_SECRET_KEY    // e.g. 'your-api-secret'
});
}


export default cloudinaryConnect;
