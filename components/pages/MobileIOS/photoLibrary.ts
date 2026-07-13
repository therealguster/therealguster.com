import { photos, sections } from "pages/photography";

const HIDDEN_MOBILE_PHOTO_FILENAMES = new Set([
  "canon-camera.jpg",
  "classroom-globe.jpg",
  "meta-quest.jpg",
  "pure-life-water.jpg",
  "shrine-detail.jpg",
  "sparkling-water.jpg",
]);

export const mobilePhotos = photos.filter(
  ({ filename, section }) =>
    section !== "ai" && !HIDDEN_MOBILE_PHOTO_FILENAMES.has(filename)
);

export const mobilePhotoSections = sections.filter(({ id }) =>
  mobilePhotos.some(({ section }) => section === id)
);
