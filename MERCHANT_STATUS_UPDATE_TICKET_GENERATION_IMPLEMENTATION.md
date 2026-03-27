# Merchant Status Update & Ticket Generation Implementation

## Overview
Implemented a three-button status update system (Pending → Processing → Completed) for merchants to update booking statuses after successful payment. When merchant marks a booking as completed, users can generate and download tickets with QR codes.

## Features Implemented

### 1. Merchant Dashboard - Bookings Page

#### Status Dropdown System
- **Location**: `frontend/src/pages/dashboards/MerchantBookings.jsx`
- **Trigger**: Appears for all paid bookings (`paymentStatus === 'paid'`)
- **Options**:
  - ⏳ Pending Review
  - 🔄 Processing  
  - ✅ Completed

#### Key Changes:
1. **Added Status Dropdown Component**
   - Click to toggle dropdown
   - Auto-closes when clicking outside
   - Shows current status on button
   - Disabled during processing

2. **Status Update Handler**
   ```javascript
   handleStatusUpdate(bookingId, newStatus)
   ```
   - Calls backend API: `PUT /api/v1/merchant/bookings/:bookingId/status`
   - Shows success/error toast notifications
   - Reloads bookings after update

3. **Ticket Generation in View Details Modal**
   - Shows "Generate/Download Ticket" button when:
     - Booking status is "completed"
     - Payment status is "paid"
   - Uses existing ticket generator utility
   - Creates printable ticket with QR code

### 2. Backend Updates

#### Merchant Controller Enhancement
**File**: `backend/controller/merchantController.js`

**Updated `updateBookingStatus` function:**
- Supports both old and new status systems
- Validates status values: `["pending", "processing", "completed", ...]`
- Creates user notifications for status changes
- Logs all status updates for debugging

**Notification Messages:**
```javascript
- "pending": "Your booking is now pending review"
- "processing": "Your booking is being processed..."
- "completed": "Your event has been completed. You can now rate and review."
```

### 3. User Dashboard - My Events Page

#### Status Display Updates
**File**: `frontend/src/pages/dashboards/UserMyEvents.jsx`

**Added "Processing" Status:**
- New status badge with indigo color scheme
- Icon: FiClock
- Label: "Processing"

#### Ticket Download Enhancement
**Updated `getActionButtons` function:**
- Shows "View Ticket" button for:
  - `confirmed` ✓
  - `processing` ✓ (NEW)
  - `completed` ✓
- Requires: `booking.ticket?.ticketNumber` to exist

## User Flow

### Merchant Side:
1. Merchant logs in → Navigates to Bookings page
2. Sees all customer bookings with payment status
3. For **paid bookings**, sees status dropdown button
4. Clicks dropdown → Selects status:
   - **Pending Review**: Initial review state
   - **Processing**: Actively preparing for event
   - **Completed**: Event finished
5. On selecting "Completed", booking marked as complete
6. Can view booking details and generate ticket if needed

### User Side:
1. User logs in → Navigates to "My Events"
2. Sees all bookings with status badges
3. When merchant updates status:
   - Status badge updates immediately
   - Gets notification (email/in-app)
4. When status = "processing" or "completed" AND has ticket:
   - "View Ticket" button appears
5. Clicks "View Ticket" → Opens modal with:
   - Event details
   - QR code
   - Ticket number
   - Download/Print option

## Technical Implementation

### Frontend Components Modified:

1. **MerchantBookings.jsx**
   - Added: `statusDropdownOpen` state
   - Added: `handleStatusUpdate()` handler
   - Added: `toggleStatusDropdown()` helper
   - Added: `handleGenerateTicket()` function
   - Updated: Actions column with conditional dropdown
   - Updated: View Details modal with ticket generation

2. **UserMyEvents.jsx**
   - Updated: `getStatusConfig()` with "processing" case
   - Updated: `getActionButtons()` to show ticket for processing status

### Backend Components Modified:

1. **merchantController.js**
   - Imported: `mongoose`
   - Enhanced: `updateBookingStatus()` function
   - Added: Notification creation logic
   - Added: Comprehensive logging
   - Supported: Both legacy and new status system

### API Endpoints Used:

```
PUT /api/v1/merchant/bookings/:bookingId/status
Body: { status: "pending|processing|completed" }
Headers: Authorization Bearer Token

Response:
{
  "success": true,
  "message": "Booking updated successfully",
  "booking": { ...bookingData }
}
```

