import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv'


dotenv.config()

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.API_KEY,
    api_secret: process.env.API_SECRET,
    secure: true

});


export const uploadImageFromBuffer: any = (buffer: Buffer): Promise<any> => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {folder: 'users'},
            (error, result) => {
                if(result) resolve(result);
                else reject(error);
            }
        );
        uploadStream.end(buffer); // convierte el buffer la ram en un stream de datos para subirlo a cloudinary
    });
};



export async function deleteImage(publicId: any) {
    return await cloudinary.uploader.destroy(publicId);
    
}

////