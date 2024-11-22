const IMAGES_BASE_URL = "https://app.architecton.site";

// TODO: test this and remove wen prod
export function getImageUrl(path: string | null) {
  if (!path)
    return "data:image/gif;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mO89x8AAsEB3+IGkhwAAAAASUVORK5CYII=";

  return `${IMAGES_BASE_URL}${path}`;
}
