# Tasks: SizeVault - Personal Size & Dimension Manager

**Input**: Design documents from `/specs/001-zbuduj-aplikacj-sizevault/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → Tech stack: React Native, Node.js microservices, PostgreSQL, MongoDB, Redis, TensorFlow
   → Structure: Mobile + API (Option 3 architecture)
2. Load design documents:
   → data-model.md: 9 core entities (UserProfile, SizeEntry, SecretGiverToken, etc.)
   → contracts/: 3 service APIs (user-service, size-profile-service, sharing-service)
   → research.md: AI recommendations implementation details
   → quickstart.md: 6 integration test scenarios
3. Generate tasks by category:
   → Setup: Project structure, dependencies, microservices setup
   → Tests: Contract tests (3), Integration tests (6), AI tests
   → Core: Models (9), Services (6), Mobile app components
   → Integration: Databases, middleware, payments, encryption
   → Polish: Performance, security, documentation
4. Apply task rules:
   → [P] for parallel execution (different services/files)
   → Sequential for same service implementation
   → Tests before implementation (TDD)
5. Total: 58 tasks numbered T001-T058
6. Dependencies mapped for correct execution order
7. Parallel execution examples provided
8. SUCCESS - tasks ready for SizeVault implementation
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files/services, no dependencies)
- Paths use Mobile + API structure: `api/[service]/`, `mobile/`, `shared/`

## Phase 3.1: Project Setup
- [x] T001 Create project structure: api/ (microservices), mobile/ (React Native), shared/ (types), docker-compose.yml
- [x] T002 Initialize React Native project with Expo in mobile/ directory
- [x] T003 [P] Setup user-service Node.js/Express project in api/user-service/
- [x] T004 [P] Setup size-profile-service Node.js/Express project in api/size-profile-service/
- [x] T005 [P] Setup sharing-service Node.js/Express project in api/sharing-service/
- [x] T006 [P] Setup ai-service Python/FastAPI project in api/ai-service/
- [x] T007 [P] Setup payment-service Node.js/Express project in api/payment-service/
- [x] T008 [P] Setup b2b-service Node.js/Express project in api/b2b-service/
- [x] T009 Configure Docker environment with PostgreSQL, MongoDB, Redis containers in docker-compose.yml
- [x] T010 [P] Configure linting (ESLint/Prettier) for all Node.js services
- [x] T011 [P] Configure linting (Flake8/Black) for Python ai-service
- [x] T012 [P] Configure React Native linting and Metro bundler

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**

### Contract Tests (API Specifications)
- [x] T013 [P] Contract test user-service.yaml endpoints in api/user-service/tests/contract/
- [x] T014 [P] Contract test size-profile-service.yaml endpoints in api/size-profile-service/tests/contract/
- [x] T015 [P] Contract test sharing-service.yaml endpoints in api/sharing-service/tests/contract/

### Integration Tests (User Scenarios from quickstart.md)
- [x] T016 [P] Integration test "New User Onboarding" scenario in tests/integration/test_onboarding.js
- [x] T017 [P] Integration test "Secret Giver Purchase and Request" scenario in tests/integration/test_secret_giver.js
- [x] T018 [P] Integration test "Secret Giver Request Approval" scenario in tests/integration/test_request_approval.js
- [x] T019 [P] Integration test "Trusted Circle Creation" scenario in tests/integration/test_trusted_circles.js
- [x] T020 [P] Integration test "B2B Employee Management" scenario in tests/integration/test_b2b_management.js
- [x] T021 [P] Integration test "AI Gift Recommendations" scenario in tests/integration/test_ai_recommendations.js

### Mobile App Integration Tests
- [x] T022 [P] Mobile integration test authentication flow using Detox in mobile/e2e/auth.test.js
- [x] T023 [P] Mobile integration test size profile creation using Detox in mobile/e2e/profile.test.js

## Phase 3.3: Core Implementation - Data Models (ONLY after tests are failing)

### Database Models (Different services, can run in parallel)
- [x] T024 [P] UserProfile model with validation in api/user-service/src/models/UserProfile.js
- [x] T025 [P] SizeEntry model with encryption support in api/size-profile-service/src/models/SizeEntry.js
- [x] T026 [P] SecretGiverToken model with expiration logic in api/sharing-service/src/models/SecretGiverToken.js
- [x] T027 [P] TrustedCircle model with member management in api/sharing-service/src/models/TrustedCircle.js
- [x] T028 [P] BusinessAccount model with employee relations in api/b2b-service/src/models/BusinessAccount.js
- [x] T029 [P] EventCalendar model for Premium Plus features in api/ai-service/src/models/EventCalendar.py
- [x] T030 [P] ConversionTable model for size mapping in api/size-profile-service/src/models/ConversionTable.js
- [x] T031 [P] PaymentTransaction model for billing in api/payment-service/src/models/Payment.js

### TypeScript Types (Shared across services)
- [x] T032 [P] Core TypeScript interfaces in shared/types/index.ts (UserProfile, SizeEntry, etc.)

## Phase 3.4: Core Implementation - Services

### Service Layer (Sequential within services)
- [ ] T033 UserService CRUD operations in api/user-service/src/services/UserService.js
- [ ] T034 AuthenticationService with JWT handling in api/user-service/src/services/AuthService.js
- [ ] T035 SizeProfileService with encryption in api/size-profile-service/src/services/SizeProfileService.js
- [ ] T036 SecretGiverService with token management in api/sharing-service/src/services/SecretGiverService.js
- [ ] T037 TrustedCircleService with permission management in api/sharing-service/src/services/TrustedCircleService.js
- [ ] T038 AIRecommendationService with TensorFlow integration in api/ai-service/src/services/RecommendationService.py
- [ ] T039 PaymentService with Stripe integration in api/payment-service/src/services/PaymentService.js
- [ ] T040 B2BService for employee management in api/b2b-service/src/services/B2BService.js

## Phase 3.5: Core Implementation - API Endpoints

### API Routes (Sequential within services)
- [ ] T041 User authentication endpoints (register, login, refresh) in api/user-service/src/routes/auth.js
- [ ] T042 User profile endpoints in api/user-service/src/routes/profile.js
- [ ] T043 Size profile CRUD endpoints in api/size-profile-service/src/routes/profiles.js
- [ ] T044 Size conversion endpoints in api/size-profile-service/src/routes/conversions.js
- [ ] T045 Secret Giver token endpoints in api/sharing-service/src/routes/secret-giver.js
- [ ] T046 Trusted Circle management endpoints in api/sharing-service/src/routes/trusted-circles.js
- [ ] T047 AI recommendation endpoints in api/ai-service/src/routes/recommendations.py
- [ ] T048 Payment processing endpoints in api/payment-service/src/routes/payments.js

## Phase 3.6: Mobile App Implementation

### React Native Components (Can be parallel if different files)
- [ ] T049 [P] Authentication screens (Login, Register) in mobile/src/screens/auth/
- [ ] T050 [P] Size Profile screens (Create, Edit, View) in mobile/src/screens/profile/
- [ ] T051 [P] Secret Giver screens (Request, Approve) in mobile/src/screens/secret-giver/
- [ ] T052 [P] Trusted Circles screens (Create, Manage) in mobile/src/screens/trusted-circles/
- [ ] T053 [P] B2B Dashboard screens in mobile/src/screens/b2b/
- [ ] T054 Navigation setup with React Navigation in mobile/src/navigation/AppNavigator.js

## Phase 3.7: Integration & Infrastructure

### Database & Middleware
- [ ] T055 PostgreSQL database setup with migrations in api/shared/database/postgres/
- [ ] T056 MongoDB connection and indexes in api/shared/database/mongo/
- [ ] T057 Redis caching layer setup in api/shared/cache/
- [ ] T058 API Gateway with authentication middleware in api/gateway/
- [ ] T059 Encryption service for sensitive data in api/shared/encryption/
- [ ] T060 Logging and monitoring setup across all services

### External Integrations
- [ ] T061 Stripe payment integration testing in api/payment-service/
- [ ] T062 AWS S3 setup for image storage in api/shared/storage/
- [ ] T063 Push notification service setup in api/shared/notifications/

## Phase 3.8: Polish & Performance

### Unit Tests (Parallel for different services)
- [ ] T064 [P] Unit tests for UserService in api/user-service/tests/unit/
- [ ] T065 [P] Unit tests for SizeProfileService in api/size-profile-service/tests/unit/
- [ ] T066 [P] Unit tests for SharingService in api/sharing-service/tests/unit/
- [ ] T067 [P] Unit tests for AI services in api/ai-service/tests/unit/
- [ ] T068 [P] Unit tests for React Native components in mobile/tests/unit/

### Performance & Security
- [ ] T069 Performance optimization - API response time <200ms testing
- [ ] T070 Security audit - GDPR compliance verification
- [ ] T071 Load testing for 1M+ concurrent users scenario
- [ ] T072 [P] End-to-end encryption verification tests

### Documentation
- [ ] T073 [P] API documentation generation from OpenAPI specs
- [ ] T074 [P] Mobile app user guide documentation
- [ ] T075 [P] Deployment guide for production environment

## Dependencies

### Critical Path
- Setup (T001-T012) → Tests (T013-T023) → Models (T024-T032) → Services (T033-T040) → APIs (T041-T048)
- Tests MUST fail before any implementation begins
- T032 (shared types) blocks service implementations
- T033-T034 (User services) block T041-T042 (User endpoints)
- T035 (Size service) blocks T043-T044 (Size endpoints)
- T036-T037 (Sharing services) block T045-T046 (Sharing endpoints)

### Service Dependencies
- User Service (T033-T034) → Authentication for all other services
- Payment Service (T039, T048) → Secret Giver and subscription features
- AI Service (T038, T047) → Premium Plus features

### Mobile Dependencies
- API endpoints (T041-T048) → Mobile screens (T049-T054)
- Authentication (T041) → All protected mobile screens

## Parallel Execution Examples

### Phase 1: Service Setup (T003-T008)
```bash
# Launch all service setups in parallel:
Task: "Setup user-service Node.js/Express project in api/user-service/"
Task: "Setup size-profile-service Node.js/Express project in api/size-profile-service/"
Task: "Setup sharing-service Node.js/Express project in api/sharing-service/"
Task: "Setup ai-service Python/FastAPI project in api/ai-service/"
Task: "Setup payment-service Node.js/Express project in api/payment-service/"
Task: "Setup b2b-service Node.js/Express project in api/b2b-service/"
```

### Phase 2: Contract Tests (T013-T015)
```bash
# Launch all contract tests in parallel:
Task: "Contract test user-service.yaml endpoints in api/user-service/tests/contract/"
Task: "Contract test size-profile-service.yaml endpoints in api/size-profile-service/tests/contract/"
Task: "Contract test sharing-service.yaml endpoints in api/sharing-service/tests/contract/"
```

### Phase 3: Data Models (T024-T031)
```bash
# Launch all model creation in parallel:
Task: "UserProfile model with validation in api/user-service/src/models/UserProfile.js"
Task: "SizeEntry model with encryption support in api/size-profile-service/src/models/SizeEntry.js"
Task: "SecretGiverToken model with expiration logic in api/sharing-service/src/models/SecretGiverToken.js"
Task: "TrustedCircle model with member management in api/sharing-service/src/models/TrustedCircle.js"
Task: "BusinessAccount model with employee relations in api/b2b-service/src/models/BusinessAccount.js"
Task: "EventCalendar model for Premium Plus features in api/ai-service/src/models/EventCalendar.py"
Task: "ConversionTable model for size mapping in api/size-profile-service/src/models/ConversionTable.js"
Task: "PaymentTransaction model for billing in api/payment-service/src/models/Payment.js"
```

## Estimated Completion Time
- **Setup Phase**: 8 hours (T001-T012)
- **Testing Phase**: 12 hours (T013-T023)
- **Models Phase**: 10 hours (T024-T032)
- **Services Phase**: 16 hours (T033-T040)
- **APIs Phase**: 16 hours (T041-T048)
- **Mobile Phase**: 12 hours (T049-T054)
- **Integration Phase**: 12 hours (T055-T063)
- **Polish Phase**: 14 hours (T064-T075)

**Total Estimated Time**: 100 hours (12.5 working days)

## Notes
- [P] tasks can run in parallel (different files/services)
- Tests MUST fail before implementing (TDD principle)
- Commit after each completed task
- Focus on microservices architecture with clear service boundaries
- Maintain 80%+ test coverage requirement from constitution
- Ensure GDPR compliance throughout implementation

## Validation Checklist
*GATE: Checked by main() before returning*

- [x] All contracts have corresponding tests (T013-T015)
- [x] All entities have model tasks (T024-T031)
- [x] All tests come before implementation (T013-T023 before T024+)
- [x] Parallel tasks truly independent (different services/files)
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task
- [x] Mobile + API architecture followed
- [x] All 6 microservices covered
- [x] All quickstart scenarios have integration tests
- [x] Performance and security requirements addressed