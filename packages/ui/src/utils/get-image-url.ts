const IMAGES_BASE_URL = "https://app.architecton.site";

// TODO: test this and remove wen prod
export function getImageUrl(path: string) {
  return `${IMAGES_BASE_URL}${path}`;
}
