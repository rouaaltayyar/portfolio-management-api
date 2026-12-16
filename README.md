# Portfolio Management API

A pure JSON API (Laravel 13 + Sanctum, no Blade) that powers a personal portfolio website **and** its owner-only dashboard.
Every section of the page, from the hero down to the contact form, is editable through the API.

The repo also contains a React frontend in [`frontend/`](frontend) that consumes the API:

- **`/`**: the public portfolio page (hero, about, services, skills, projects, resume, testimonials, contact form).
- **`/admin`**: the owner's dashboard. Every section has a form; rich-text fields use a toolbar editor (Quill) with bold, italic, colors, lists, alignment and links, so no coding knowledge is needed.

## Portfolio sections

| Section | Table | Notes |
|---|---|---|
| Hero / About me / Contact info / Photo / CV | `profiles` | single record, `headline` and `about` are rich text |
| Social links | `social_links` | GitHub, LinkedIn... |
| Services | `services` | rich-text description + optional icon image |
| Skills | `skills` | category + level 0-100 |
| Projects (works) | `projects` | **link (`url`) + image required**, optional repo link |
| Experience | `experiences` | `end_date = null` means "present" |
| Education | `educations` | |
| Testimonials | `testimonials` | optional client photo |
| Contact messages | `messages` | sent by visitors, read by the owner |

Every list section has a `sort_order` column so the owner chooses the display order.

## Database diagram

```mermaid
erDiagram
    users ||--o{ personal_access_tokens : "logs in (Sanctum)"
    users { bigint id string name string email string password }
    profiles { bigint id string full_name string job_title text headline longtext about string avatar string cv string email string phone string address int years_of_experience }
    social_links { bigint id string platform string url string icon int sort_order }
    services { bigint id string title text description string icon int sort_order }
    skills { bigint id string name string category int level int sort_order }
    projects { bigint id string title longtext description string url string image string repo_url int sort_order }
    experiences { bigint id string company string position text description date start_date date end_date int sort_order }
    educations { bigint id string institution string degree text description date start_date date end_date int sort_order }
    testimonials { bigint id string client_name string client_position text content string avatar int sort_order }
    messages { bigint id string name string email string subject text body timestamp read_at }
```

The portfolio belongs to one person, so the content tables have no `user_id`: there is exactly one owner account.

## Owner-only dashboard

- There is **no registration endpoint**. The single owner account is created by the seeder from `OWNER_NAME`, `OWNER_EMAIL` and `OWNER_PASSWORD` in `.env`.
- `POST /api/login` returns a Sanctum token. Every `/api/admin/*` route needs `Authorization: Bearer <token>`, otherwise it returns `401`.
- Login and the contact form are rate limited (5 requests/minute).
- The owner can change their name, email and password via `PUT /api/admin/account`.

## Rich text (bonus)

Fields `headline`, `about`, `description` and `content` store **HTML**. A dashboard frontend uses any WYSIWYG editor (Quill, TinyMCE, CKEditor...) whose buttons produce bold, italic, underline, colors, line breaks, lists, headings and links. The owner needs no coding knowledge.

The API keeps that formatting and **sanitizes** it with HTMLPurifier (`app/Casts/SafeHtml.php`): `<script>`, `onclick`/`onerror` attributes, `javascript:` links and any other unlisted tags are removed before saving, so the public page can render the HTML safely.

## Endpoints

Full docs with examples are in the Postman collection: [`docs/Portfolio-API.postman_collection.json`](docs/Portfolio-API.postman_collection.json).

| Method | Path | Auth |
|---|---|---|
| GET | `/api/portfolio` | public: the whole page in one call |
| GET | `/api/projects/{id}` | public |
| POST | `/api/contact` | public |
| POST | `/api/login` | public |
| GET, POST | `/api/admin/me`, `/api/admin/logout` | owner |
| PUT | `/api/admin/account` | owner |
| GET, PUT/POST | `/api/admin/profile` | owner |
| CRUD | `/api/admin/{social-links,services,skills,projects,experiences,educations,testimonials}` | owner |
| GET, DELETE | `/api/admin/messages` | owner (opening a message marks it as read) |

Uploads must be sent as `multipart/form-data`. To update a record **with a file**, send `POST` with `_method=PUT`, because PHP does not read files from a real `PUT` request. Responses include a `*_url` field (e.g. `image_url`) with the public file URL.

## Setup

Requirements: PHP 8.4+ with `pdo_sqlite`, `gd` and `fileinfo` extensions enabled, and Composer.

```bash
composer install
cp .env.example .env          # then set OWNER_EMAIL / OWNER_PASSWORD
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Run the tests:

```bash
php artisan test
```

### Frontend

Requirements: Node 20+. With the API running on `http://localhost:8000`:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173 for the site and http://localhost:5173/admin for the dashboard (log in with the owner account).
In development, Vite forwards `/api` and `/storage` to Laravel. For production, set `VITE_API_URL` to the API's full URL and run `npm run build`; the `dist/` folder is a static site. It needs a host that sends every path to `index.html`, so routes like `/admin/projects` keep working on refresh.
