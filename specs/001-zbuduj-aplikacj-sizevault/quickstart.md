# SizeVault Quickstart Guide

## Overview
This quickstart guide validates the core SizeVault user flows through integration test scenarios. Each scenario maps to acceptance criteria from the feature specification.

## Prerequisites
- Node.js 18+ installed
- Mobile development environment (iOS Simulator/Android Emulator)
- Test credentials for payment processing (Stripe test mode)
- Docker for running local microservices

## Environment Setup

### 1. Start Local Services
```bash
# Start PostgreSQL and MongoDB
docker-compose up -d db-postgres db-mongo redis

# Start microservices
cd api/user-service && npm run dev &
cd api/size-profile-service && npm run dev &
cd api/sharing-service && npm run dev &
cd api/ai-service && python -m uvicorn main:app --reload &

# Start mobile app
cd mobile && npm run ios  # or npm run android
```

### 2. Configure Test Environment
```bash
export NODE_ENV=test
export STRIPE_TEST_KEY=sk_test_...
export JWT_SECRET=test_secret_key
export ENCRYPTION_KEY=test_encryption_key
```

## Core User Flows

### Scenario 1: New User Onboarding
**Acceptance Criteria**: Given a new user opens the app, When they complete the onboarding process, Then they can create their first size profile with at least one clothing category.

#### Test Steps:
1. **Launch App**: Open SizeVault mobile app
2. **Registration**: Tap "Get Started" → Enter email and password → Verify email
3. **Onboarding**:
   - Complete measurement guide tutorial
   - Select preferred units (metric/imperial)
   - Add first size entry for "shirts" category
   - Take photo of clothing label (optional)
4. **Validation**: Verify profile shows 1 size entry and onboarding achievement

#### Expected Results:
- ✅ User profile created with email verification
- ✅ Size profile contains 1 shirt entry
- ✅ Achievement badge "First Entry" unlocked
- ✅ Dashboard shows gamification progress (25% complete)

---

### Scenario 2: Secret Giver Purchase and Request
**Acceptance Criteria**: Given a user has stored their measurements, When they want to buy a gift, Then they can purchase a Secret Giver token and anonymously request specific size information from their friend.

#### Test Steps:
1. **Login**: Login as existing user with size data
2. **Purchase Token**:
   - Navigate to "Gift Helper" tab
   - Tap "Secret Giver"
   - Enter friend's email: `friend@example.com`
   - Select categories: ["shoes"]
   - Enter purpose: "Birthday gift"
   - Complete payment with test card
3. **Token Generation**: System generates 6-digit code
4. **Friend Notification**: Friend receives email with token request

#### Expected Results:
- ✅ Payment processed successfully ($7.99)
- ✅ Token created with status "pending"
- ✅ Friend receives notification email
- ✅ Token expires in 48 hours

---

### Scenario 3: Secret Giver Request Approval
**Acceptance Criteria**: Given a user receives a Secret Giver request, When they review the request details, Then they can see exactly what information will be shared and for how long before deciding to approve or deny.

#### Test Steps:
1. **Login as Friend**: Login with `friend@example.com`
2. **View Request**:
   - Navigate to "Requests" tab
   - See pending request from original user
   - Review request details:
     - Requester: Anonymous (first name only)
     - Categories requested: ["shoes"]
     - Purpose: "Birthday gift"
     - Access duration: 48 hours
3. **Grant Permission**:
   - Tap "Approve"
   - Confirm data sharing consent
   - Optional: Customize permissions

#### Expected Results:
- ✅ Request details clearly displayed
- ✅ Privacy impact explained
- ✅ Token status changes to "approved"
- ✅ Requester can now access shoe sizes

---

### Scenario 4: Trusted Circle Creation (Premium)
**Acceptance Criteria**: Given a premium user wants to create a trusted circle, When they invite family members, Then they can granularly control which size categories each member can access.

#### Test Steps:
1. **Upgrade to Premium**:
   - Navigate to "Settings" → "Subscription"
   - Upgrade to Premium ($19.99/month)
   - Verify premium features unlocked
2. **Create Circle**:
   - Navigate to "Family & Friends" tab
   - Tap "Create Trusted Circle"
   - Name: "Family"
   - Invite member: `spouse@example.com`
   - Set permissions: ["shirts", "pants"] (not underwear)
3. **Member Acceptance**:
   - Spouse receives invitation
   - Accepts and joins circle

