package api

import (
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"time"

	"go.laravel.com/web"

	"app/internal/response"
)

const maxUploadSize = 5 << 20 // 5 MB

var allowedImageTypes = map[string]string{
	"image/jpeg": ".jpg",
	"image/png":  ".png",
	"image/webp": ".webp",
}

type MediaHandler struct{}

func NewMediaHandler() *MediaHandler {
	return &MediaHandler{}
}

func (h *MediaHandler) Upload(req *web.Request) *web.Response {
	if err := req.ParseMultipartForm(maxUploadSize); err != nil {
		return response.Error(http.StatusBadRequest, "File too large or invalid multipart form (max 5MB)", err.Error())
	}

	file, header, err := req.FormFile("file")
	if err != nil {
		return response.Error(http.StatusBadRequest, "Missing 'file' field", err.Error())
	}
	defer file.Close()

	if header.Size > maxUploadSize {
		return response.Error(http.StatusUnprocessableEntity, "File exceeds 5MB limit", nil)
	}

	buf := make([]byte, 512)
	n, err := file.Read(buf)
	if err != nil && err != io.EOF {
		return response.Error(http.StatusInternalServerError, "Failed to read file", err.Error())
	}
	mimeType := http.DetectContentType(buf[:n])
	ext, ok := allowedImageTypes[mimeType]
	if !ok {
		return response.Error(http.StatusUnprocessableEntity, "Unsupported image type (allowed: jpg, png, webp)", nil)
	}

	if _, err := file.Seek(0, io.SeekStart); err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to process file", err.Error())
	}

	uploadDir := filepath.Join("storage", "app", "public", "uploads")
	if err := os.MkdirAll(uploadDir, 0o755); err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to prepare upload directory", err.Error())
	}

	filename := fmt.Sprintf("img_%d%s", time.Now().UnixNano(), ext)
	dstPath := filepath.Join(uploadDir, filename)
	dst, err := os.Create(dstPath)
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to save file", err.Error())
	}
	defer dst.Close()

	if _, err := io.Copy(dst, file); err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to write file", err.Error())
	}

	return response.Created("Image uploaded", map[string]string{
		"url": "/uploads/" + filename,
	})
}
