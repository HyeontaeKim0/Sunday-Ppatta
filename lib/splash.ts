/**
 * 아이폰에서 홈 화면 앱을 열 때 보이는 첫 화면. iOS는 화면 크기가 정확히 맞는 그림만 쓰므로
 * 기종별 크기를 적어 둔다. [CSS 너비, CSS 높이, 배율]
 */
const SCREENS = [
  [375, 667, 2], // SE
  [414, 896, 2], // XR, 11
  [375, 812, 3], // X, mini
  [390, 844, 3], // 12~14
  [393, 852, 3], // 14 Pro, 15, 16
  [402, 874, 3], // 16 Pro, 17
  [414, 896, 3], // 11 Pro Max
  [420, 912, 3], // Air
  [428, 926, 3], // 12~14 Pro Max, Plus
  [430, 932, 3], // 15, 16 Plus
  [440, 956, 3], // Pro Max 16~
] as const;

export const SPLASH_SCREENS = SCREENS.map(([width, height, ratio]) => ({
  width: width * ratio,
  height: height * ratio,
  size: `${width * ratio}x${height * ratio}`,
  media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait)`,
}));
