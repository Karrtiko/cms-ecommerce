package feature_test

import (
	"testing"

	"app/tests"
)

func TestTheStorefrontPageRenders(t *testing.T) {
	client := tests.New(t)

	client.Get("/").AssertOK().AssertInertia("Storefront").AssertProp("slug", "home")
}
