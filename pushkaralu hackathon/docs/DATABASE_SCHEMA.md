# Database Schema — Pushkaralu Sahayak

Database: `pushkaralu_sahayak` (MongoDB via Motor, with local JSON fallback when `USE_LOCAL_DB_FALLBACK=true`).

## Collections
1. **`users`**: `user_id` (unique), `name`, `email` (unique), `username` (unique), `password_hash` (bcrypt), `role` (`admin` | `volunteer`), `phone`, `assigned_location`, `is_active`, `created_at`, `updated_at`, `last_login`.
2. **`knowledge_base`**: `entry_id` (unique), `title`, `category` (14 official categories), `description`, `location`, `address`, `nearby_landmark`, `timings`, `contact_number`, `available_facilities`, `relevant_languages`, `verification_status` (`verified` | `unverified`), `is_sample`, `keywords`, `last_updated`, `updated_by`.
3. **`locations`**: `location_id` (unique), `name`, `zone`, `location_type`, `address`, `landmark`, `timings`, `contact_number`, `crowd_status`, `is_accessible`, `verification_status`, `is_sample`, `last_updated`, `updated_by`.
4. **`conversations`**: `conversation_id` (unique), `volunteer_id`, `volunteer_name`, `detected_language`, `detected_language_name`, `original_transcription`, `english_transcription`, `ai_response_english`, `ai_response_native`, `original_audio_url`, `audio_url`, `category`, `confidence`, `status`, `is_emergency`, `sources`, `ticket_id`, `input_mode`, `ai_metadata`, `created_at`.
5. **`helpdesk_tickets`**: `ticket_id` (unique), `conversation_id`, `volunteer_id`, `volunteer_name`, `detected_language`, `detected_language_name`, `original_query`, `original_transcription`, `english_transcription`, `original_audio_url`, `category`, `notes`, `escalation_type` (`auto` | `manual`), `is_emergency`, `admin_solution_english`, `admin_solution_native`, `solution_audio_url`, `status` (`pending` | `in_progress` | `resolved`), `resolved_by`, `created_at`, `updated_at`, `resolved_at`.
6. **`notifications`**: `notification_id` (unique), `event_type`, `title`, `message`, `recipient_role`, `recipient_user_id`, `ticket_id`, `conversation_id`, `is_read`, `created_at`.
7. **`audio_files`**: `audio_id` (unique), `filename`, `file_path`, `audio_url`, `language`, `mime_type`, `size_bytes`, `reference_type`, `reference_id`, `provider`, `created_at`.
8. **`activity_logs`**: `log_id`, `actor_id`, `actor_role`, `action`, `target_type`, `target_id`, `details`, `created_at`.