#### Expected Results:
- ✅ Premium subscription active
- ✅ Trusted circle created with 1 member
- ✅ Granular permissions working (spouse sees only shirts/pants)
- ✅ Circle owner can modify permissions anytime

---

### Scenario 5: B2B Employee Management
**Acceptance Criteria**: Given a business user manages employee uniforms, When they access their Pro dashboard, Then they can view aggregated size data for all employees and generate ordering reports.

#### Test Steps:
1. **B2B Account Setup**:
   - Register business account with Pro B2B plan
   - Add company details: "Acme Corp"
   - Invite employees: `employee1@acme.com`, `employee2@acme.com`
2. **Employee Onboarding**:
   - Employees join company and add uniform sizes
   - Categories: ["shirts", "pants", "safety_shoes"]
3. **Generate Report**:
   - Admin navigates to "Employee Management"
   - View size distribution dashboard
   - Generate procurement report for Q4 uniforms
   - Export to CSV/PDF

#### Expected Results:
- ✅ Business account created with 2 employees
- ✅ Size aggregation shows distribution (e.g., 40% Medium shirts)
- ✅ Procurement report generated with recommendations
- ✅ Data privacy maintained (no individual identification)

---

### Scenario 6: AI Gift Recommendations (Premium Plus)
**Acceptance Criteria**: Premium Plus users receive AI-powered gift recommendations based on stored sizes and preferences.

#### Test Steps:
1. **Upgrade to Premium Plus**: Subscribe to highest tier
2. **Setup Event Calendar**:
   - Add event: "Mom's Birthday" (next month)
   - Link to trusted circle member
3. **AI Analysis**:
   - System analyzes mom's size data
   - Considers seasonal trends and preferences
   - Generates gift suggestions
4. **Review Recommendations**:
   - View suggested gifts with confidence scores
   - See size recommendations and reasoning
   - Access wishlist integration

#### Expected Results:
- ✅ Premium Plus features activated
- ✅ Event calendar created with AI insights
- ✅ Gift recommendations with >80% confidence
- ✅ Appropriate size suggestions provided

## Performance Validation

### Load Time Testing
- **3G Network Simulation**: App loads within 3 seconds
- **API Response Time**: 95th percentile under 200ms
- **Image Upload**: Clothing photos process within 5 seconds

### Offline Capability Testing
- **Profile Viewing**: Size data accessible without internet
- **Data Entry**: New measurements saved locally, sync when online
- **Core Navigation**: Basic app functions work offline

## Security Validation

### Data Encryption
- **At Rest**: Size measurements encrypted in MongoDB
- **In Transit**: All API calls use HTTPS with certificate pinning
- **Key Management**: Encryption keys rotated quarterly

### Privacy Compliance
- **Consent Tracking**: All sharing permissions logged with timestamps
- **Data Deletion**: Account deletion removes all personal data within 30 days
- **Anonymous Analytics**: No personally identifiable information in metrics

## Error Scenarios

### Token Expiry
- **Setup**: Create Secret Giver token, wait 48+ hours
- **Test**: Attempt to access with expired token
- **Expected**: Clear error message, suggestion to request new token

### Payment Failures
- **Setup**: Use declined test card for token purchase
- **Test**: Complete purchase flow
- **Expected**: Graceful error handling, retry options

### Sharing Revocation
- **Setup**: Approve Secret Giver request, then revoke permission
- **Test**: Original requester tries to access data
- **Expected**: Access denied, clear notification

## Test Data Cleanup

### Post-Test Cleanup
```bash
# Clear test data
npm run test:cleanup

# Reset database to initial state
npm run db:reset

# Clear uploaded images
npm run storage:clean
```

## Success Criteria

All scenarios must pass with:
- ✅ Functional requirements met
- ✅ Performance targets achieved
- ✅ Security validations passed
- ✅ No critical bugs in error scenarios
- ✅ User experience flows intuitive and complete

## Troubleshooting

### Common Issues
- **JWT Token Errors**: Check token expiration and refresh flow
- **Image Upload Failures**: Verify S3 credentials and bucket permissions
- **Payment Integration**: Confirm Stripe webhook endpoints configured
- **Push Notifications**: Validate FCM/APNS certificates

### Debug Commands
```bash
# View service logs
docker-compose logs -f user-service

# Check database connections
npm run db:health

# Validate API contracts
npm run test:contracts
```