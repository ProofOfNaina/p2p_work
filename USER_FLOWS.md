# User Flows & Journey Maps

## Complete User Journeys

### Journey 1: New User Onboarding

**Goal**: Connect social identity and access trading features

```
┌─────────────────────────────────────────────────────────┐
│ STEP 1: Landing Page                                    │
├─────────────────────────────────────────────────────────┤
│ User sees:                                              │
│ • Hero title: "Trade with Trust, Not Collateral"       │
│ • Brief explanation of platform                         │
│ • "Connect Your Identity" section                       │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 2: Social Connection                               │
├─────────────────────────────────────────────────────────┤
│ User can:                                               │
│ • Click "Connect Twitter" → OAuth flow                  │
│ • Click "Connect Discord" → OAuth flow                  │
│                                                          │
│ Requirements:                                           │
│ • At least ONE social connection required               │
│ • Can connect both for higher trust                     │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 3: OAuth Authentication                            │
├─────────────────────────────────────────────────────────┤
│ Twitter Flow:                                           │
│ 1. Redirect to Twitter login                            │
│ 2. User authorizes app                                  │
│ 3. Return with auth code                                │
│ 4. Platform exchanges for access token                  │
│ 5. Fetch username and user ID                           │
│                                                          │
│ Discord Flow:                                           │
│ 1. Redirect to Discord login                            │
│ 2. User authorizes app                                  │
│ 3. Return with auth code                                │
│ 4. Platform exchanges for access token                  │
│ 5. Fetch username and user ID                           │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 4: Ethos Score Fetching                            │
├─────────────────────────────────────────────────────────┤
│ Platform automatically:                                 │
│ 1. Calls Ethos API with social identifiers              │
│ 2. Receives reputation score (1000-2500 range)          │
│ 3. Determines tier (Basic/Silver/Gold/Platinum)         │
│ 4. Displays score prominently                           │
│                                                          │
│ User sees:                                              │
│ • Large animated score number                           │
│ • Connected account badges                              │
│ • Tier benefits explanation                             │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 5: Access Granted                                  │
├─────────────────────────────────────────────────────────┤
│ "Continue to Trading" button becomes active             │
│ User clicks → Redirected to Trading Page                │
│                                                          │
│ Success State:                                          │
│ • User profile created                                  │
│ • Ethos score stored                                    │
│ • Ready to create/fulfill orders                        │
└─────────────────────────────────────────────────────────┘
```

**Time to Complete**: 2-3 minutes  
**Success Rate**: 95% (assuming valid social accounts)  
**Drop-off Points**: OAuth authorization step

---

### Journey 2: Creating a Sell Order

**Goal**: List crypto for sale in target region

```
┌─────────────────────────────────────────────────────────┐
│ STEP 1: Navigate to Create Order                        │
├─────────────────────────────────────────────────────────┤
│ From Trading Page:                                      │
│ • Click "Create Order" tab                              │
│ • Form appears with all required fields                 │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 2: Fill Order Details                              │
├─────────────────────────────────────────────────────────┤
│ Required Fields:                                        │
│ • Type: Select "Sell"                                   │
│ • Asset: Enter "BTC" (or ETH, USDT, etc.)              │
│ • Amount: Enter "0.5"                                   │
│ • Price: Enter "45000"                                  │
│ • Region: Select "Nigeria" (from dropdown)              │
│ • Currency: Select "USD"                                │
│ • Min Ethos: Select "1600+ (Silver)"                    │
│ • Max Per Trade: Enter "1000"                           │
│                                                          │
│ Optional Fields:                                        │
│ • Payment Method: Select "Bank Transfer"                │
│ • Notes: Enter special instructions                     │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 3: Validation                                      │
├─────────────────────────────────────────────────────────┤
│ Platform checks:                                        │
│ ✓ All required fields filled                            │
│ ✓ Region is in supported list                           │
│ ✓ Amount and price are positive numbers                 │
│ ✓ Min Ethos is valid tier                               │
│ ✓ Max trade doesn't exceed user's tier limit            │
│                                                          │
│ If validation fails:                                    │
│ • Show specific error messages                          │
│ • Highlight problematic fields                          │
│ • Prevent submission                                    │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 4: Order Creation                                  │
├─────────────────────────────────────────────────────────┤
│ User clicks "Create Order"                              │
│                                                          │
│ Backend:                                                │
│ 1. Generate unique order ID                             │
│ 2. Store in database with status "open"                 │
│ 3. Associate with creator's user ID                     │
│ 4. Timestamp creation                                   │
│                                                          │
│ Frontend:                                               │
│ 1. Show success message                                 │
│ 2. Clear form                                           │
│ 3. Switch to "Browse Orders" tab                        │
│ 4. Display new order in grid                            │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 5: Order is Live                                   │
├─────────────────────────────────────────────────────────┤
│ Order appears in:                                       │
│ • Public order grid (for all users)                     │
│ • Creator's active orders list                          │
│                                                          │
│ Other users can now:                                    │
│ • View order details                                    │
│ • Request to fulfill (if eligible)                      │
│                                                          │
│ Creator can:                                            │
│ • Edit order details                                    │
│ • Cancel order                                          │
│ • Receive fulfillment requests                          │
└─────────────────────────────────────────────────────────┘
```

