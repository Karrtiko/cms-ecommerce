package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "0001_01_01_000000_create_users_table", Run: createUsersTable},
	{Name: "0001_01_01_000001_create_sessions_table", Run: createSessionsTable},
	{Name: "0001_01_01_000002_create_cache_table", Run: createCacheTable},
	{Name: "0001_01_01_000003_create_jobs_table", Run: createJobsTable},
	{Name: "2026_01_01_000001_create_ecommerce_tables", Run: createEcommerceTables},
	{Name: "2026_01_02_000001_upgrade_cms_architecture", Run: upgradeCMSArchitecture},
	{Name: "2026_01_02_000002_create_api_tokens_table", Run: createAPITokensTable},
	{Name: "2026_01_03_000001_add_navbar_id_to_pages", Run: addNavbarIDToPages},
}
