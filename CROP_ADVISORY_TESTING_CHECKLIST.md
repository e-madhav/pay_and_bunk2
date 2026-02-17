# Crop Advisory - Testing & Deployment Checklist

## Pre-Deployment ✓

- [x] Firestore initialization added to `firebase.ts`
- [x] New Firestore-based functions added to `farmer-actions.ts`
- [x] Advisory page redesigned with new workflow
- [x] TypeScript compilation errors fixed
- [x] All imports properly exported

---

## Testing Checklist

### Phase 1: Local Testing

#### 1.1 Test Advisory Booking
- [ ] Start the development server: `npm run dev`
- [ ] Login as a farmer account
- [ ] Navigate to "AI Crop Advisory"
- [ ] Click "+ Book Advisory"
- [ ] Fill in all required fields:
  - Land Size: 2.5 acres
  - Pin Code: 560034
  - Water Availability: Medium
  - Previous Crop: Rice
- [ ] Click Submit
- [ ] Verify the advisory appears in the list with "Testing In Progress" status

#### 1.2 Verify Firestore Document
- [ ] Open Firebase Console
- [ ] Navigate to Firestore → cropAdvisories collection
- [ ] Confirm a new document was created with:
  - [x] `farmerId`: UID of logged-in farmer
  - [x] `farmerName`: Farmer's name
  - [x] `pinCode`: 560034
  - [x] `landSize`: 2.5
  - [x] `waterAvailability`: "medium"
  - [x] `previousCrop`: "Rice"
  - [x] `status`: "testing"
  - [x] `suggestions`: [] (empty array)
  - [x] `farmerDecision`: "pending"

#### 1.3 Test Manual Update Flow
- [ ] In Firebase Console, open the advisory document
- [ ] Change `status` from "testing" to "completed"
- [ ] Update `suggestions` array with 2 crops (see FIREBASE_CONSOLE_GUIDE.md)
- [ ] Click Save

#### 1.4 Test Frontend Display Update
- [ ] Refresh the advisory page in browser (or wait max 5 seconds)
- [ ] Verify the advisory now shows "Testing Complete" status
- [ ] Verify BOTH recommendations appear with all fields:
  - [x] Crop name
  - [x] Estimated yield (number format)
  - [x] Estimated profit (₹ currency format)
  - [x] Soil fertility improvement (text description)
  - [x] Harvest time (month/year)

#### 1.5 Test Farmer Decisions
- [ ] Click **Accept** button
- [ ] Verify the button disappears and shows: "You have accepted this recommendation."
- [ ] Create another advisory and test **Reject**
- [ ] Verify it shows: "You have rejected this recommendation."
- [ ] Create another advisory and test **Decide Later**
- [ ] Verify buttons remain visible (decision stays "pending")

#### 1.6 Verify Firebase Updates
- [ ] Go back to Firebase Console
- [ ] Check each advisory's `farmerDecision` field:
  - [x] First advisory: "accepted"
  - [x] Second advisory: "rejected"
  - [x] Third advisory: "pending"

### Phase 2: Edge Cases

#### 2.1 Form Validation
- [ ] Try submitting with empty Land Size
  - Verify error: "Land size must be greater than 0"
- [ ] Try submitting with Land Size = -5
  - Verify error appears
- [ ] Try submitting with empty Pin Code
  - Verify error: "Pin code is required"
- [ ] Try submitting with empty Previous Crop
  - Verify error: "Previous crop is required"

#### 2.2 Multiple Advisories
- [ ] Book 3 different advisories with different data
- [ ] Verify all 3 appear in the list
- [ ] Update only one to "completed" status
- [ ] Verify only that one shows recommendations
- [ ] Verify other two still show "Testing In Progress"

#### 2.3 UI Responsiveness
- [ ] Test on mobile (iPhone 12 size)
  - Verify form is readable
  - Verify buttons stack properly
  - Verify cards display correctly
- [ ] Test on tablet (iPad size)
  - Verify two-column layout works
- [ ] Test on desktop (1920x1080)
  - Verify max-width constraint (max-w-6xl) is applied

#### 2.4 Browser Compatibility
- [ ] Test on Chrome (latest)
- [ ] Test on Firefox (latest)
- [ ] Test on Edge (latest)
- [ ] Test on Safari (latest, if available)

#### 2.5 Authentication
- [ ] Logout and try accessing advisory page
  - Verify redirect to login page with `?role=farmer`
- [ ] Login as a different farmer
  - Verify you only see your own advisories
  - Verify other farmer's data doesn't appear

### Phase 3: Data Validation

#### 3.1 Field Type Validation
- [ ] In Firebase, try changing `estimatedYield` to a string: `"5500"`
  - Frontend should handle gracefully or show error
