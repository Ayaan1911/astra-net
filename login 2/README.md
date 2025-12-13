# 3D Space Login - Frontend Setup Guide

## 📁 Project Structure

```
login-page/
├── index.html      # Main HTML file
├── styles.css      # All CSS styles
├── canvas.js       # 3D Background animation
├── auth.js         # Authentication logic (connects to backend)
└── README.md       # This file
```

## ✨ Features

- **3D Animated Background** - Canvas particle effects with mouse parallax
- **Email & OTP Login** - Two-step authentication
- **Auto-tabbing OTP** - Digits auto-advance between inputs
- **Backend Ready** - Easy integration with any backend

## 🚀 Quick Start

1. **Download all 4 files** (index.html, styles.css, canvas.js, auth.js)
2. **Place them in same folder**
3. **Open index.html in browser** with Live Server

That's it! 🎉

## 🔌 Backend Integration

### Update API Endpoint in `auth.js`

```javascript
// Line 2 - Change this to your backend URL
const API_BASE_URL = 'http://localhost:3000/api';
```

### Required Backend Endpoints

Your backend must have these two endpoints:

#### 1. **Send OTP** - POST `/api/send-otp`

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

**Response (Error):**
```json
{
  "success": false,
  "message": "Error message here"
}
```

#### 2. **Verify OTP** - POST `/api/verify-otp`

**Request:**
```json
{
  "email": "user@example.com",
  "otp": "123456"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "OTP verified",
  "token": "your_jwt_token_here"  // Optional: if you use JWT
}
```

**Response (Error):**
```json
{
  "success": false,
  "message": "Invalid OTP"
}
```

## 🛠️ Backend Example (Node.js/Express)

```javascript
// Example backend routes
app.post('/api/send-otp', async (req, res) => {
  const { email } = req.body;
  
  // Validate email
  if (!email) {
    return res.status(400).json({ 
      success: false, 
      message: 'Email is required' 
    });
  }

  // Generate OTP (4-6 digits)
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  // Save OTP to database with expiry (e.g., 10 minutes)
  await OtpModel.create({
    email: email,
    otp: otp,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000)
  });

  // Send OTP via email
  await sendEmail(email, `Your OTP is: ${otp}`);

  res.json({ 
    success: true, 
    message: 'OTP sent successfully' 
  });
});

app.post('/api/verify-otp', async (req, res) => {
  const { email, otp } = req.body;

  // Find OTP in database
  const otpRecord = await OtpModel.findOne({
    email: email,
    otp: otp,
    expiresAt: { $gt: new Date() }
  });

  if (!otpRecord) {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid or expired OTP' 
    });
  }

  // OTP verified - create user session or JWT
  const token = generateJWT(email);
  
  // Delete used OTP
  await OtpModel.deleteOne({ _id: otpRecord._id });

  res.json({ 
    success: true, 
    message: 'Login successful',
    token: token
  });
});
```

## 🔐 Security Tips

1. **Validate email** on backend before sending OTP
2. **Use HTTPS** in production
3. **Set OTP expiry** (5-10 minutes recommended)
4. **Rate limit** OTP requests (max 3 per email per hour)
5. **Never log OTP** in production
6. **Use JWT** for session management
7. **Add CORS** headers if frontend and backend on different domains

## 🌐 CORS Setup (if frontend and backend on different domains)

In your backend Express:

```javascript
const cors = require('cors');

app.use(cors({
  origin: 'http://localhost:3000', // Your frontend URL
  credentials: true
}));
```

## 📝 Testing

### Test with Sample OTP

If using same-domain backend, you can hardcode OTP for testing:

```javascript
// In your send-otp endpoint
const otp = process.env.NODE_ENV === 'development' ? '123456' : generateOTP();
```

### Browser Console Tests

Open browser DevTools (F12) and check Network tab to see API requests/responses.

## 🎨 Customization

### Change Colors

Edit `styles.css`:
- Primary: `#64b4dc`
- Background: `rgba(30, 40, 60, 0.85)`
- Success: `#4ade80`
- Error: `#ff5459`

### Change API Base URL

Edit `auth.js` line 2:
```javascript
const API_BASE_URL = 'https://your-backend.com/api';
```

### Disable Auto-tab OTP

Comment out this in `auth.js`:
```javascript
// this.setupOtpInputs();
```

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| 3D effect not showing | Check console (F12), ensure canvas.js loads |
| Backend not connecting | Check API_BASE_URL in auth.js |
| CORS error | Add CORS headers in backend |
| OTP not sending | Check backend logs for errors |
| OTP fields not auto-tabbing | Check browser console for JS errors |

## 📱 Browser Support

- Chrome/Edge ✅
- Firefox ✅
- Safari ✅
- Mobile browsers ✅

## 📞 Support

Check browser console (F12) for error details and network requests.

---

**Ready to connect to your backend!** 🚀
