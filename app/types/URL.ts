export interface ClickData {
  timestamp: Date
  source: string
  location: string
}

export interface ShortenedURL {
  shortcode: string
  shortUrl: string
  originalUrl: string
  createdAt: Date
  expiryDate: Date
  clickCount: number
  clickData: ClickData[]
}

export interface CreateURLRequest {
  originalUrl: string
  validityPeriod: number
  customShortcode?: string
}
