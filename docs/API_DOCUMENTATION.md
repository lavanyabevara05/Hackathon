# API Documentation — Pushkaralu Sahayak

Base URL: `http://localhost:8000`

## Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Sign in with email/username & password; returns JWT |
| `POST` | `/api/auth/logout` | Authenticated | Revokes current JWT token |
| `GET` | `/api/auth/me` | Authenticated | Returns current user profile |
| `POST` | `/api/auth/forgot-password` | Public | Notifies Admin of password reset request |
| `PUT` | `/api/auth/change-password` | Authenticated | Change current user password |
| `PUT` | `/api/auth/profile` | Authenticated | Update name, phone, assigned location |

## AI Voice & Text Assistant
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/assistant/voice` | Volunteer / Admin | Multipart audio + optional browser fallback transcript; auto-detects language, translates, queries verified KB, generates cached TTS audio, auto-escalates if uncertain |
| `POST` | `/api/assistant/text` | Volunteer / Admin | Same end-to-end pipeline for text queries |
| `GET` | `/api/assistant/languages` | Public | Returns supported language metadata (`te`, `ta`, `or`, `en`, `hi`) |
| `GET` | `/api/assistant/categories` | Public | Returns all 14 Pushkaralu KB categories |

## Volunteer Portal & Conversations
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/volunteer/dashboard` | Volunteer / Admin | Overview counts and recent activity |
| `GET` | `/api/conversations` | Volunteer / Admin | List & filter conversations (volunteers see own; admins see all) |
| `GET` | `/api/conversations/{id}` | Volunteer / Admin | Retrieve single conversation detail & cached audio URLs |
| `POST` | `/api/helpdesk/escalate` | Volunteer / Admin | Manually escalate query to Admin Helpdesk |
| `GET` | `/api/volunteer/helpdesk` | Volunteer / Admin | List volunteer's escalated tickets |

## Admin Management
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | Admin | System totals, language distribution, recent activity |
| `GET/POST` | `/api/admin/volunteers` | Admin | List/search/filter or create volunteer accounts |
| `PUT/DELETE` | `/api/admin/volunteers/{id}` | Admin | Edit, activate/deactivate, or delete volunteer |
| `POST` | `/api/admin/volunteers/{id}/reset-password` | Admin | Reset volunteer password |
| `GET` | `/api/admin/volunteers/{id}/activity` | Admin | View volunteer conversation/ticket counts and logs |
| `GET` | `/api/admin/helpdesk` | Admin | View & filter all helpdesk tickets |
| `GET` | `/api/admin/helpdesk/{id}` | Admin | Ticket detail |
| `POST` | `/api/admin/helpdesk/{id}/translate` | Admin | Translate English solution into stored `detected_language` |
| `POST` | `/api/admin/helpdesk/{id}/solution` | Admin | Publish solution, generate native audio, notify volunteer, mark resolved |
| `PUT` | `/api/admin/helpdesk/{id}/status` | Admin | Update ticket status (`pending`, `in_progress`, `resolved`) |
| `GET/POST/PUT/DELETE` | `/api/admin/knowledge-base` | Admin | Manage KB entries & verification status across 14 categories |
| `GET/POST/PUT/DELETE` | `/api/admin/locations` | Admin | Manage Pushkaralu ghats/camps/hubs & crowd status |
| `GET` | `/api/admin/reports` | Admin | Language, category, resolution & volunteer analytics |
| `GET/PUT` | `/api/admin/settings` | Admin | View/update AI safety threshold & integration status |
| `POST` | `/api/admin/announcements` | Admin | Broadcast real-time announcement to volunteers |

## Notifications & WebSockets
- `GET /api/notifications`, `PUT /api/notifications/{id}/read`, `PUT /api/notifications/read-all`
- `WS /ws/notifications?token=<jwt>` — Emits `new_ticket`, `ticket_updated`, `solution_published`, `notification_received`
