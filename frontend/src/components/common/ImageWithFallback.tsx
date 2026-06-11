import React, { useState, useEffect } from 'react';

interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    fallbackSrc?: string;
}

const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({ 
    src, 
    fallbackSrc = "/avatarsinperfil.jpg", 
    alt, 
    className,  
    ...props 
}) => {
    // Sincronizar el estado interno cuando el src de las props cambie
    const [imgSrc, setImgSrc] = useState<string | undefined>(src as string || fallbackSrc);

    useEffect(() => {
        setImgSrc(src as string || fallbackSrc);
    }, [src, fallbackSrc]);

    const handleError = () => {
        if (imgSrc !== fallbackSrc) {
            setImgSrc(fallbackSrc);
        }
    };

    return (
        <img
            {...props}
            src={imgSrc}
            alt={alt}
            className={className}
            onError={handleError}
        />
    );
};

export default ImageWithFallback;