## Testing Checklist

### Merchant Side:
- [ ] Login as merchant
- [ ] Navigate to Bookings page
- [ ] Find a paid booking
- [ ] Click status dropdown
- [ ] Select "Pending Review" → Verify status updates
- [ ] Select "Processing" → Verify status updates
- [ ] Select "Completed" → Verify status updates
- [ ] Click "View Details" on completed booking
- [ ] Click "Generate/Download Ticket" → Verify ticket downloads

### User Side:
- [ ] Login as user with paid booking
- [ ] Navigate to "My Events"
- [ ] Check booking status display
- [ ] Wait for merchant to update status
- [ ] Refresh page → Verify status changed
- [ ] Check for "View Ticket" button
- [ ] Click "View Ticket" → Verify modal opens
- [ ] Click "Download/Print" → Verify print dialog

### Notifications:
- [ ] Check user notifications after merchant updates status
- [ ] Verify notification message matches status

## Files Modified

### Frontend:
1. `frontend/src/pages/dashboards/MerchantBookings.jsx`
   - Lines added: ~100
   - Functions added: `handleStatusUpdate`, `toggleStatusDropdown`, `handleGenerateTicket`
   
2. `frontend/src/pages/dashboards/UserMyEvents.jsx`
   - Lines modified: ~10
   - Cases added: "processing" status

### Backend:
1. `backend/controller/merchantController.js`
   - Lines added: ~60
   - Imports: Added `mongoose`
   - Enhanced: `updateBookingStatus` function

## Dependencies Used

### Existing Utilities:
- `ticketGenerator.js` - For generating printable tickets
- `TicketModal.jsx` - For displaying ticket with QR code
- `authHeaders()` - For API authentication
- `toast` - For notifications

### React Icons:
- `FaChevronDown` - Dropdown indicator
- `FaTicketAlt` - Ticket icon
- `FiClock` - Processing status icon

## Business Logic

### Status Flow:
```
FULL SERVICE EVENTS:
pending → [Merchant Accepts] → accepted → [User Pays] → paid → 
[Merchant Updates] → pending_review → processing → completed → [User Rates]

TICKETED EVENTS:
confirmed → [User Pays] → paid → 
[Merchant Updates] → pending_review → processing → completed → [User Rates]
```

### When to Show Status Dropdown:
```javascript
if (booking.paymentStatus === 'paid') {
  // Show status dropdown
}
```

### When to Show Ticket Download:
```javascript
if ((status === 'confirmed' || status === 'processing' || status === 'completed') 
    && booking.ticket?.ticketNumber) {
  // Show View Ticket button
}
```

## Error Handling

### Frontend:
- Try-catch blocks around async operations
- Toast notifications for errors
- Loading states during API calls
- Disabled buttons during processing

### Backend:
- Validation for status values
- Authorization checks (merchant owns event)
- Booking existence check
- Error logging with console
- Graceful notification failures

## Future Enhancements

### Potential Improvements:
1. **Email Notifications**: Send emails when status changes
2. **SMS Alerts**: Text message for status updates
3. **Bulk Status Updates**: Update multiple bookings at once
4. **Status History**: Track all status changes
5. **Automated Completion**: Auto-complete after event date
6. **Custom Status Messages**: Allow merchants to add notes

### Analytics:
- Track average time in each status
- Monitor completion rates
- Status distribution dashboard

## Known Limitations

1. **No Undo**: Once status is set to "completed", cannot revert
2. **No Scheduling**: Cannot schedule future status changes
3. **Manual Process**: Merchant must manually update each booking
4. **No Reminders**: No automatic reminders to update status

## Support & Troubleshooting

### Common Issues:

**Issue**: Status dropdown not appearing
- **Solution**: Check that `paymentStatus === 'paid'`

**Issue**: Ticket generation fails
- **Solution**: Verify booking has `ticket.ticketNumber`

**Issue**: Notifications not showing
- **Solution**: Check Notification model exists in database

**Issue**: API returns 403 Unauthorized
- **Solution**: Verify merchant created the event

## Conclusion

This implementation provides a seamless workflow for merchants to manage booking statuses and enables users to download tickets with QR codes once their booking is completed. The system maintains backward compatibility with existing bookings while introducing a more granular status tracking system.

---

**Implementation Date**: March 27, 2026
**Version**: 1.0
**Status**: ✅ Complete and Ready for Testing
