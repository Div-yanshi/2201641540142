import type { ShortenedURL, CreateURLRequest, ClickData } from "../types/URL"

export class URLService {
  private static readonly STORAGE_KEY = "shortened_urls"
  private static readonly BASE_URL = "http://localhost:3000"

  static generateShortcode(length = 6): string {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    let result = ""
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  }

  static isShortcodeUnique(shortcode: string): boolean {
    const existingUrls = this.getAllUrls()
    return !existingUrls.some((url) => url.shortcode === shortcode)
  }

  static async shortenUrl(request: CreateURLRequest): Promise<ShortenedURL> {
    // Validate URL format
    try {
      new URL(request.originalUrl)
    } catch {
      throw new Error("Invalid URL format")
    }

    // Generate or validate shortcode
    let shortcode = request.customShortcode
    if (shortcode) {
      if (!this.isShortcodeUnique(shortcode)) {
        throw new Error("Custom shortcode already exists")
      }
      if (shortcode.length < 3 || !/^[a-zA-Z0-9]+$/.test(shortcode)) {
        throw new Error("Custom shortcode must be alphanumeric and at least 3 characters long")
      }
    } else {
      // Generate unique shortcode
      do {
        shortcode = this.generateShortcode()
      } while (!this.isShortcodeUnique(shortcode))
    }

    const now = new Date()
    const expiryDate = new Date(now.getTime() + request.validityPeriod * 60 * 1000)

    const shortenedUrl: ShortenedURL = {
      shortcode,
      shortUrl: `${this.BASE_URL}/${shortcode}`,
      originalUrl: request.originalUrl,
      createdAt: now,
      expiryDate,
      clickCount: 0,
      clickData: [],
    }

    // Save to localStorage
    const existingUrls = this.getAllUrls()
    existingUrls.push(shortenedUrl)
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(existingUrls, this.dateReplacer))

    // Log the creation
    console.log(`[URL_SHORTENER] Created short URL: ${shortenedUrl.shortUrl} -> ${shortenedUrl.originalUrl}`)

    return shortenedUrl
  }

  static getAllUrls(): ShortenedURL[] {
    if (typeof window === "undefined") return []

    const stored = localStorage.getItem(this.STORAGE_KEY)
    if (!stored) return []

    try {
      const parsed = JSON.parse(stored, this.dateReviver)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }

  static getUrlByShortcode(shortcode: string): ShortenedURL | null {
    const urls = this.getAllUrls()
    return urls.find((url) => url.shortcode === shortcode) || null
  }

  static recordClick(shortcode: string): string | null {
    const urls = this.getAllUrls()
    const urlIndex = urls.findIndex((url) => url.shortcode === shortcode)

    if (urlIndex === -1) {
      console.log(`[URL_SHORTENER] Shortcode not found: ${shortcode}`)
      return null
    }

    const url = urls[urlIndex]

    // Check if expired
    if (new Date() > url.expiryDate) {
      console.log(`[URL_SHORTENER] URL expired: ${shortcode}`)
      return null
    }

    // Record click
    const clickData: ClickData = {
      timestamp: new Date(),
      source: typeof window !== "undefined" ? window.location.href : "direct",
      location: "Unknown", // In a real app, this would use geolocation API
    }

    url.clickCount++
    url.clickData.push(clickData)

    // Save updated data
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(urls, this.dateReplacer))

    console.log(`[URL_SHORTENER] Click recorded for ${shortcode}: ${url.originalUrl}`)

    return url.originalUrl
  }

  private static dateReplacer(key: string, value: any) {
    if (value instanceof Date) {
      return { __type: "Date", value: value.toISOString() }
    }
    return value
  }

  private static dateReviver(key: string, value: any) {
    if (value && typeof value === "object" && value.__type === "Date") {
      return new Date(value.value)
    }
    return value
  }
}
