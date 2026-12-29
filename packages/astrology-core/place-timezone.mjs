// GeoNames assigns Vietnamese places by modern province, but tzdata splits Vietnam's
// pre-1975 history at the 17th parallel: south (Saigon rules, UTC+8 from 1959 to 1975,
// Asia/Ho_Chi_Minh) and north (UTC+7, Asia/Bangkok). Hue and Dong Ha lie south of the
// line; Sam Son, Cat Ba and Uong Bi lie north. Wrong zone means a 1 hour error for
// births between 1959 and mid-1975, which moves the ascendant and houses.
export const VN_SPLIT_LATITUDE = 17;

export function correctPlaceTimezone(place) {
  if (place?.country !== "VN" || !Number.isFinite(place.latitude)) return place.timezone;
  return place.latitude < VN_SPLIT_LATITUDE ? "Asia/Ho_Chi_Minh" : "Asia/Bangkok";
}
