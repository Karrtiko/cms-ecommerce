package feature_test

import (
	"encoding/json"
	"net/http"
	"testing"

	"app/tests"
)

type apiEnvelope struct {
	Success bool            `json:"success"`
	Message string          `json:"message"`
	Data    json.RawMessage `json:"data"`
}

func TestAuthRBACAndCMSReservedSlugs(t *testing.T) {
	client := tests.New(t)

	// 1. Register a customer
	regRes := client.PostJSON("/api/v1/auth/register", map[string]string{
		"name":     "Customer One",
		"email":    "cust@example.com",
		"password": "password123",
	}).AssertStatus(http.StatusCreated)

	var env apiEnvelope
	if err := json.Unmarshal([]byte(regRes.Body), &env); err != nil {
		t.Fatalf("decode register response: %v", err)
	}
	var regData struct {
		Token string `json:"token"`
	}
	if err := json.Unmarshal(env.Data, &regData); err != nil || regData.Token == "" {
		t.Fatalf("expected auth token, got %s", string(env.Data))
	}

	// 2. Customer cannot access admin endpoints (403 Forbidden)
	client.WithToken(regData.Token).GetJSON("/api/v1/orders").AssertStatus(http.StatusForbidden)
	client.WithToken(regData.Token).GetJSON("/api/v1/users").AssertStatus(http.StatusForbidden)

	// 3. Seed admin and login
	client.Seed("database")
	loginRes := client.PostJSON("/api/v1/auth/login", map[string]string{
		"email":    "admin@example.com",
		"password": "password123",
	}).AssertOK()

	if err := json.Unmarshal([]byte(loginRes.Body), &env); err != nil {
		t.Fatalf("decode login response: %v", err)
	}
	var loginData struct {
		Token string `json:"token"`
	}
	if err := json.Unmarshal(env.Data, &loginData); err != nil || loginData.Token == "" {
		t.Fatalf("expected admin token, got %s", string(env.Data))
	}

	adminClient := client.WithToken(loginData.Token)

	// 4. Admin can list users
	adminClient.GetJSON("/api/v1/users").AssertOK()

	// 5. Admin cannot overwrite reserved slug "admin" (422)
	adminClient.PutJSON("/api/v1/pages/admin", map[string]any{
		"title":         "Fake Admin",
		"sections_json": "[]",
		"is_published":  true,
	}).AssertStatus(http.StatusUnprocessableEntity)

	// 6. Admin can save a valid CMS page and public can read it
	adminClient.PutJSON("/api/v1/pages/promo", map[string]any{
		"title":         "Promo",
		"sections_json": `[{"id":"1","type":"Heading","text":"Promo Spesial"}]`,
		"is_published":  true,
	}).AssertOK()

	client.GetJSON("/api/v1/pages/promo").AssertOK()

	// 7. Create product -> Place Order -> Verify stock & WhatsApp URL -> Cancel Order -> Restock
	adminClient.PostJSON("/api/v1/products", map[string]any{
		"name":        "Sample Product",
		"category":    "Umum",
		"price":       100000,
		"stock":       5,
		"colors_json": `["Black"]`,
	}).AssertStatus(http.StatusCreated)

	prodRes := client.GetJSON("/api/v1/products").AssertOK()
	if err := json.Unmarshal([]byte(prodRes.Body), &env); err != nil {
		t.Fatalf("decode products: %v", err)
	}
	var products []struct {
		ID    int64 `json:"id"`
		Stock int64 `json:"stock"`
	}
	if err := json.Unmarshal(env.Data, &products); err != nil || len(products) == 0 {
		t.Fatalf("expected created product, got %s", string(env.Data))
	}

	orderRes := client.PostJSON("/api/v1/orders", map[string]any{
		"customer_name":  "Budi",
		"customer_phone": "08123456789",
		"address":        "Jl. Merdeka No. 1",
		"courier":        "JNE REG",
		"items": []map[string]any{
			{"product_id": products[0].ID, "color": "Black", "qty": 2},
		},
	}).AssertStatus(http.StatusCreated)

	if err := json.Unmarshal([]byte(orderRes.Body), &env); err != nil {
		t.Fatalf("decode order response: %v", err)
	}
	var orderData struct {
		Order struct {
			ID    int64 `json:"id"`
			Total int64 `json:"total"`
		} `json:"order"`
		WhatsAppURL string `json:"whatsapp_url"`
	}
	if err := json.Unmarshal(env.Data, &orderData); err != nil {
		t.Fatalf("decode order data: %v", err)
	}
	if orderData.Order.Total != 200000 || orderData.WhatsAppURL == "" {
		t.Fatalf("unexpected order result: %+v", orderData)
	}

	// Stock should now be 3
	client.AssertDatabaseHas("products", map[string]any{"id": products[0].ID, "stock": 3})

	// Cancel order -> stock should be restored to 5
	adminClient.PatchJSON("/api/v1/orders/1/status", map[string]any{
		"status": "Dibatalkan",
	}).AssertOK()
	client.AssertDatabaseHas("products", map[string]any{"id": products[0].ID, "stock": 5})
}

func TestAccountAndWebAuthorization(t *testing.T) {
	client := tests.New(t)

	// Unauthenticated /account renders Auth page
	client.Get("/account").AssertOK().AssertInertia("Auth")

	// Unauthenticated /admin/builder redirects to /account
	client.Get("/admin/builder").AssertRedirect("/account")

	// Register customer -> /account renders Auth (not AdminBuilder), /admin/builder returns 403
	regRes := client.PostJSON("/api/v1/auth/register", map[string]string{
		"name":     "Regular User",
		"email":    "user@example.com",
		"password": "password123",
	}).AssertStatus(http.StatusCreated)

	var env apiEnvelope
	_ = json.Unmarshal([]byte(regRes.Body), &env)
	var regData struct {
		Token string `json:"token"`
	}
	_ = json.Unmarshal(env.Data, &regData)

	client.WithCookie("auth_token", regData.Token).Get("/account").AssertRedirect("/dashboard")
	client.WithCookie("auth_token", regData.Token).Get("/dashboard").AssertOK().AssertInertia("Dashboard")
	client.WithCookie("auth_token", regData.Token).Get("/admin/builder").AssertStatus(http.StatusForbidden)

	// Login admin -> /account redirects to /dashboard, /dashboard renders Dashboard
	client.Seed("database")
	loginRes := client.PostJSON("/api/v1/auth/login", map[string]string{
		"email":    "admin@example.com",
		"password": "password123",
	}).AssertOK()

	_ = json.Unmarshal([]byte(loginRes.Body), &env)
	var loginData struct {
		Token string `json:"token"`
	}
	_ = json.Unmarshal(env.Data, &loginData)

	adminClient := client.WithCookie("auth_token", loginData.Token)
	adminClient.Get("/account").AssertRedirect("/dashboard")
	adminClient.Get("/dashboard").AssertOK().AssertInertia("Dashboard")
	adminClient.Get("/dashboard/product").AssertOK().AssertInertia("Dashboard").AssertProp("section", "product")
	adminClient.Get("/admin/builder").AssertOK().AssertInertia("AdminBuilder")

	// Reserved slug "account" is rejected
	client.WithToken(loginData.Token).PutJSON("/api/v1/pages/account", map[string]any{
		"title":         "Fake Account",
		"sections_json": "[]",
		"is_published":  true,
	}).AssertStatus(http.StatusUnprocessableEntity)
}
