# Status Update Debugging Guide

## Problem
Dropdown opens but status doesn't update when you select an option.

## Root Cause Analysis

The issue is likely one of these:
1. **API call failing** - Backend not receiving or processing the update
2. **Field mismatch** - Backend updates `status` but frontend shows `bookingStatus`
3. **Data not refreshing** - API succeeds but page doesn't reload with new data
4. **Authentication issue** - Token expired or invalid

## Step-by-Step Debugging

### Step 1: Open Browser Console (F12)
Before doing anything else, open console to see all logs.

### Step 2: Click Dropdown Button
You should see:
```
=== DROPDOWN CLICKED ===
Booking ID: 65f8a9b7c3d4e5f6a7b8c9d0
Current dropdown state: null
Current booking status: confirmed
Current backend status: confirmed
Setting dropdown state to: 65f8a9b7c3d4e5f6a7b8c9d0
```

**If you DON'T see this:**
- Click isn't registering → Check button visibility
- JavaScript error → Check console for red errors
- React not rendering → Try page refresh

### Step 3: Click "Pending Review" Option
You should see:
```
PENDING clicked
=== HANDLE STATUS UPDATE ===
Booking ID: 65f8a9b7c3d4e5f6a7b8c9d0
New Status: pending
Current Processing ID: null
Making API call to update status...
API URL: http://localhost:5000/api/v1/merchant/bookings/65f8a9b7c3d4e5f6a7b8c9d0/status
Request body: {status: "pending"}
API Response: {success: true, message: "...", booking: {...}}
API call successful!
Reloading bookings...
Bookings reloaded
Processing complete
```

### Step 4: Check Each Log Message

#### If you see "PENDING clicked" but nothing else:
**Problem:** handleStatusUpdate not being called
**Fix:** Check onClick handler on button

#### If you see up to "Making API call..." but then error:
**Problem:** API call failed
**Check:**
- Is backend server running? (http://localhost:5000)
- Is token valid? (try logging out and back in)
- Is booking ID correct?

#### If you see "API call successful!" but status doesn't change:
**Problem:** Data not reloading properly
**Check:**
- Does `loadBookings()` function exist?
- Is it being called with await?
- Does it update the bookings state?

#### If you see all logs but button still shows old status:
**Problem:** Displaying wrong field
**Solution:** We already fixed this - now shows `booking.status` first

### Step 5: Check Network Tab

1. Go to **Network** tab in DevTools (F12)
2. Click "Pending Review" option
3. Look for PUT request to: `/api/v1/merchant/bookings/.../status`

**Check Request:**
- **Method:** Should be PUT
- **Status:** Should be 200 OK
- **Headers:** Should have Authorization header
- **Payload:** Should show `{status: "pending"}`

**Click on the request and check:**

#### Request Tab:
```json
{
  "status": "pending"
}
```

#### Response Tab:
```json
{
  "success": true,
  "message": "Booking pending successfully",
  "booking": {
    "_id": "...",
    "status": "pending",
    ...
  }
}
```

**If response shows different status:**
Backend didn't update the field correctly.

**If response is 401 Unauthorized:**
Token expired - logout and login again.

**If response is 404 Not Found:**
Wrong booking ID or route doesn't exist.

**If response is 500 Server Error:**
Backend error - check backend console/logs.

### Step 6: Check Backend Logs

If you have access to backend terminal, look for:
```
=== MERCHANT UPDATE BOOKING STATUS ===
Booking ID: 65f8a9b7c3d4e5f6a7b8c9d0
New Status: pending
Merchant ID: ...
✅ Booking status updated to pending: 65f8a9b7c3d4e5f6a7b8c9d0
✅ Notification created for user ...
```

**If no logs appear:**
Request never reached backend → Check network/firewall

**If logs show error:**
Check backend error messages

## Common Issues & Solutions

### Issue 1: "Cannot read property 'status' of undefined"

**Cause:** Booking object not loaded properly
**Solution:** 
```javascript
// Change display to use safe navigation
<span>{booking?.status || booking?.bookingStatus || 'Pending'}</span>
```

### Issue 2: "Network Error" or CORS issues

**Cause:** Backend not running or CORS misconfigured
**Solution:**
1. Start backend: `npm run dev` in backend folder
2. Check CORS settings in backend app.js

### Issue 3: "Unauthorized" or 401 errors

**Cause:** Token expired or missing
**Solution:**
1. Logout
2. Clear browser cache
3. Login again
4. Try status update

### Issue 4: API returns success but status unchanged

**Cause:** Backend updating different field than frontend displays
**Debug:**
```javascript
// In merchantController.js, add after booking.save():
console.log('Saved booking status:', booking.status);
console.log('Saved booking bookingStatus:', booking.bookingStatus);
```

**Fix:** Ensure both fields are updated:
```javascript
// In backend:
booking.status = status;
booking.bookingStatus = status; // Add this line
await booking.save();
```

### Issue 5: Page doesn't refresh after update

**Cause:** loadBookings() not working or not awaited
**Debug:**
```javascript
// In handleStatusUpdate, verify:
console.log('Before reload:', bookings);
await loadBookings();
console.log('After reload:', bookings);
```

## Quick Test Commands

Paste these in browser console to test different scenarios:

### Test 1: Check if API endpoint works
```javascript
fetch('http://localhost:5000/api/v1/merchant/bookings/TEST_ID/status', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_TOKEN_HERE'
  },
  body: JSON.stringify({ status: 'pending' })
})
.then(r => r.json())
.then(console.log)
```

### Test 2: Force state update
```javascript
// Manually set status on first booking
setBookings(prev => prev.map(b => ({
  ...b,
  status: 'pending',
  bookingStatus: 'pending'
})));
```

### Test 3: Check current token
```javascript
// See if token exists and is valid
const token = localStorage.getItem('token');
console.log('Current token:', token);
console.log('Token exists?', !!token);
```

## Expected Complete Flow

### Console Output (Success):
```
=== DROPDOWN CLICKED ===
Booking ID: 65f8a9b7c3d4e5f6a7b8c9d0
Current dropdown state: null
Setting dropdown state to: 65f8a9b7c3d4e5f6a7b8c9d0

PENDING clicked
=== HANDLE STATUS UPDATE ===
Booking ID: 65f8a9b7c3d4e5f6a7b8c9d0
New Status: pending
Making API call to update status...
API URL: http://localhost:5000/api/v1/merchant/bookings/65f8a9b7c3d4e5f6a7b8c9d0/status
Request body: {status: "pending"}
API Response: {success: true, message: "Booking pending successfully", booking: {...}}
API call successful!
Reloading bookings...
Bookings reloaded
Processing complete

✅ Toast: "Booking status updated to pending"
```

### Network Tab (Success):
- PUT /api/v1/merchant/bookings/65f8a9b7c3d4e5f6a7b8c9d0/status
- Status: 200 OK
- Response: `{success: true, booking: {status: "pending"}}`

### Visual Changes:
1. Button shows "confirmed" initially
2. Click dropdown → menu appears
3. Click "Pending Review" → menu closes
4. Brief loading state (button disabled)
5. Green toast appears bottom-right
6. Button text changes to "pending"
7. Page continues normally

## Files Modified for Better Debugging

**Frontend:** `MerchantBookings.jsx`
- Added extensive console logging
- Shows API URL and request details
- Logs response data
- Better error messages

**What to share if asking for help:**
1. Screenshot of Console tab (all logs)
2. Screenshot of Network tab (request/response)
3. Backend logs (if accessible)
4. Exact error message from toast

---

**Updated:** March 27, 2026
**Purpose:** Trace exact failure point in status update flow
