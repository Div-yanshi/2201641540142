"use client"
import { useState, useEffect } from "react"
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Collapse,
} from "@mui/material"
import { ExpandMore as ExpandMoreIcon, ExpandLess as ExpandLessIcon } from "@mui/icons-material"
import { URLService } from "../services/URLService"
import type { ShortenedURL } from "../types/URL"

export default function StatisticsPage() {
  const [shortenedUrls, setShortenedUrls] = useState<ShortenedURL[]>([])
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())

  useEffect(() => {
    // Load all shortened URLs from storage
    const urls = URLService.getAllUrls()
    setShortenedUrls(urls)
  }, [])

  const toggleRowExpansion = (shortcode: string) => {
    const newExpanded = new Set(expandedRows)
    if (newExpanded.has(shortcode)) {
      newExpanded.delete(shortcode)
    } else {
      newExpanded.add(shortcode)
    }
    setExpandedRows(newExpanded)
  }

  const isExpired = (expiryDate: Date) => {
    return new Date() > expiryDate
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        URL Statistics
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        View detailed statistics for all shortened URLs including click data and analytics.
      </Typography>

      {shortenedUrls.length === 0 ? (
        <Card>
          <CardContent>
            <Typography variant="body1" color="text.secondary" align="center">
              No shortened URLs found. Create some URLs first to see statistics here.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Short URL</TableCell>
                <TableCell>Original URL</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Total Clicks</TableCell>
                <TableCell>Created</TableCell>
                <TableCell>Expires</TableCell>
                <TableCell>Details</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {shortenedUrls.map((url) => (
                <>
                  <TableRow key={url.shortcode}>
                    <TableCell>
                      <Typography variant="body2" color="primary" sx={{ fontFamily: "monospace" }}>
                        {url.shortUrl}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ maxWidth: 300, overflow: "hidden", textOverflow: "ellipsis" }}>
                        {url.originalUrl}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={isExpired(url.expiryDate) ? "Expired" : "Active"}
                        color={isExpired(url.expiryDate) ? "error" : "success"}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                        {url.clickCount}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{url.createdAt.toLocaleDateString()}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{url.expiryDate.toLocaleDateString()}</Typography>
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => toggleRowExpansion(url.shortcode)}
                        disabled={url.clickData.length === 0}
                      >
                        {expandedRows.has(url.shortcode) ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                      </IconButton>
                    </TableCell>
                  </TableRow>

                  <TableRow key={`${url.shortcode}-details`} style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={7}>
                    <TableCell>
                      <Collapse in={expandedRows.has(url.shortcode)} timeout="auto" unmountOnExit>
                        <Box sx={{ margin: 1 }}>
                          <Typography variant="h6" gutterBottom component="div">
                            Click Details
                          </Typography>
                          {url.clickData.length === 0 ? (
                            <Typography variant="body2" color="text.secondary">
                              No clicks recorded yet.
                            </Typography>
                          ) : (
                            <Table size="small">
                              <TableHead>
                                <TableRow>
                                  <TableCell>Timestamp</TableCell>
                                  <TableCell>Source</TableCell>
                                  <TableCell>Location</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {url.clickData.map((click, index) => (
                                  <TableRow key={index}>
                                    <TableCell>{click.timestamp.toLocaleString()}</TableCell>
                                    <TableCell>{click.source}</TableCell>
                                    <TableCell>{click.location}</TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          )}
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  )
}
