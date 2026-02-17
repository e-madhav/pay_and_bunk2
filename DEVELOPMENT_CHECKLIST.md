# FarmFrenzy Development Checklist

## Pre-Development Setup

### Environment Configuration
- [ ] Create `.env.local` file in project root
- [ ] Copy Firebase config from Firebase Console
- [ ] Verify all NEXT_PUBLIC_FIREBASE_* variables are set
- [ ] Test Firebase connection
  ```bash
  npm run dev
  # Should not see "auth/invalid-api-key" error
  ```

### Firebase Console Setup
- [ ] Firebase project created
- [ ] Authentication enabled
  - [ ] Email/Password provider enabled
  - [ ] Google provider enabled
- [ ] Firestore Database created (test mode for dev)
- [ ] Google OAuth redirect URIs configured
  - [ ] http://localhost:3000 (dev)
  - [ ] Your production domain

### Local Development
- [ ] Node.js 18+ installed
- [ ] npm dependencies installed: `npm install`
- [ ] Dev server starts: `npm run dev`
- [ ] No TypeScript errors
- [ ] No build errors: `npm run build`

---

## Authentication Testing

### Sign-Up Flow (Email)
- [ ] Navigate to http://localhost:3000
- [ ] Select "Farmer" role
- [ ] Click "Sign Up"
- [ ] Form validation works
  - [ ] Username: min 3 chars
  - [ ] Email: valid format
  - [ ] PIN Code: exactly 6 digits
  - [ ] Password: min 6 chars
  - [ ] Passwords match
- [ ] Submit signup
- [ ] User created in Firebase Auth
- [ ] Profile created in Firestore `users` collection
- [ ] Redirected to `/farmer/dashboard`

### Sign-Up Flow (Google)
- [ ] On signup page, click "Google"
- [ ] Complete Google authentication
- [ ] Auto-redirected to dashboard
- [ ] Profile auto-created in Firestore (if new user)

### Sign-In Flow (Email)
- [ ] Go to http://localhost:3000
- [ ] Select "Dealer" role
- [ ] Click "Sign In"
- [ ] Enter valid credentials
- [ ] Redirected to `/dealer/dashboard`

### Sign-In Flow (Google)
- [ ] Go to http://localhost:3000
- [ ] Select "Consumer" role
- [ ] Click "Google"
- [ ] Sign in with existing Google account
- [ ] Redirected to `/consumer/dashboard`

### Protected Routes
- [ ] Open `/farmer/dashboard` without login
  - [ ] Redirects to `/auth/login?role=farmer`
- [ ] Open `/dealer/dashboard` without login
  - [ ] Redirects to `/auth/login?role=dealer`
- [ ] Open `/consumer/dashboard` without login
  - [ ] Redirects to `/auth/login?role=consumer`

### Sign Out
- [ ] Click "Sign Out" on dashboard
- [ ] Redirected to landing page
- [ ] Session cleared

---

## Code Quality Checks

### TypeScript
- [ ] No TypeScript errors: `npm run build`
- [ ] All types properly imported
- [ ] No `any` types except where absolutely necessary
- [ ] Strict null checks enabled

### Linting
- [ ] No ESLint errors: `npm run lint`
- [ ] Code follows project style
- [ ] No unused variables

### Code Review
- [ ] All server actions use 'use server'
- [ ] Sensitive operations in server actions, not client
- [ ] No hardcoded secrets in code
- [ ] Error handling implemented
- [ ] User feedback provided for all async operations

---

## Database Verification

### Firestore Collections
- [ ] `users` collection exists
- [ ] User documents created on signup
- [ ] All required fields present:
  - [ ] uid
  - [ ] username
  - [ ] email
  - [ ] pinCode
  - [ ] createdAt

### Data Structure
- [ ] uid is unique (Firebase Auth UID)
- [ ] Timestamps use ISO 8601 format
- [ ] No empty required fields
- [ ] PIN code is 6 digits

---

## Security Verification

### Firestore Rules
- [ ] Security rules configured (not in test mode for production)
- [ ] Users can only read/write their own documents
- [ ] Other collections properly restricted

### Authentication
- [ ] No password stored in client code
- [ ] No tokens logged to console
- [ ] Session tokens managed by Firebase
- [ ] Token refresh handled automatically

### Validation
- [ ] Email format validated
- [ ] PIN code format validated (6 digits)
- [ ] Password strength requirements enforced
- [ ] Form inputs sanitized

---

## Performance Optimization

- [ ] No unnecessary re-renders
- [ ] Images optimized (if any)
- [ ] CSS properly scoped with Tailwind
- [ ] No console errors
- [ ] Lighthouse score acceptable (>90 target)

---

## Accessibility

