# StudyStream

A specialized marketplace connecting students with skilled writers for academic record and observation writing services within college campuses.

## 🎯 Problem Statement

Students often struggle with writing detailed records and observations for their academic work, leading to outsourcing on general platforms. StudyStream creates a dedicated, trusted platform specifically for this need within college communities.

## 🚀 Key Features

### For Students
- **Easy Request Posting**: Upload observation details with photos and requirements
- **Writer Selection**: Choose writers based on ratings, speed, and pricing
- **Progress Tracking**: Real-time updates on work completion (e.g., "50% done")
- **Deadline Management**: Automatic reminders and deadline tracking
- **Bulk Orders**: Assign multiple observations to trusted writers at once
- **Secure Communication**: Built-in chat system before sharing contact details

### For Writers
- **Profile Management**: Showcase skills, ratings, and availability status
- **Order Notifications**: Get notified about relevant writing requests
- **Availability Tracker**: Mark yourself as "Available" or "Busy"
- **Earnings Dashboard**: Track completed orders and ratings
- **Portfolio Sharing**: Easy profile link sharing on social media

### Platform Features
- **Dual User Registration**: Separate flows for Students and Writers
- **Rating & Review System**: Build trust through transparent feedback
- **Payment Integration**: UPI payments (GPay/PhonePe/Paytm) with commission handling
- **College-Specific Communities**: Scalable architecture for multiple institutions
- **WhatsApp API Integration**: Seamless communication transition
- **Discount & Coupon System**: Attract and retain first-time users

## 🛠️ Technology Stack

- **Frontend**: React.js with Tailwind CSS for responsive design
- **Backend**: Node.js with Express.js
- **Database**: MongoDB for flexible data storage
- **Authentication**: JWT tokens with role-based access
- **Payment Gateway**: Razorpay/Stripe for UPI integration
- **Real-time Features**: Socket.io for chat and notifications
- **File Storage**: AWS S3 for image uploads
- **Deployment**: AWS EC2 with NGINX

## 📱 User Flow

### Student Journey
1. **Registration** → Sign up as a Student
2. **Post Request** → Upload observation details and photos
3. **Browse Writers** → View available writers with ratings and prices
4. **Select & Book** → Choose writer and confirm order
5. **Communication** → Use built-in chat for clarifications
6. **Track Progress** → Monitor work completion status
7. **Receive & Rate** → Get completed work and provide feedback

### Writer Journey
1. **Registration** → Sign up as a Writer with portfolio
2. **Browse Requests** → View available student requests
3. **Submit Proposal** → Offer services with pricing and timeline
4. **Accept Order** → Confirm booking after student selection
5. **Deliver Work** → Submit completed observations
6. **Get Paid** → Receive payment after student confirmation

## 🏗️ System Architecture

```
StudyStream/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Student & Writer dashboards
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API integration
│   │   └── utils/          # Helper functions
├── server/                 # Node.js backend
│   ├── models/             # Database schemas
│   ├── routes/             # API endpoints
│   ├── middleware/         # Auth & validation
│   ├── controllers/        # Business logic
│   └── utils/              # Server utilities
├── uploads/                # Temporary file storage
├── docs/                   # API documentation
└── config/                 # Environment configurations
```

## ⚙️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- AWS S3 account (for file storage)
- Razorpay account (for payments)

### Environment Variables
```bash
# Database
MONGODB_URI=mongodb://localhost:27017/studystream
DB_NAME=studystream

# JWT Authentication
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d

# AWS Configuration
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_BUCKET_NAME=studystream-uploads
AWS_REGION=ap-south-1

# Payment Gateway
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret

# WhatsApp API (Optional)
WHATSAPP_API_KEY=your_whatsapp_business_api_key

# Email Service
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

### Quick Start
```bash
# Clone the repository
git clone https://github.com/kar2911/StudyStream.git
cd StudyStream

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install

# Start development servers
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm start
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration (Student/Writer)
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/profile` - Get user profile

### Orders Management
- `GET /api/orders` - Get all orders (filtered by user type)
- `POST /api/orders` - Create new order (Students)
- `PUT /api/orders/:id/accept` - Accept order (Writers)
- `PUT /api/orders/:id/submit` - Submit completed work
- `PUT /api/orders/:id/rate` - Rate and review

### Writers
- `GET /api/writers` - Get available writers
- `GET /api/writers/:id` - Get writer profile
- `PUT /api/writers/:id/availability` - Update availability status
- `GET /api/writers/:id/stats` - Get writer statistics

### Payments
- `POST /api/payments/create-order` - Create Razorpay order
- `POST /api/payments/verify` - Verify payment
- `GET /api/payments/history` - Payment history

## 🎨 Key Features Implementation

### Writer Selection Algorithm
```javascript
// Prioritize writers based on:
// 1. Availability status
// 2. Rating (4.5+ stars get priority)
// 3. Response time (average)
// 4. Price competitiveness
// 5. Previous work with similar subjects
```

### Progress Tracking System
```javascript
// Order Status Flow:
// "Posted" → "Writer Selected" → "In Progress" → 
// "50% Complete" → "75% Complete" → "Completed" → "Delivered"
```

### Trust & Safety Measures
- Identity verification for writers
- Plagiarism checking integration
- Dispute resolution system
- Secure payment escrow
- Review authenticity verification

## 🚀 Growth Strategy

### Phase 1: MVP Launch (Single College)
- Basic order placement and writer selection
- Simple rating system
- Direct payment handling

### Phase 2: Feature Enhancement
- WhatsApp integration
- Progress tracking
- Bulk order management
- Advanced filtering

### Phase 3: Multi-College Expansion
- College-specific communities
- Referral programs
- Writer certification system
- Mobile app development

## 💰 Revenue Model

- **Commission**: 5-10% on each completed transaction
- **Premium Memberships**: Enhanced features for writers
- **Advertisement**: Promote related educational services
- **Subscription**: Monthly plans for high-volume users

## 🔐 Security & Privacy

- End-to-end encryption for sensitive communications
- GDPR-compliant data handling
- Secure file upload with virus scanning
- Two-factor authentication for accounts
- Regular security audits

## 🤝 Contributing

We welcome contributions from the community! Please check out our [Contributing Guidelines](CONTRIBUTING.md) for details on how to get started.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**kar2911** - *Creator & Lead Developer*
- GitHub: [@kar2911](https://github.com/kar2911)
- LinkedIn: [Add your LinkedIn profile]

## 📞 Support & Contact

- 🐛 **Issues**: [GitHub Issues](https://github.com/kar2911/StudyStream/issues)
- 💬 **Discussions**: [GitHub Discussions](https://github.com/kar2911/StudyStream/discussions)
- 📧 **Email**: studystream.support@gmail.com

## 🙏 Acknowledgments

- Thanks to the student community for validating this idea
- Inspired by the need for specialized academic services
- Built with modern web technologies and best practices

---

**📈 Market Opportunity**: With increasing academic pressure and the gig economy boom, StudyStream bridges a crucial gap in the education technology space.

⭐ **Star this repository if you believe in democratizing academic assistance!** ⭐
