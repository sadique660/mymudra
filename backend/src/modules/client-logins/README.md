# Client Login Module

## Overview

This module handles **client onboarding** for converted leads. It is **NOT** an authentication system - it's a record-keeping system for loan details when a lead is converted to a client.

## Architecture

Following SOLID principles and separation of concerns, this module is split into **Web** and **Mobile** implementations:

```
client-logins/
├── clientLogins.repo.ts          # Shared repository (data access layer)
├── web/                           # Web-specific implementation
│   ├── clientLogin.dto.ts         # Web DTOs and validation schemas
│   ├── clientLogin.service.ts     # Web business logic
│   ├── clientLogins.controller.ts # Web HTTP handlers
│   └── routes.ts                  # Web routes
└── mobile/                        # Mobile-specific implementation
    ├── clientLogin.dto.ts         # Mobile DTOs and validation schemas
    ├── clientLogin.service.ts     # Mobile business logic
    ├── clientLogins.controller.ts # Mobile HTTP handlers
    └── routes.ts                  # Mobile routes
```

## Why Separate Web and Mobile?

1. **Independence**: Changes to web don't affect mobile and vice versa
2. **Different Requirements**: Mobile may need wrapped responses, different validation, etc.
3. **Maintainability**: Clear boundaries make debugging and testing easier
4. **Scalability**: Each can evolve independently

## Key Differences

### Web
- Returns data directly
- Simpler response format
- Matches frontend expectations

### Mobile
- Returns wrapped responses with `{ success, data, message, count }`
- More metadata for better client-side handling
- Mobile-friendly error responses

## API Endpoints

Both web and mobile have the same routes:

- `POST /client-logins` - Create a new client login (onboard converted lead)
- `GET /client-logins` - List all client logins
- `GET /client-logins/converted-leads` - Get leads available for onboarding
- `GET /client-logins/:id` - Get a specific client login
- `PUT /client-logins/:id` - Update a client login
- `DELETE /client-logins/:id` - Delete a client login

All routes require authentication (`requireAuth` middleware).

## Data Model

A ClientLogin record contains:
- Lead reference (required)
- Client name (required)
- Loan details (amount, ROI, tenure, etc.)
- Bank and disbursement details
- Insurance information
- EMI dates
- Status (PENDING, APPROVED, REJECTED)
- Remarks

See `prisma/schema.prisma` for the complete model.

## Migration from Old Implementation

### Old Structure (Authentication-based)
```typescript
// ❌ OLD - Treated as authentication
{
  name: string;
  email: string;
  password: string;
  company?: string;
}
```

### New Structure (Onboarding-based)
```typescript
// ✅ NEW - Client onboarding record
{
  leadId: string;
  clientName: string;
  bankLocation?: string;
  loseNo?: string;
  loginDate?: DateTime;
  loginAmount?: number;
  disbAmount?: number;
  // ... many more loan-related fields
}
```

## Important Notes

1. **Run Prisma Generate**: After schema changes, run `npx prisma generate` to update TypeScript types
2. **No Authentication**: This module does not handle client authentication
3. **Converted Leads Only**: Client logins are created from leads with status "CONVERTED"
4. **Audit Trail**: All records track who created them via `createdBy` and `createdById`

## Example Usage

### Create Client Login (Web)
```typescript
POST /api/web/client-logins
{
  "leadId": "uuid",
  "clientName": "John Doe",
  "loginAmount": 500000,
  "roi": 8.5,
  "tenure": 240
}

Response:
{
  "id": "uuid",
  "leadId": "uuid",
  "clientName": "John Doe",
  "loginAmount": 500000,
  "status": "PENDING",
  // ... other fields
}
```

### Create Client Login (Mobile)
```typescript
POST /api/mobile/client-logins
// Same request body

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    "leadId": "uuid",
    "clientName": "John Doe",
    // ... other fields
  },
  "message": "Client login created successfully"
}
```

## Testing

After making changes:
1. Regenerate Prisma client: `npx prisma generate`
2. Build TypeScript: `npm run build`
3. Test web endpoints
4. Test mobile endpoints
5. Verify frontend integration

## Future Improvements

- Add role-based permissions (only Senior/Supervisor can create)
- Add file upload for customer documents
- Add validation for loan calculations
- Add bulk import for client logins
