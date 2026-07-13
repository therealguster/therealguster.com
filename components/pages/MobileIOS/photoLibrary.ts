import {
  getPhotoSource,
  photos,
  sections,
  type Photo,
} from "pages/photography";

const FAMILY_PHOTO_FILENAME = "ios-family.jpg";

const familyPhoto: Photo = {
  alt: "Andrew Gu with his family and dog at graduation",
  camera: "Personal Photo",
  filename: FAMILY_PHOTO_FILENAME,
  height: 1066,
  section: "people",
  title: "Andrew and Family",
  width: 1600,
};

const HIDDEN_MOBILE_PHOTO_FILENAMES = new Set([
  "canon-camera.jpg",
  "classroom-globe.jpg",
  "meta-quest.jpg",
  "pure-life-water.jpg",
  "shrine-detail.jpg",
  "sparkling-water.jpg",
]);

export const mobilePhotos = [
  familyPhoto,
  ...photos.filter(
    ({ filename, section }) =>
      section !== "ai" && !HIDDEN_MOBILE_PHOTO_FILENAMES.has(filename)
  ),
];

export const mobilePhotoSections = sections.filter(({ id }) =>
  mobilePhotos.some(({ section }) => section === id)
);

export const getMobilePhotoSource = ({ filename }: Photo): string =>
  filename === FAMILY_PHOTO_FILENAME
    ? "/System/Wallpapers/ios-family.jpg"
    : getPhotoSource(filename);
