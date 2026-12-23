// Cloudinary public IDs (IMG-01 to IMG-27, as uploaded to the account's savora folder) with intrinsic sizes.
const i = (id: string, width: number, height: number) => ({ src: id, width, height });
export const I = {
  heroDesktop: i('IMG-04', 1344, 756), heroMobile: i('IMG-05', 895, 1120),
  stepBuy: i('IMG-06', 1152, 864), stepCook: i('IMG-07', 1152, 864), stepUpload: i('IMG-08', 1152, 864),
  prizeWeekly: i('IMG-09', 1024, 1024), prizeGrand: i('IMG-10', 1024, 1024),
  raffleDesktop: i('IMG-25', 1344, 756), raffleMobile: i('IMG-26', 895, 1120), codeCloseup: i('IMG-27', 1152, 864),
  formSide: i('IMG-12', 895, 1120),
  strip: i('IMG-13', 1493, 640),
  entry1: i('IMG-14', 1152, 864), entry2: i('IMG-15', 864, 1152), entry3: i('IMG-16', 1152, 864),
  entry4: i('IMG-17', 1152, 864), entry5: i('IMG-18', 864, 1152), entry6: i('IMG-19', 1152, 864),
};
