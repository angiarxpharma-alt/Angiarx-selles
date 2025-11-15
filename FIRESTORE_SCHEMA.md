# Firestore Database Schema

This document describes the Firestore collections and their structure for the AngiaRX Salles system.

## Collections

### 1. `users`

Stores user account information and roles.

**Fields:**
- `email` (string): User's email address
- `name` (string): User's full name
- `role` (string): User role - one of: `admin`, `manager`, `sales_executive`
- `createdAt` (timestamp): Account creation date

**Example:**
```json
{
  "email": "john@example.com",
  "name": "John Doe",
  "role": "sales_executive",
  "createdAt": "2024-01-15T10:00:00Z"
}
```

### 2. `leads`

Stores lead information for potential customers.

**Fields:**
- `companyName` (string): Company name
- `contactName` (string): Contact person's name
- `phone` (string): Contact phone number
- `email` (string): Contact email address
- `productRequirement` (string): Product needed
- `quantity` (string): Required quantity
- `status` (string): Lead status - one of: `new`, `quoted`, `in_negotiation`, `confirmed`, `lost`
- `assignedTo` (string): User ID of assigned sales executive
- `salesExecutiveId` (string): Same as assignedTo (for queries)
- `activities` (array): Array of activity objects
  - `type` (string): Activity type - `call`, `email`, `note`, `quotation`, `status_change`
  - `description` (string): Activity description
  - `timestamp` (timestamp): When activity occurred
- `createdAt` (timestamp): Lead creation date
- `updatedAt` (timestamp): Last update date

**Example:**
```json
{
  "companyName": "ABC Pharmaceuticals",
  "contactName": "Jane Smith",
  "phone": "+1234567890",
  "email": "jane@abcpharma.com",
  "productRequirement": "Paracetamol 500mg",
  "quantity": "10000",
  "status": "quoted",
  "assignedTo": "user123",
  "salesExecutiveId": "user123",
  "activities": [
    {
      "type": "call",
      "description": "Initial contact call",
      "timestamp": "2024-01-15T10:00:00Z"
    }
  ],
  "createdAt": "2024-01-15T10:00:00Z",
  "updatedAt": "2024-01-15T11:00:00Z"
}
```

### 3. `quotations`

Stores price quotations sent to leads.

**Fields:**
- `leadId` (string): Reference to lead document ID
- `productName` (string): Product name
- `quantity` (string): Quantity quoted
- `price` (string): Price quoted
- `remarks` (string): Additional remarks
- `salesExecutiveId` (string): User ID of sales executive who created quotation
- `salesExecutiveName` (string): Name of sales executive
- `date` (string): Date quotation was sent (ISO string)
- `createdAt` (timestamp): Quotation creation date
- `updatedAt` (timestamp): Last update date

**Example:**
```json
{
  "leadId": "lead123",
  "productName": "Paracetamol 500mg",
  "quantity": "10000",
  "price": "50000",
  "remarks": "Bulk discount applied",
  "salesExecutiveId": "user123",
  "salesExecutiveName": "John Doe",
  "date": "2024-01-16T10:00:00Z",
  "createdAt": "2024-01-16T10:00:00Z",
  "updatedAt": "2024-01-16T10:00:00Z"
}
```

### 4. `orders`

Stores order information.

**Fields:**
- `leadId` (string): Reference to lead document ID
- `quotationId` (string, optional): Reference to quotation document ID
- `orderNumber` (string): Unique order number
- `productName` (string): Product name
- `quantity` (string): Order quantity
- `totalAmount` (number): Total order amount
- `status` (string): Order status - one of: `pending`, `in_production`, `ready_for_dispatch`, `dispatched`, `completed`
- `salesExecutiveId` (string): User ID of sales executive
- `salesExecutiveName` (string): Name of sales executive
- `documents` (array): Array of document objects
  - `url` (string): Document download URL
  - `name` (string): Document name
  - `type` (string): Document type - `po`, `invoice`, `other`
  - `uploadedAt` (timestamp): Upload date
- `createdAt` (timestamp): Order creation date
- `updatedAt` (timestamp): Last update date

**Example:**
```json
{
  "leadId": "lead123",
  "quotationId": "quote123",
  "orderNumber": "ORD-1705392000000",
  "productName": "Paracetamol 500mg",
  "quantity": "10000",
  "totalAmount": 50000,
  "status": "in_production",
  "salesExecutiveId": "user123",
  "salesExecutiveName": "John Doe",
  "documents": [
    {
      "url": "https://storage.googleapis.com/...",
      "name": "PO_copy.pdf",
      "type": "po",
      "uploadedAt": "2024-01-17T10:00:00Z"
    }
  ],
  "createdAt": "2024-01-17T10:00:00Z",
  "updatedAt": "2024-01-17T10:00:00Z"
}
```

## Indexes Required

The following composite indexes need to be created in Firestore:

1. **leads collection:**
   - `assignedTo` (Ascending) + `createdAt` (Descending)

2. **quotations collection:**
   - `salesExecutiveId` (Ascending) + `createdAt` (Descending)
   - `leadId` (Ascending) + `createdAt` (Descending)

3. **orders collection:**
   - `salesExecutiveId` (Ascending) + `createdAt` (Descending)
   - `leadId` (Ascending) + `createdAt` (Descending)

## Security Rules

See `firestore.rules` for detailed security rules. In summary:
- Admins and managers have full access to all collections
- Sales executives can only access their own assigned leads, quotations, and orders
- Users can read their own user document