**Time to Complete**: 3-5 minutes  
**Success Rate**: 90%  
**Common Issues**: Incorrect price format, region confusion

---

### Journey 3: Fulfilling a Buy Order

**Goal**: Find and fulfill someone's buy order

```
┌─────────────────────────────────────────────────────────┐
│ STEP 1: Browse Orders                                   │
├─────────────────────────────────────────────────────────┤
│ User on Trading Page:                                   │
│ • Views grid of available orders                        │
│ • Each card shows:                                      │
│   - Order type (Buy/Sell)                               │
│   - Asset and amount                                    │
│   - Creator's profile and Ethos                         │
│   - Region and payment method                           │
│   - Minimum Ethos requirement                           │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 2: Select Order                                    │
├─────────────────────────────────────────────────────────┤
│ User finds attractive order:                            │
│ • BTC Buy Order                                         │
│ • Amount: 0.3 BTC @ $44,000                             │
│ • Total: $13,200                                        │
│ • Region: India                                         │
│ • Min Ethos: 1600+                                      │
│                                                          │
│ User's Situation:                                       │
│ • Ethos Score: 1750 (Silver tier) ✓                     │
│ • Max Trade: $1,000 per deal ✓                          │
│ • Can proceed!                                          │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 3: Request Validation                              │
├─────────────────────────────────────────────────────────┤
│ User clicks "Request to Fulfill"                        │
│                                                          │
│ Platform validates:                                     │
│ ✓ User's Ethos ≥ Order's min Ethos                      │
│ ✓ Trade amount ≤ User's tier max                        │
│ ✓ User's active deals < tier limit                      │
│ ✓ User hasn't already requested this order              │
│                                                          │
│ If validation fails:                                    │
│ • Show specific reason                                  │
│ • Display requirements                                  │
│ • Suggest alternatives                                  │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 4: Request Sent                                    │
├─────────────────────────────────────────────────────────┤
│ System:                                                 │
│ 1. Creates pending deal record                          │
│ 2. Notifies order creator                               │
│ 3. Shows "Request Pending" to requester                 │
│                                                          │
│ Requester sees:                                         │
│ • Success message                                       │
│ • "Waiting for approval" status                         │
│ • Estimated response time                               │
│                                                          │
│ Cannot:                                                 │
│ • Request same order again                              │
│ • Modify request                                        │
│ • Access chat (not yet approved)                        │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 5: Wait for Decision                               │
├─────────────────────────────────────────────────────────┤
│ Two Outcomes:                                           │
│                                                          │
│ A) ACCEPTED ✓                                           │
│    → Notification received                              │
│    → Chat access granted                                │
│    → Continue to Chat Flow (Journey 4)                  │
│                                                          │
│ B) DENIED ✗                                             │
│    → Notification received                              │
│    → Request removed from list                          │
│    → Can request other orders                           │
│    → No chat access                                     │
│    → Brief explanation shown (optional)                 │
└─────────────────────────────────────────────────────────┘
```

**Time to Complete**: 1-2 minutes (request) + waiting time  
**Approval Rate**: ~70% (varies by Ethos score)  
**Waiting Time**: 5 minutes - 2 hours average

---

### Journey 4: Order Creator Accept/Deny Flow

**Goal**: Review requester and decide whether to accept

