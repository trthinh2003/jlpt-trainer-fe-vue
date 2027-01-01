import type { PersonId } from './cast'

export const placeIds = ['station', 'festival', 'platform', 'temple'] as const
export type PlaceId = typeof placeIds[number]
export const places: Record<PlaceId, { title: string; note: string; people: readonly PersonId[] }> = {
  station: {
    title: 'Phố trước ga', note: 'Ban ngày, mùa hoa anh đào. Mua đồ, hẹn bạn và chỉ đường.',
    people: ['clerk', 'florist', 'student', 'granny', 'officer', 'attendant'],
  },
  festival: {
    title: 'Đêm lễ hội', note: 'Đêm hè, đèn lồng và yukata. Ăn dango, chọn mặt nạ cáo, rủ bạn xem pháo hoa.',
    people: ['dango', 'masks', 'chef', 'friend', 'patrol'],
  },
  platform: {
    title: 'Sân ga', note: 'Giờ đi làm, tàu chạy ngang. Chào đồng nghiệp, hỏi chuyến tàu, mua cơm hộp.',
    people: ['tanaka', 'kiosk', 'guard', 'boss', 'grandpa'],
  },
  temple: {
    title: 'Đường lên chùa', note: 'Mùa thu lá đỏ. Uống trà nóng, nhờ chụp ảnh, giúp một cậu bé tìm mẹ.',
    people: ['tea', 'camera', 'kid', 'keeper', 'monk'],
  },
}
