const IMAGES_BASE_URL = "https://catalog.architecton.site";

export const IMAGE_PLACEHOLDER =
  "data:image/gif;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mO89x8AAsEB3+IGkhwAAAAASUVORK5CYII=";

const IPFS_BASE_URL = "https://ipfs.io/ipfs/";
const IPFS_PREFIX = "ipfs://";

// TODO: test this and remove wen prod
export function getImageUrl(path: string | null | undefined) {
  if (!path) return IMAGE_PLACEHOLDER;

  if (path.startsWith("https")) {
    return path;
  }

  if (path.startsWith("/images/")) {
    return path;
  }

  if (path.startsWith("data:image/gif;base64,") || path?.startsWith("data:image/png;base64,")) {
    return path;
  }

  if (path.startsWith("Ukl")) {
    return `data:image/png;base64,${path}`;
  }

  if (path.startsWith(IPFS_PREFIX)) {
    return `${IPFS_BASE_URL}${path.slice(IPFS_PREFIX.length)}`;
  }

  if (path === "/wallet/images/symbols/ton.svg") {
    return `https://asset.ston.fi/img/EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c/4ecd4687e0b5b8ff21a7fbe03f9d281c26a2dc13eac7b7d16048cc693fe0ec39`;
  }

  return `${IMAGES_BASE_URL}${path}`;
}