```
┌─────────────────────────────────────────────────────────┐
│ STEP 1: Receive Notification                            │
├─────────────────────────────────────────────────────────┤
│ Creator receives:                                       │
│ • In-app notification badge                             │
│ • "New fulfillment request" alert                       │
│ • Requester's basic info preview                        │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 2: Open Request Modal                              │
├─────────────────────────────────────────────────────────┤
│ Modal displays:                                         │
│                                                          │
│ Requester Profile:                                      │
│ • Twitter username and avatar                           │
│ • Ethos score (prominently)                             │
│ • Connected social accounts                             │
│ • Completed deals count                                 │
│ • Success rate (if available)                           │
│ • Account age                                           │
│                                                          │
│ Order Summary:                                          │
│ • Asset and amount                                      │
│ • Total value                                           │
│ • Payment method preference                             │
│                                                          │
│ Decision Buttons:                                       │
│ • "Accept & Start Chat" (green)                         │
│ • "Deny Request" (red)                                  │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 3A: Creator Accepts                                │
├─────────────────────────────────────────────────────────┤
│ When "Accept" clicked:                                  │
│                                                          │
│ System:                                                 │
│ 1. Updates deal status to "accepted"                    │
│ 2. Creates chat room                                    │
│ 3. Notifies requester                                   │
│ 4. Opens chat modal for creator                         │
│                                                          │
│ Both users now have:                                    │
│ • Access to private chat                                │
│ • Ability to share payment details                      │
│ • Order summary pinned in chat                          │
│ • "Mark as Done" button                                 │
└─────────────────────────────────────────────────────────┘
         OR
┌─────────────────────────────────────────────────────────┐
│ STEP 3B: Creator Denies                                 │
├─────────────────────────────────────────────────────────┤
│ When "Deny" clicked:                                    │
│                                                          │
│ System:                                                 │
│ 1. Updates deal status to "denied"                      │
│ 2. Removes from pending requests                        │
│ 3. Notifies requester                                   │
│ 4. Logs denial (for analytics)                          │
│                                                          │
│ Requester receives:                                     │
│ • Denial notification                                   │
│ • "Request was declined" message                        │
│ • No access to chat                                     │
│ • Can request other orders                              │
│                                                          │
│ Order remains:                                          │
│ • Open for other users                                  │
│ • Available in order grid                               │
└─────────────────────────────────────────────────────────┘
```

**Decision Time**: 30 seconds - 10 minutes average  
**Accept Rate**: 60-80% (higher for high-Ethos requesters)  
**Key Factors**: Ethos score, completed deals, account age

---

### Journey 5: In-Deal Chat & Completion

**Goal**: Coordinate payment and delivery, complete deal

```
┌─────────────────────────────────────────────────────────┐
│ STEP 1: Chat Opens                                      │
├─────────────────────────────────────────────────────────┤
│ Both parties see:                                       │
│                                                          │
│ Header Section:                                         │
│ • Order details (amount, asset, price)                  │
│ • Both users' Ethos scores                              │
│ • Deal status: "In Progress"                            │
│                                                          │
│ Chat Area:                                              │
│ • System message: "Chat opened..."                      │
│ • Empty message history                                 │
│ • Input field at bottom                                 │
│                                                          │
│ Action Buttons:                                         │
│ • "Mark as Done" (disabled until ready)                 │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 2: Exchange Information                            │
├─────────────────────────────────────────────────────────┤
│ Typical conversation flow:                              │
│                                                          │
│ Buyer: "Hi! Ready to proceed. What's your bank?"        │
│ Seller: "Hello! I use XYZ Bank. Account details..."    │
│ Buyer: "Got it. Sending payment now..."                 │
│ Seller: "Received! Sending BTC to your wallet..."      │
│ Buyer: "Confirmed received. Thanks!"                    │
│                                                          │
│ Messages are:                                           │
│ • Real-time (WebSocket)                                 │
│ • Permanently stored                                    │
│ • Immutable (cannot edit/delete)                        │
│ • Timestamped                                           │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 3: Mark as Done (User 1)                           │
├─────────────────────────────────────────────────────────┤
│ First user clicks "Mark as Done"                        │
│                                                          │
│ System:                                                 │
│ 1. Updates user1_marked_done = true                     │
│ 2. Shows "Waiting for other party..." status            │
│ 3. Sends notification to other party                    │
│ 4. Button becomes disabled for user 1                   │
│                                                          │
│ Other user sees:                                        │
│ • Message: "Other party marked as complete"             │
│ • "Mark as Done" button still active                    │
│ • Prompt to verify transaction                          │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 4: Mark as Done (User 2)                           │
├─────────────────────────────────────────────────────────┤
│ Second user verifies and clicks "Mark as Done"          │
│                                                          │
│ Verification checklist:                                 │
│ ✓ Payment received/sent                                 │
│ ✓ Asset received/sent                                   │
│ ✓ Amounts match agreement                               │
│ ✓ No issues or disputes                                 │
│                                                          │
│ When both marked done:                                  │
│ System triggers deal completion flow                    │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 5: Deal Agreement Generation                       │
├─────────────────────────────────────────────────────────┤
│ Automatic process:                                      │
│                                                          │
│ 1. Generate unique Deal ID                              │
│ 2. Capture both users' profiles at time of deal         │
│ 3. Record final Ethos scores                            │
│ 4. Document order details                               │
│ 5. Create cryptographic hash for verification           │
│ 6. Generate Deal Agreement Card                         │
│ 7. Store permanently in database                        │
│ 8. Add to both users' profiles                          │
│                                                          │
│ Card contains:                                          │
│ • Unique Deal ID                                        │
│ • Both parties' info (username, Ethos)                  │
│ • Transaction details (asset, amount, value)            │
│ • Region and currency                                   │
│ • Timestamp                                             │
│ • Status: COMPLETED                                     │
│ • Verification hash                                     │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ STEP 6: Completion Confirmation                         │
├─────────────────────────────────────────────────────────┤
│ Both users see:                                         │
│ • "Deal Completed!" success message                     │
│ • Deal Agreement Card modal                             │
│ • Confetti animation (optional)                         │
│                                                          │
│ Agreement Card features:                                │
│ • Beautiful green-themed design                         │
│ • Both users' profiles displayed                        │
│ • Complete transaction summary                          │
│ • Download/Share buttons                                │
│ • "View in Profile" link                                │
│                                                          │
│ Profile updates:                                        │
│ • Completed deals count +1                              │
│ • Active deals count -1                                 │
│ • Deal appears in history                               │
│ • Potential Ethos score boost (future)                  │
└─────────────────────────────────────────────────────────┘
```

