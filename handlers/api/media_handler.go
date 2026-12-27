package api

import (
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"time"

	"go.laravel.com/db"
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

type MediaAsset struct {
	ID          int64   `json:"id"`
	Filename    string  `json:"filename"`
	StoragePath string  `json:"storage_path"`
	MimeType    string  `json:"mime_type"`
	SizeBytes   int64   `json:"size_bytes"`
	AltText     *string `json:"alt_text"`
}

func (h *MediaHandler) List(req *web.Request) *web.Response {
	items, err := db.Select[MediaAsset](req.Context(),
		`SELECT id, filename, storage_path, mime_type, size_bytes, alt_text FROM media_assets ORDER BY id DESC`,
	)
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to list media", err.Error())
	}
	return response.OK("Media listed", items)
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

	storagePath := "/uploads/" + filename
	_, _ = db.Exec(req.Context(),
		`INSERT INTO media_assets (filename, storage_path, mime_type, size_bytes, created_at, updated_at)
		 VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
		filename, storagePath, mimeType, header.Size,
	)

	return response.Created("Image uploaded", map[string]string{
		"url": storagePath,
	})
}
