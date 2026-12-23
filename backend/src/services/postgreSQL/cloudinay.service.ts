import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.API_KEY,
    api_secret: process.env.API_SECRET,
    secure: true,
});

export interface CloudinaryUploadResult {
    secure_url: string;
    public_id: string;
}

export const uploadBufferToCloudinary = (
    buffer: Buffer,
    folder = 'users',
    resourceType: 'image' | 'raw' | 'auto' = 'auto'
): Promise<CloudinaryUploadResult> => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            { folder, resource_type: resourceType },
            (error, result) => {
                if (result) {
                    resolve({ secure_url: result.secure_url, public_id: result.public_id });
                } else {
                    reject(error);
                }
            }
        );
        uploadStream.end(buffer);
    });
};

export const uploadImageFromBuffer: any = (buffer: Buffer): Promise<any> => {
    return uploadBufferToCloudinary(buffer, 'users', 'image');
};

export async function deleteImage(publicId: any) {
    return await cloudinary.uploader.destroy(publicId);
}

export async function deleteResourceFromCloudinary(
    publicId: string,
    resourceType: 'image' | 'raw' = 'image'
) {
    return await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
}