- [ ] Try changing `farmerDecision` to invalid value: `"maybe"`
  - Verify it doesn't accept invalid values
- [ ] Try changing `status` to `"in_progress"`
  - Verify it doesn't show recommendations (only "testing" or "completed")

#### 3.2 Empty States
- [ ] For a new farmer with no advisories
  - Verify message: "No advisory requests yet."
- [ ] For advisories with empty suggestions array
  - Verify "Recommended Crops" section doesn't appear
- [ ] For advisories with completed status but empty suggestions
  - Verify message appears or graceful handling

### Phase 4: Performance

#### 4.1 Loading Speed
- [ ] Measure time for advisory page to load (target: < 2 seconds)
- [ ] Measure time for recommendations to display after Firebase update
- [ ] Check Network tab in DevTools:
  - [ ] No 4xx/5xx errors
  - [ ] All requests are successful

#### 4.2 Real-time Sync
- [ ] Open advisory page in 2 browser tabs
- [ ] Update a farm in Firebase Console
- [ ] Verify change appears within 5-10 seconds on both tabs

---

## Deployment Checklist

### Before Going Live
- [ ] All tests in "Testing Checklist" are passing
- [ ] No console errors (F12 → Console tab)
- [ ] No compiler warnings
- [ ] Code reviewed by team member
- [ ] Firebase security rules updated (if needed)

### Deployment Commands
```bash
# Build the project
npm run build

# Test the production build locally
npm run start

# Deploy to production (if using Vercel)
git push origin main
# Or manually deploy if using other platform
```

### Post-Deployment
- [ ] Verify pages load on production URL
- [ ] Test booking an advisory on production
- [ ] Verify Firestore is being written to
- [ ] Test updating advisory in Firebase Console
- [ ] Verify frontend reflects changes
- [ ] Monitor error logs for 24 hours
- [ ] Announce feature to farmers

---

## Common Issues & Solutions

### Issue: "Soil testing in process" stays forever
**Solution:**
- Verify you changed `status` to "completed" in Firebase
- Check if suggestions array is not empty
- Refresh page with Ctrl+F5 (hard refresh)

### Issue: Form won't submit
**Solution:**
- Check all required fields are filled
- Check form validation in browser console
- Verify farmer is logged in
- Check Firestore security rules allow writes

### Issue: Can't see other farmers' advisories
**Solution:**
- This is correct behavior! Each farmer only sees their own.
- Test with multiple accounts if need to verify
- Check `farmerId` field matches current user UID

### Issue: Estimated profit shows as "NaN"
**Solution:**
- Verify in Firebase that `estimatedProfit` is a number, not a string
- Change from: `"estimatedProfit": "45000"` 
- To: `"estimatedProfit": 45000`

### Issue: Buttons are unclickable
**Solution:**
- Check browser DevTools for JavaScript errors
- Verify you're not in a loading state
- Try refreshing the page
- Check if `farmerDecision` is already set

---

## Success Criteria

✅ All checklists items completed  
✅ No JavaScript console errors  
✅ Farmer can book advisories  
✅ You can add recommendations in Firebase  
✅ Farmer sees recommendations on frontend  
✅ Farmer can accept/reject/decide later  
✅ Decisions are saved to Firestore  
✅ Works on mobile, tablet, desktop  
✅ Works in all modern browsers  
✅ Each farmer sees only their own advisories  

---

## Rollback Plan (if issues found)

1. **For frontend issues:**
   ```bash
   git revert <commit_hash>
   npm run build && npm run start
   ```

2. **For Firestore data issues:**
   - Switch `cropAdvisories` collection to backup
   - Or delete recent documents and start over
   - Advisories are non-critical data, safe to delete

3. **Contact support if:**
   - Authentication issues
   - Firestore quota exceeded
   - Firebase service outage

---

## Next Steps After Launch

1. **Monitor usage:**
   - How many farmers book advisories?
   - What's the average decision rate?

2. **Gather feedback:**
   - Any UX issues?
   - Any confusing fields?

3. **Future enhancements:**
   - Bulk-add recommendations via admin dashboard
   - Export advisory data to CSV
   - Email notifications when recommendations are ready
   - Images/documents upload for soil analysis

---

## Support & Documentation

- **Implementation Guide:** `CROP_ADVISORY_IMPLEMENTATION.md`
- **Firebase Console Guide:** `FIREBASE_CONSOLE_GUIDE.md`
- **This Checklist:** `CROP_ADVISORY_TESTING_CHECKLIST.md`

---

**Last Updated:** February 11, 2026  
**Status:** ✅ Ready for Testing

