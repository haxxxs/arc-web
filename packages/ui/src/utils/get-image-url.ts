const IMAGES_BASE_URL = "https://catalog.architecton.site";

// TODO: test this and remove wen prod
export function getImageUrl(path: string | null) {
  if (path?.startsWith("https")) {
    return path;
  }

  if (path?.startsWith("data:image/gif;base64,") || path?.startsWith("data:image/png;base64,")) {
    return path;
  }

  if (path === "/wallet/images/symbols/ton.svg") {
    return `https://asset.ston.fi/img/EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c/4ecd4687e0b5b8ff21a7fbe03f9d281c26a2dc13eac7b7d16048cc693fe0ec39`;
  }

  if (!path)
    return "data:image/gif;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mO89x8AAsEB3+IGkhwAAAAASUVORK5CYII=";

  return `${IMAGES_BASE_URL}${path}`;
}
