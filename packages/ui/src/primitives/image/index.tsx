import { memo, useState } from "react";

import { getImageUrl, IMAGE_PLACEHOLDER } from "@/utils/get-image-url";

interface ImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const Image = memo(
  ({ src, alt, className, ...rest }: ImageProps & React.ImgHTMLAttributes<HTMLImageElement>) => {
    const [isError, setIsError] = useState(false);
    const handleError = () => {
      setIsError(true);
    };

    return (
      <img
        alt={alt}
        className={className}
        src={!isError ? getImageUrl(src) : IMAGE_PLACEHOLDER}
        onError={handleError}
        {...rest}
      />
    );
  },
);

Image.displayName = "Image";
