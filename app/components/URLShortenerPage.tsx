"use client"
import { useState } from "react"
import {
  Box,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Grid,
  Alert,
  Chip,
  IconButton,
  Tooltip,
} from "@mui/material"
import { Add as AddIcon, Delete as DeleteIcon, ContentCopy as CopyIcon } from "@mui/icons-material"
import { URLService } from "../services/URLService"
import type { ShortenedURL } from "../types/URL"

interface URLForm {
  id: string
  originalUrl: string
  validityPeriod: string
  customShortcode: string
  error?: string
}

export default function URLShortenerPage() {
  const [urlForms, setUrlForms] = useState<URLForm[]>([
    { id: "1", originalUrl: "", validityPeriod: "", customShortcode: "" },
  ])
  const [shortenedUrls, setShortenedUrls] = useState<ShortenedURL[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [globalError, setGlobalError] = useState<string>("")

  const addUrlForm = () => {
    if (urlForms.length < 5) {
      setUrlForms([
        ...urlForms,
        {
          id: Date.now().toString(),
          originalUrl: "",
          validityPeriod: "",
          customShortcode: "",
        },
      ])
    }
  }

  const removeUrlForm = (id: string) => {
    if (urlForms.length > 1) {
      setUrlForms(urlForms.filter((form) => form.id !== id))
    }
  }

  const updateUrlForm = (id: string, field: keyof URLForm, value: string) => {
    setUrlForms(urlForms.map((form) => (form.id === id ? { ...form, [field]: value, error: undefined } : form)))
  }

  const validateForm = (form: URLForm): string | null => {
    // URL validation
    try {
      new URL(form.originalUrl)
    } catch {
      return "Please enter a valid URL"
    }

    // Validity period validation
    if (form.validityPeriod && (!Number.isInteger(Number(form.validityPeriod)) || Number(form.validityPeriod) <= 0)) {
      return "Validity period must be a positive integer"
    }

    // Custom shortcode validation
    if (form.customShortcode && (form.customShortcode.length < 3 || !/^[a-zA-Z0-9]+$/.test(form.customShortcode))) {
      return "Custom shortcode must be alphanumeric and at least 3 characters long"
    }

    return null
  }

  const handleSubmit = async () => {
    setGlobalError("")
    setIsLoading(true)

    // Validate all forms
    const validatedForms = urlForms.map((form) => ({
      ...form,
      error: validateForm(form),
    }))

    setUrlForms(validatedForms)

    const hasErrors = validatedForms.some((form) => form.error || !form.originalUrl.trim())
    if (hasErrors) {
      setIsLoading(false)
      return
    }

    try {
      const results = await Promise.all(
        validatedForms.map((form) =>
          URLService.shortenUrl({
            originalUrl: form.originalUrl,
            validityPeriod: form.validityPeriod ? Number(form.validityPeriod) : 30,
            customShortcode: form.customShortcode || undefined,
          }),
        ),
      )

      setShortenedUrls(results)
      // Reset forms
      setUrlForms([{ id: "1", originalUrl: "", validityPeriod: "", customShortcode: "" }])
    } catch (error) {
      setGlobalError(error instanceof Error ? error.message : "An error occurred while shortening URLs")
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        URL Shortener
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Shorten up to 5 URLs concurrently. Each URL can have an optional validity period and custom shortcode.
      </Typography>

      {globalError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {globalError}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Typography variant="h6" gutterBottom>
            URLs to Shorten
          </Typography>

          {urlForms.map((form, index) => (
            <Card key={form.id} sx={{ mb: 2 }}>
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                  <Typography variant="subtitle1">URL {index + 1}</Typography>
                  {urlForms.length > 1 && (
                    <IconButton onClick={() => removeUrlForm(form.id)} size="small">
                      <DeleteIcon />
                    </IconButton>
                  )}
                </Box>

                <TextField
                  fullWidth
                  label="Original URL"
                  value={form.originalUrl}
                  onChange={(e) => updateUrlForm(form.id, "originalUrl", e.target.value)}
                  error={!!form.error}
                  helperText={form.error}
                  sx={{ mb: 2 }}
                  placeholder="https://example.com"
                />

                <TextField
                  fullWidth
                  label="Validity Period (minutes)"
                  value={form.validityPeriod}
                  onChange={(e) => updateUrlForm(form.id, "validityPeriod", e.target.value)}
                  sx={{ mb: 2 }}
                  placeholder="30 (default)"
                  type="number"
                />

                <TextField
                  fullWidth
                  label="Custom Shortcode (optional)"
                  value={form.customShortcode}
                  onChange={(e) => updateUrlForm(form.id, "customShortcode", e.target.value)}
                  placeholder="my-custom-code"
                />
              </CardContent>
            </Card>
          ))}

          <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
            {urlForms.length < 5 && (
              <Button variant="outlined" startIcon={<AddIcon />} onClick={addUrlForm}>
                Add URL ({urlForms.length}/5)
              </Button>
            )}

            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={isLoading || urlForms.every((form) => !form.originalUrl.trim())}
            >
              {isLoading ? "Shortening..." : "Shorten URLs"}
            </Button>
          </Box>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="h6" gutterBottom>
            Shortened URLs
          </Typography>

          {shortenedUrls.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              Shortened URLs will appear here after processing.
            </Typography>
          ) : (
            shortenedUrls.map((url, index) => (
              <Card key={index} sx={{ mb: 2 }}>
                <CardContent>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                    <Typography variant="subtitle2" color="primary">
                      {url.shortUrl}
                    </Typography>
                    <Tooltip title="Copy to clipboard">
                      <IconButton size="small" onClick={() => copyToClipboard(url.shortUrl)}>
                        <CopyIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1, wordBreak: "break-all" }}>
                    {url.originalUrl}
                  </Typography>

                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    <Chip label={`Expires: ${url.expiryDate.toLocaleString()}`} size="small" variant="outlined" />
                    <Chip label={`Created: ${url.createdAt.toLocaleString()}`} size="small" variant="outlined" />
                  </Box>
                </CardContent>
              </Card>
            ))
          )}
        </Grid>
      </Grid>
    </Box>
  )
}
