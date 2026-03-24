export interface OrderItem {
  book: string
  title: string
  variant: string
  qty: number
  price: number
  image: string
}

export interface Order {
  _id: string
  items: OrderItem[]
  subtotal: number
  discount: number
  tax: number
  total: number
  status: string
  paymentStatus: string
}