**Time to Complete**: 10 minutes - 2 hours  
**Success Rate**: 85%  
**Dispute Rate**: <5%

---

## Edge Cases & Error Handling

### Scenario 1: User Disconnects During Chat

**Problem**: User loses connection mid-deal

**Solution**:
1. Chat messages persist in database
2. User can reconnect and resume
3. Other party sees "offline" indicator
4. Messages queued and delivered when back online
5. Deal doesn't auto-cancel

### Scenario 2: Both Users Mark Done Simultaneously

**Problem**: Race condition in completion

**Solution**:
1. Database transaction with locks
2. First completion triggers agreement generation
3. Second completion is idempotent (no duplicate)
4. Both receive same agreement card

### Scenario 3: User Tries to Fulfill Order Above Their Limit

**Problem**: Silver tier (max $1000) tries $5000 order

**Solution**:
1. Button shows "Ethos Too Low" and is disabled
2. Tooltip explains tier system
3. Shows user's current tier and requirements for next
4. Suggests smaller orders they can fulfill

### Scenario 4: Order Creator Goes Offline

**Problem**: Requester waiting indefinitely for accept/deny

**Solution**:
1. Show "last seen" timestamp
2. Auto-deny after 24 hours (configurable)
3. Notify requester of timeout
4. Order remains open for others
5. Creator can still accept other requests

### Scenario 5: Payment Dispute

**Problem**: Buyer claims sent, seller claims not received

**Solution**:
1. Chat history provides evidence
2. Deal Agreement Card shows commitment
3. Manual review process initiated
4. Support team reviews chat logs
5. May affect Ethos scores based on outcome
6. Permanent record helps resolve future disputes

---

## UX Decision Rationale

### Why Accept/Deny Instead of Auto-Matching?

**Reasoning:**
- Order creators invest time and trust
- Not all high-Ethos users are equal (scammers can fake scores)
- Human judgment complements algorithmic trust
- Gives creators peace of mind
- Reduces scam attempts through social filtering

### Why Require Both Users to Mark Done?

**Reasoning:**
- Prevents premature completion
- Ensures both parties satisfied
- Creates mutual commitment
- Reduces dispute rate
- Makes completion intentional, not accidental

### Why Immutable Chat History?

**Reasoning:**
- Creates evidence trail for disputes
- Prevents "he said, she said" scenarios
- Builds accountability
- Users more careful with messages
- Platform can verify claims

### Why Permanent Deal Agreement Cards?

**Reasoning:**
- Proves deal occurred
- Cannot be falsified or denied
- Helps in reputation building
- Useful for tax/accounting
- Demonstrates platform's transparency

### Why Ethos-Based Rate Limits?

**Reasoning:**
- Prevents spam from new/low-rep users
- Incentivizes building reputation
- Natural DoS protection
- Fair to established users
- Self-regulating ecosystem

---

## Accessibility Considerations

- Keyboard navigation throughout
- Screen reader compatible
- High contrast mode option
- Focus indicators on all interactive elements
- ARIA labels on complex components
- Mobile-first responsive design
- Touch-friendly tap targets (48x48px minimum)
- Form validation with clear error messages
- Loading states for async operations
- Success confirmations for all actions

---

These user flows are designed to create a seamless, trust-based trading experience while maintaining security and preventing fraud through thoughtful UX design.
