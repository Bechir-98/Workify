# Data Models

## User

Collection: `users`

Important fields:

- `_id`
- `email`
- `password`
- `role`: `freelancer`, `client`, `admin`
- `status`: `pending`, `active`, `blocked`
- `profile_status`: `draft`, `pending`, `approved`, `rejected`
- `profile_review_notes`
- `first_name`
- `last_name`
- `profile`
- `created_at`
- `updated_at`
- `is_active`

## Freelancer Profile

Stored inside `users.profile`.

Important fields:

- `bio`
- `skills`
- `cv_url`
- `portfolio`
- `education`
- `title`
- `location`
- `hourly_rate`
- `availability`
- `category`
- `avatar`
- `currency`
- `min_budget`

## Gig

Collection: `gigs`

Important fields:

- `_id`
- `freelancer_id`
- `title`
- `description`
- `category`
- `price`
- `delivery`
- `tags`
- `status`: `pending`, `active`, `deleted`
- `created_at`
- `updated_at`

## Offer

Collection: `offers`

Important fields:

- `_id`
- `client_id`
- `title`
- `description`
- `budget`
- `deadline`
- `delivery_days`
- `category`
- `tags`
- `status`: `open`, `closed`, `awarded`
- `created_at`
- `updated_at`

## Proposal

Collection: `proposals`

Important fields:

- `_id`
- `freelancer_id`
- `client_id`
- `gig_id`
- `offer_id`
- `title`
- `description`
- `budget`
- `status`: `pending`, `accepted`, `rejected`, `withdrawn`
- `created_at`
- `updated_at`

## Message

Collections:

- `messages`
- `conversations`

Important fields:

- conversation participants
- sender
- text
- attachment URL
- status
- timestamps

## Product

Collection: `products`

Important fields:

- `_id`
- `seller_id`
- `title`
- `description`
- `price`
- `category`
- `version`
- `license`
- `file_url`
- `preview_url`
- `status`: `pending`, `approved`, `rejected`
- `downloads`
- `rating`
- `review_count`
- `review_notes`
- `created_at`
- `updated_at`

## Order

Collection: `orders`

Important fields:

- `_id`
- `product_id`
- `buyer_id`
- `seller_id`
- `amount`
- `status`
- `license_key`
- `created_at`
- `updated_at`

## Report

Collection: `reports`

Important fields:

- `_id`
- `reporter_id`
- `target_type`
- `target_id`
- `reason`
- `details`
- `status`: `open`, `resolved`
- `created_at`
- `updated_at`

