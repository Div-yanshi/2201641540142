"use client"
import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Box, Typography, CircularProgress, Alert } from "@mui/material"
import { URLService } from "../services/URLService"

export default function RedirectPage() {
  const params = useParams()
  const router = useRouter()
  const [status, setStatus] = useState<"loading" | "redirecting" | "error" | "expired">("loading")
  const [errorMessage, setErrorMessage] = useState("")

  useEffect(() => {
    const shortcode = params.shortcode as string

    if (!shortcode) {
      setStatus("error")
      setErrorMessage("Invalid shortcode")
      return
    }

    console.log(`[URL_SHORTENER] Attempting to redirect shortcode: ${shortcode}`)

    // Record click and get original URL
    const originalUrl = URLService.recordClick(shortcode)

    if (!originalUrl) {
      const url = URLService.getUrlByShortcode(shortcode)
      if (!url) {
        setStatus("error")
        setErrorMessage("Short URL not found")
      } else if (new Date() > url.expiryDate) {
        setStatus("expired")
        setErrorMessage("This short URL has expired")
      } else {
        setStatus("error")
        setErrorMessage("Unable to redirect")
      }
      return
    }

    setStatus("redirecting")

    // Redirect after a brief delay to show the status
    setTimeout(() => {
      window.location.href = originalUrl
    }, 1500)
  }, [params.shortcode])

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        p: 3,
      }}
    >
      {status === "loading" && (
        <>
          <CircularProgress sx={{ mb: 2 }} />
          <Typography variant="h6">Loading...</Typography>
        </>
      )}

      {status === "redirecting" && (
        <>
          <CircularProgress sx={{ mb: 2 }} />
          <Typography variant="h6">Redirecting...</Typography>
          <Typography variant="body2" color="text.secondary">
            You will be redirected shortly
          </Typography>
        </>
      )}

      {(status === "error" || status === "expired") && (
        <>
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMessage}
          </Alert>
          <Typography variant="body2" color="text.secondary">
            <a href="/" style={{ color: "inherit" }}>
              Return to URL Shortener
            </a>
          </Typography>
        </>
      )}
    </Box>
  )
}
