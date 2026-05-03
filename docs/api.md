# API Summary

Base path: `/api`

## Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/password-reset/request`
- `POST /auth/password-reset/confirm`

Admin registration requires `admin_code` matching `ADMIN_REGISTRATION_CODE`.

## Users And Profiles

- `GET /users/me`
- `GET /users`
- `GET /users/directory`
- `PUT /users/profile`

## Profile Reference Data

- `GET /profile/categories`
- `GET /profile/skills`
- `GET /profile/skills/search`
- `GET /profile/education-degrees`
- `GET /profile/currencies`

## Gigs

- `GET /gigs`
- `POST /gigs`
- `GET /gigs/<gig_id>`
- `PUT /gigs/<gig_id>`
- `DELETE /gigs/<gig_id>`
- `GET /gigs/my-gigs`
- `GET /gigs/categories`

## Offers

- `GET /offers`
- `POST /offers`
- `GET /offers/mine`
- `GET /offers/<offer_id>`
- `PUT /offers/<offer_id>`
- `DELETE /offers/<offer_id>`

## Proposals

- `POST /proposals`
- `GET /proposals/me`
- `GET /proposals/recent`
- `GET /proposals/<proposal_id>`
- `PATCH /proposals/<proposal_id>/status`

## Messages

- `POST /messages/send`
- `GET /messages/conversations/<user_id>`
- `GET /messages/conversations/<conversation_id>/messages/<user_id>`
- `GET /messages/start/<user_id_1>/<user_id_2>`
- `POST /messages/conversations/<conversation_id>/archive/<user_id>`
- `POST /messages/conversations/<conversation_id>/unarchive/<user_id>`

## Store

Mounted at `/api/home`.

- `GET /home/dashboard`
- `GET /home/products`
- `POST /home/products`
- `GET /home/products/mine`
- `PUT /home/products/<product_id>`
- `POST /home/products/<product_id>/buy`
- `GET /home/purchases`

## Reports

- `POST /reports`

## Admin

- `GET /admin/summary`
- `GET /admin/freelancer-verifications`
- `GET /admin/freelancer-verifications/summary`
- `PATCH /admin/freelancer-verifications/<request_id>`
- `GET /admin/products-review`
- `GET /admin/products-review/summary`
- `PATCH /admin/products-review/<product_id>`
- `GET /admin/gigs-review`
- `PATCH /admin/gigs-review/<gig_id>`
- `GET /admin/reports`
- `PATCH /admin/reports/<report_id>/resolve`
- `GET /admin/users`
- `PATCH /admin/users/<user_id>`
- `GET /admin/reference-data`
- `POST /admin/reference-data/categories`
- `DELETE /admin/reference-data/categories/<category_id>`
- `POST /admin/reference-data/tags`
- `DELETE /admin/reference-data/tags/<tag_name>`

