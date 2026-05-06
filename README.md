# Workify Platform Documentation

## Table of Contents
- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Frontend Documentation](#frontend-documentation)
- [Backend Documentation](#backend-documentation)
- [API Reference](#api-reference)
- [Features Guide](#features-guide)
- [Setup & Installation](#setup--installation)

---

## Project Overview

**Workify** is a full-stack freelance marketplace platform connecting freelancers with clients. The platform supports:

- **Freelancers** - Create gigs, respond to offers, manage hires with milestones
- **Clients** - Post job offers, browse freelancer gigs, hire talent
- **Admins** - Manage users, moderate content, oversee withdrawals

### Tech Stack
- **Frontend**: Angular 15 + Ionic 7 (Mobile-responsive PWA)
- **Backend**: Python Flask + MongoDB
- **Authentication**: JWT-based with role-based access control
- **Real-time**: Messaging system with conversation management

---

## Architecture

```
Workify/
├── frontend/          # Angular + Ionic mobile app
│   ├── src/app/
│   │   ├── pages/        # 15+ feature pages
│   │   ├── services/     # API integration services
│   │   ├── models/       # TypeScript interfaces
│   │   └── components/   # Reusable components
│   └── theme/           # SCSS styling system
│
└── backend/           # Flask API server
    ├── app/
    │   ├── routes/       # 50+ API endpoints
    │   ├── models/       # MongoDB collections
    │   ├── services/     # Business logic layer
    │   └── extensions/   # Flask extensions
    └── tests/           # Unit & integration tests
```

---

## Frontend Documentation

### Pages Structure

| Page Path | Purpose | Access |
|-----------|---------|--------|
| `/auth/register` | User registration with role selection | Public |
| `/auth/login` | Authentication | Public |
| `/auth/password-reset-request` | Request password reset | Public |
| `/auth/password-reset-confirm` | Confirm reset with token | Public |
| `/home` | Dashboard with role-based views | Authenticated |
| `/gigs/my-gigs` | Freelancer's gig management | Freelancer |
| `/gigs/create-gig` | Gig creation form | Freelancer |
| `/gigs/gig-detail/:id` | Gig details with edit/delete | Owner/Public |
| `/gigs/earnings-history` | Earnings tracking | Freelancer |
| `/job-marketplace` | Public gig marketplace | All |
| `/offers` | Proposals & offers management | Authenticated |
| `/offers/proposal-create` | Create direct proposal | Authenticated |
| `/offers/proposal-detail/:id` | Proposal details with status/delete | Parties |
| `/offers/proposal-review/:id` | Review & rating form | Parties |
| `/hires` | Active & past hires list | Authenticated |
| `/hires/hire-detail/:id` | Milestone management | Parties |
| `/store/storefront` | Digital products marketplace | All |
| `/store/submit-product` | Product upload form | Seller |
| `/store/purchases` | Purchase history | Buyer |
| `/profile/freelancer-profile` | Public freelancer profile | All |
| `/profile/profile-setup` | Profile completion form | Authenticated |
| `/directory` | User directory with search | Authenticated |
| `/payouts/withdrawals` | Withdrawal requests & history | Authenticated |
| `/admin/*` | Admin dashboard & management | Admin |

### Frontend Services

#### Core Services

**AuthService** (`services/api/auth/auth.service.ts`)
- `register(user)` - Register new user
- `login(user)` - Authenticate and store JWT
- `logout()` - Clear stored credentials
- `getToken()` - Retrieve JWT token
- `getStoredUserRole()` - Get user role from storage
- `isLoggedIn()` - Check authentication status

**GigService** (`services/api/gig/gig.service.ts`)
- `getGigs(search?, category?, minPrice?, maxPrice?, location?, page?, perPage?)` - List gigs with filters
- `getGigById(gigId)` - Get single gig details
- `getMyGigs()` - Get current user's gigs
- `createGig(payload)` - Create new gig
- `updateGig(gigId, payload)` - Update gig
- `deleteGig(gigId)` - Delete gig
- `getCategories()` - Get all categories

**ProposalsService** (`services/api/proposals/proposals.service.ts`)
- `getMyProposals(role?)` - Get user's proposals
- `getProposal(proposalId)` - Get single proposal
- `createProposal(payload)` - Create new proposal
- `updateStatus(proposalId, status)` - Update proposal status
- `deleteProposal(proposalId)` - Delete proposal

**OffersService** (`services/api/offers/offers.service.ts`)
- `getOffers(status?)` - List offers
- `getMyOffers()` - Get current user's offers
- `createOffer(payload)` - Create new offer
- `closeOffer(offerId)` - Close offer

**MessagesService** (`services/api/messages/messages.service.ts`)
- `getConversations(userId, filter?)` - Get user's conversations
- `getMessages(conversationId, userId)` - Get messages in conversation
- `startConversation(userId1, userId2)` - Start or get conversation
- `sendMessage(payload)` - Send message
- `archiveConversation(conversationId, userId)` - Archive conversation

**HiresService** (`services/api/hires/hires.service.ts`)
- `getMyHires(role?)` - Get user's hires
- `createMilestone(hireId, payload)` - Create milestone
- `updateMilestoneStatus(milestoneId, status)` - Update milestone status

**StoreService** (`services/api/store/store.service.ts`)
- `getProducts()` - List public products
- `createProduct(payload)` - Create new product
- `getMyProducts()` - Get seller's products
- `updateProduct(productId, payload)` - Update product
- `buyProduct(productId)` - Purchase product
- `getMyPurchases()` - Get purchase history

**PayoutsService** (`services/api/payouts/payouts.service.ts`)
- `getBalance()` - Get wallet balance
- `requestWithdrawal(amount)` - Request withdrawal
- `getMyWithdrawals()` - Get withdrawal history

#### Supporting Services

- **HomeService** - Dashboard data aggregation
- **UsersService** - User profile management
- **ReviewsService** - Review CRUD operations
- **ReportsService** - Gig reporting
- **ProfileService** - Profile setup data (skills, currencies, degrees)
- **FileUploadService** - File uploads with progress tracking

---

## Backend Documentation

### API Routes Reference

#### Authentication Routes (`/auth`)

| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| POST | `/register` | Register new user | Public |
| POST | `/login` | Authenticate user | Public |
| POST | `/password-reset/request` | Request password reset | Public |
| POST | `/password-reset/confirm` | Confirm reset with token | Public |

#### Gigs Routes (`/gigs`)

| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| GET | `/` | List gigs with filters | Public |
| GET | `/categories` | Get all categories | Public |
| GET | `/my-gigs` | Get current user's gigs | Freelancer |
| GET | `/<gig_id>` | Get gig details | Public/Auth |
| POST | `/` | Create new gig | Freelancer |
| PUT | `/<gig_id>` | Update gig | Owner |
| DELETE | `/<gig_id>` | Delete gig | Owner |

#### Proposals Routes (`/proposals`)

| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| GET | `/me` | Get user's proposals | Authenticated |
| GET | `/recent` | Get recent proposals | Public |
| GET | `/<proposal_id>` | Get proposal details | Parties |
| POST | `/` | Create proposal | Authenticated |
| PATCH | `/<proposal_id>/status` | Update status | Parties |
| DELETE | `/<proposal_id>` | Delete proposal | Parties |

#### Offers Routes (`/offers`)

| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| GET | `/` | List offers with filters | Public/Auth |
| GET | `/mine` | Get current user's offers | Client |
| GET | `/<offer_id>` | Get offer details | Public/Auth |
| POST | `/` | Create offer | Client |
| PUT | `/<offer_id>` | Update offer | Client |
| DELETE | `/<offer_id>` | Close offer | Client |

#### Hires Routes (`/hires`)

| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| GET | `/me` | List user's hires | Authenticated |
| POST | `/<hire_id>/milestones` | Create milestone | Parties |
| PATCH | `/milestones/<milestone_id>/status` | Update milestone status | Parties |

#### Messages Routes (`/messages`)

| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| POST | `/send` | Send message | Authenticated |
| GET | `/conversations/<user_id>` | Get conversations | Authenticated |
| GET | `/conversations/<conv_id>/messages/<user_id>` | Get messages | Parties |
| GET | `/start/<user_id_1>/<user_id_2>` | Start conversation | Authenticated |
| POST | `/conversations/<conv_id>/archive/<user_id>` | Archive conversation | Authenticated |
| POST | `/conversations/<conv_id>/unarchive/<user_id>` | Unarchive conversation | Authenticated |

#### Store Routes (`/store` or `/home`)

| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| GET | `/dashboard` | Get dashboard data | Optional Auth |
| GET | `/products` | List products | Public |
| GET | `/products/mine` | Get seller's products | Seller |
| POST | `/products` | Create product | Seller |
| PUT | `/products/<product_id>` | Update product | Seller |
| POST | `/products/<product_id>/buy` | Purchase product | Buyer |
| GET | `/purchases` | Get purchase history | Buyer |

#### User Routes (`/users`)

| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| GET | `/me` | Get current user profile | Authenticated |
| GET | `/directory` | Get active users directory | Authenticated |
| PUT | `/profile` | Update profile | Authenticated |
| GET | `/` | List all users | Admin |
| PATCH | `/<user_id>` | Update user role/status | Admin |

#### Reports Routes (`/reports`)

| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| POST | `/` | Submit gig report | Authenticated |
| GET | `/` | List reports | Admin |
| PATCH | `/<report_id>/resolve` | Resolve report | Admin |

#### Payouts Routes (`/payouts`)

| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| GET | `/balance` | Get wallet balance | Authenticated |
| POST | `/withdrawals` | Request withdrawal | Authenticated |
| GET | `/withdrawals/mine` | Get withdrawal history | Authenticated |
| GET | `/withdrawals` | List withdrawal requests | Admin |
| PATCH | `/withdrawals/<withdrawal_id>` | Review withdrawal | Admin |

#### Upload Routes (`/upload`)

| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| POST | `/photo` | Upload profile photo | Authenticated |
| POST | `/cv` | Upload CV document | Authenticated |
| POST | `/portfolio-image` | Upload portfolio image | Authenticated |

#### Admin Routes (`/admin`)

| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| GET | `/summary` | Get admin dashboard summary | Admin |
| GET | `/freelancer-verifications` | List verification requests | Admin |
| PATCH | `/freelancer-verifications/<request_id>` | Review verification | Admin |
| GET | `/products-review` | List products pending review | Admin |
| PATCH | `/products-review/<product_id>` | Review product | Admin |
| GET | `/gigs-review` | List gigs pending review | Admin |
| PATCH | `/gigs-review/<gig_id>` | Review gig | Admin |
| GET | `/reports` | List reports | Admin |
| PATCH | `/reports/<report_id>/resolve` | Resolve report | Admin |
| GET | `/withdrawals` | List withdrawal requests | Admin |
| PATCH | `/withdrawals/<withdrawal_id>` | Review withdrawal | Admin |
| GET | `/users` | List/manage users | Admin |
| PATCH | `/users/<user_id>` | Update user role/status | Admin |
| GET | `/reference-data` | Get categories and tags | Admin |
| POST | `/reference-data/categories` | Add category | Admin |
| DELETE | `/reference-data/categories/<category_id>` | Disable category | Admin |
| POST | `/reference-data/tags` | Add tag | Admin |
| DELETE | `/reference-data/tags/<tag_name>` | Disable tag | Admin |

### Backend Models

#### User Model (`user_model.py`)

| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Unique identifier |
| `email` | string | User email (unique) |
| `password` | string | Hashed password |
| `role` | string | 'freelancer', 'client', 'admin' |
| `status` | string | 'pending', 'active', 'blocked' |
| `profile_status` | string | 'draft', 'pending', 'approved', 'rejected' |
| `first_name` | string | First name |
| `last_name` | string | Last name |
| `profile` | object | Profile subdocument |
| `created_at` | datetime | Creation timestamp |
| `updated_at` | datetime | Last update |

**Profile Subdocument:**
- `bio`, `skills[]`, `cv_url`, `portfolio[]`, `hourly_rate`, `availability`
- `title`, `location`, `category`, `education[]`, `avatar`
- `currency`, `min_budget`, `company_name`, `industry` (clients)

#### Gig Model (`gig_model.py`)

| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Unique identifier |
| `title` | string | Gig title |
| `description` | string | Short description |
| `category` | string | Gig category |
| `price` | number | Gig price |
| `location` | string | Work location |
| `delivery` | string | Delivery time |
| `freelancer_id` | ObjectId | Reference to freelancer |
| `tags[]` | array | Search tags |
| `status` | string | 'pending', 'active', 'deleted' |
| `views` | number | View counter |
| `orders` | number | Order counter |
| `created_at` | datetime | Creation timestamp |

#### Proposal Model (`proposal_model.py`)

| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Unique identifier |
| `freelancer_id` | ObjectId | Reference to freelancer |
| `client_id` | ObjectId | Reference to client |
| `gig_id` | ObjectId | Reference to gig (optional) |
| `offer_id` | ObjectId | Reference to offer (optional) |
| `title` | string | Proposal title |
| `description` | string | Proposal description |
| `budget` | number | Proposed budget |
| `status` | string | 'pending', 'accepted', 'rejected', 'withdrawn' |
| `created_at` | datetime | Creation timestamp |

#### Offer Model (`offer_model.py`)

| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Unique identifier |
| `client_id` | ObjectId | Reference to client |
| `title` | string | Offer title |
| `description` | string | Offer description |
| `budget` | number | Budget amount |
| `deadline` | string | Deadline date |
| `delivery_days` | number | Delivery time |
| `category` | string | Offer category |
| `tags[]` | array | Tags |
| `status` | string | 'open', 'closed', 'awarded' |
| `created_at` | datetime | Creation timestamp |

#### Hire Model (`hire_model.py`)

| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Unique identifier |
| `client_id` | ObjectId | Reference to client |
| `freelancer_id` | ObjectId | Reference to freelancer |
| `proposal_id` | ObjectId | Reference to proposal |
| `title` | string | Hire title |
| `budget` | number | Budget amount |
| `status` | string | 'active', 'completed', 'cancelled' |
| `created_at` | datetime | Creation timestamp |

#### Milestone Model (`milestone_model.py`)

| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Unique identifier |
| `hire_id` | ObjectId | Reference to hire |
| `title` | string | Milestone title |
| `amount` | number | Milestone amount |
| `status` | string | 'pending', 'submitted', 'approved', 'paid', 'cancelled' |
| `created_by` | ObjectId | Reference to creator |
| `created_at` | datetime | Creation timestamp |

#### Product Model (`product_model.py`)

| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Unique identifier |
| `seller_id` | ObjectId | Reference to seller |
| `title` | string | Product title |
| `description` | string | Product description |
| `price` | number | Product price |
| `category` | string | Product category |
| `version` | string | Product version |
| `license` | string | License type |
| `file_url` | string | Download URL |
| `preview_url` | string | Preview URL |
| `thumbnail_url` | string | Thumbnail image |
| `status` | string | 'pending', 'approved', 'rejected' |
| `downloads` | number | Download counter |
| `rating` | number | Average rating |
| `created_at` | datetime | Creation timestamp |

#### Message & Conversation Models

**Messages Collection:**
- `_id`, `conversation_id`, `sender_id`, `text`, `attachment_url`, `status`, `created_at`

**Conversations Collection:**
- `_id`, `participants[]`, `type`, `last_message`, `last_message_timestamp`, `archived_by[]`

#### Review Model (`review_model.py`)

| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Unique identifier |
| `reviewer_id` | ObjectId | Reference to reviewer |
| `reviewee_id` | ObjectId | Reference to reviewee |
| `gig_id` | ObjectId | Reference to gig (optional) |
| `proposal_id` | ObjectId | Reference to proposal (optional) |
| `rating` | number | Rating (1-5) |
| `title` | string | Review title |
| `comment` | string | Review comment |
| `is_public` | boolean | Public visibility |
| `created_at` | datetime | Creation timestamp |

#### Withdrawal Model (`withdrawal_model.py`)

| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Unique identifier |
| `user_id` | ObjectId | Reference to user |
| `amount` | number | Withdrawal amount |
| `status` | string | 'requested', 'approved', 'rejected', 'paid' |
| `notes` | string | Admin notes |
| `reviewed_by` | ObjectId | Reference to admin |
| `created_at` | datetime | Creation timestamp |

#### Report Model (`report_model.py`)

| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Unique identifier |
| `target_type` | string | 'gig' |
| `target_id` | string | ID of reported item |
| `reason` | string | Report reason |
| `details` | string | Additional details |
| `status` | string | 'open', 'resolved' |
| `reporter_id` | ObjectId | Reference to reporter |
| `resolved_by` | ObjectId | Reference to admin |
| `created_at` | datetime | Creation timestamp |

---

## Features Guide

### For Freelancers

#### Gig Management
1. **Create Gig**: Navigate to "My Gigs" → "Create New Gig"
   - Fill in title, description, category, price, delivery time
   - Add tags for discoverability
   - Upload gig image
   - Add detailed description and requirements

2. **Edit/Delete Gigs**: From "My Gigs" list, click on a gig to view details
   - Use "Edit" button to modify (only when status is 'pending' or 'active')
   - Use "Delete" button to remove gig

3. **Track Performance**: View earnings history
   - Total orders, estimated earnings, average per order
   - Monthly progress chart
   - Gig-wise earnings breakdown

#### Proposals & Offers
- **Receive Proposals**: Clients send proposals to your gigs
- **Create Proposals**: Browse offers in "Job Marketplace" and respond
- **Manage Proposals**: View all proposals in "Offers" page
  - Filter by status (pending, accepted, rejected, withdrawn)
  - Delete proposals when no longer needed
  - Click to view full details

#### Hires & Milestones
1. **Active Hires**: View in "Hires" page under "Active" tab
2. **Milestone Management**:
   - View milestones for each hire
   - Submit work for milestone completion
   - Track payment status
3. **Complete Hires**: Mark milestones as complete, request payment

#### Profile & Earnings
- **Profile Setup**: Complete profile with bio, skills, education
- **Portfolio**: Showcase work with images and descriptions
- **Verification**: Submit for admin verification
- **Earnings**: Track total earnings, request withdrawals
- **Payouts**: View withdrawal history and request new withdrawals

### For Clients

#### Job Marketplace
1. **Browse Gigs**: Visit "Job Marketplace"
   - Filter by category, price range, location
   - Search by keywords
   - View freelancer ratings and reviews
   - Click gig for full details

2. **Contact Freelancers**: From gig detail or marketplace
   - Click "Contact" to start chat
   - Automatically redirected to chat, current window closes

#### Offers Management
1. **Create Offer**: From "Offers" page → "New Offer"
   - Set title, description, budget, deadline
   - Add category and tags
   - Publish to attract freelancers

2. **Review Proposals**: View proposals on your offers
   - Filter by status
   - Accept or reject proposals
   - Delete proposals when done

3. **Close Offers**: When position is filled
   - Click "Close Offer" on offer card

#### Hiring & Milestones
1. **Create Hire**: From accepted proposal
   - Define project title and budget
   - Set up milestones

2. **Milestone Management**:
   - Review submitted work
   - Approve completed milestones
   - Process payments

#### Digital Store
- **Browse Products**: Visit "Store" page
- **Preview Products**: View details before purchase
- **Purchase**: Buy digital products (software, assets, templates)
- **Access Purchases**: Download from "Purchases" page

### For Admins

#### Dashboard & Overview
- View platform summary statistics
- Monitor user growth, transaction volume
- Track pending approvals

#### User Management
1. **View Users**: List all platform users
2. **Update Roles**: Change user roles (freelancer ↔ client ↔ admin)
3. **Manage Status**: Block/unblock users
4. **Directory**: Browse active users

#### Content Moderation
1. **Freelancer Verifications**:
   - Review verification requests
   - Approve or reject with notes

2. **Gig Reviews**:
   - Review pending gigs
   - Approve or reject with feedback

3. **Product Reviews**:
   - Review digital products
   - Approve or reject with notes

4. **Reports Handling**:
   - View reports on gigs
   - Investigate and resolve
   - Take action on reported content

#### Financial Oversight
1. **Withdrawal Requests**:
   - Review pending withdrawals
   - Approve or reject
   - Add admin notes

2. **Platform Summary**:
   - View total transaction volume
   - Monitor platform earnings

#### Reference Data
- **Categories**: Add, enable/disable categories
- **Tags**: Manage search tags
- **Skills**: Manage skill database

### Platform-Wide Features

#### Real-time Messaging
- **Start Conversation**: Click "Contact" on gig or user profile
- **Send Messages**: Text and attachments
- **Message Status**: Track sent, delivered, read
- **Archive Conversations**: Keep inbox organized
- **Window Behavior**: Contact redirects to chat, original window closes

#### Review System
- **Leave Review**: After completed work (from proposal detail)
- **Rating**: 1-5 star rating
- **Review Title & Comment**: Add detailed feedback
- **Public Display**: Reviews show on freelancer profiles

#### Search & Filtering
- **Full-text Search**: Across gigs, users, products
- **Category Filters**: Browse by category
- **Price Range**: Filter by budget
- **Location**: Filter by work location
- **Infinite Scroll**: Smooth pagination experience

#### File Uploads
- **Profile Photos**: Upload avatar image
- **CV/Resume**: Upload for freelancer profiles
- **Portfolio Images**: Showcase work samples
- **Progress Tracking**: See upload progress

---

## Setup & Installation

### Prerequisites
- Node.js 16+ and npm
- Python 3.9+
- MongoDB 4.4+

### Backend Setup

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env with your configuration

# Start MongoDB
# (Ensure MongoDB is running on your system)

# Run the Flask server
python run.py
```

### Frontend Setup

```bash
cd frontend
npm install

# Configure API endpoint
# Edit src/config/api.config.ts if needed

# Start development server
ionic serve
# or
npm start
```

### Environment Variables (Backend)

```env
MONGO_URI=mongodb://localhost:27017/workify
JWT_SECRET=your-super-secret-jwt-key
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
ADMIN_INVITE_CODE=admin-secret-code
```

### Build for Production

```bash
cd frontend
npm run build
# Output in dist/ folder
```

---

## Troubleshooting

### Common Issues

1. **Build fails with SCSS errors**
   - Ensure mixins import path is `../../../../theme/mixins`
   - Check all SCSS files use correct relative paths

2. **"Property does not exist" errors**
   - Verify variable names match between TypeScript and HTML
   - Check for typo (e.g., `updating` vs `processing`)

3. **API 401 Unauthorized**
   - Check JWT token is stored correctly
   - Verify token hasn't expired
   - Ensure `Authorization` header is set

4. **MongoDB connection fails**
   - Verify MongoDB is running
   - Check `MONGO_URI` in `.env`

---

## Contact & Support

For issues, feature requests, or questions:
- Report bugs via GitHub issues
- Check `/admin/reports` for platform issues

---

**Last Updated**: May 2026
**Version**: 1.0.0
**Maintainers**: Workify Team