- [ ] All form inputs have labels
- [ ] Error messages associated with inputs
- [ ] Keyboard navigation works
- [ ] Screen reader friendly (semantic HTML)
- [ ] Color contrast sufficient
- [ ] Touch targets adequate (48px minimum)

---

## Documentation

- [ ] AUTHENTICATION.md reviewed
- [ ] SETUP_GUIDE.md complete and tested
- [ ] AUTH_QUICK_REFERENCE.md up to date
- [ ] IMPLEMENTATION_SUMMARY.md reflects current state
- [ ] Code comments added where complexity exists
- [ ] JSDoc comments for public functions

---

## Feature Implementation Checklist

### Phase 1: Auth (Current) ✅
- [x] Email/Password authentication
- [x] Google OAuth integration
- [x] User profile storage
- [x] Role-based landing page
- [x] Protected dashboards

### Phase 2: Farmer Features
- [ ] Bid Your Crop
  - [ ] Create bid form
  - [ ] Edit bid form
  - [ ] List user's bids
  - [ ] Store in `farmerBids` collection
  
- [ ] AI Crop Advisory
  - [ ] Advisory request form
  - [ ] Store request in `cropAdvisoryRequests`
  - [ ] Display advisory results
  - [ ] Accept/Reject decision storage
  - [ ] Create `futureCropAlerts` on accept

### Phase 3: Dealer Features
- [ ] View Farmer Bids
  - [ ] Display all farmer bids
  - [ ] Enter buying price
  - [ ] Purchase functionality
  - [ ] Store in `dealerPurchases`

- [ ] Sell to Consumers
  - [ ] Create product form
  - [ ] Restrict to purchased crops
  - [ ] Stock management
  - [ ] Store in `dealerProducts`

### Phase 4: Consumer Features
- [ ] Browse Products
  - [ ] Display all products
  - [ ] Search by crop name
  - [ ] Add to cart
  - [ ] Checkout (mock)
  - [ ] Store in `consumerOrders`

---

## Deployment Checklist

### Pre-Deployment
- [ ] All features tested in staging
- [ ] All tests passing
- [ ] No console errors
- [ ] Performance optimized
- [ ] Security audit complete
- [ ] Backups configured

### Firebase Production Setup
- [ ] Firestore Security Rules updated (not test mode)
- [ ] Firebase Hosting configured (if needed)
- [ ] Environment variables updated for production
- [ ] API keys restricted (not browser-accessible in production)
- [ ] Monitoring configured

### Deployment
- [ ] Code reviewed by team
- [ ] Merged to main branch
- [ ] CI/CD pipeline passed
- [ ] Deployed to staging
- [ ] Smoke tests passed
- [ ] Deployed to production
- [ ] Monitored for errors

---

## Post-Deployment

- [ ] Monitor error logs
- [ ] Check user sign-ups
- [ ] Verify email notifications (if implemented)
- [ ] Test on multiple browsers
- [ ] Test on mobile devices
- [ ] Verify analytics tracking

---

## Common Issues & Solutions

### Issue: Firebase: "Invalid API Key"
**Solution**: 
- Verify .env.local has correct Firebase keys
- Restart dev server after adding .env.local
- Check API key isn't restricted in Google Cloud

### Issue: Google OAuth not working
**Solution**:
- Verify Google is enabled in Firebase Auth
- Check redirect URIs in Firebase Console
- Verify Client ID in Google Cloud Console

### Issue: User profile not created
**Solution**:
- Check Firestore `users` collection exists
- Verify user doc created with correct UID
- Check browser console for errors

### Issue: Module import errors
**Solution**:
- Delete `.next` folder: `rm -rf .next`
- Reinstall dependencies: `npm install`
- Verify tsconfig.json paths are correct

---

## Documentation References

| Document | Link | Purpose |
|----------|------|---------|
| Full Docs | [AUTHENTICATION.md](AUTHENTICATION.md) | Technical details |
| Setup | [SETUP_GUIDE.md](SETUP_GUIDE.md) | Getting started |
| Quick Ref | [AUTH_QUICK_REFERENCE.md](AUTH_QUICK_REFERENCE.md) | Quick lookup |
| Summary | [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) | Overview |

---

## Team Communication

### Code Review Process
1. Create feature branch
2. Implement feature
3. Write tests
4. Submit pull request
5. Team reviews code
6. Merge to develop
7. Deploy to staging

### Reporting Issues
- Create GitHub issue with:
  - Steps to reproduce
  - Expected behavior
  - Actual behavior
  - Browser/device info
  - Error logs

### Feature Requests
- Create discussion issue
- Link related features
- Discuss implementation approach
- Assign to sprint

---

**Last Updated**: February 5, 2026  
**Maintained By**: FarmFrenzy Team  
**Status**: Active Development
