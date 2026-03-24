export interface Book {
  _id: string
  title: string
  author: string
  price: number
  originalPrice?: number
  images: { front: string; inside: string; back: string }
  averageRating: number
  totalReviews: number
  genre: string[]
}
