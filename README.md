# FeatureFlag Pro - A/B Testing Platform

A comprehensive feature flag A/B testing platform that allows developers to deploy code wrapped in "feature flags" and enables product managers to use a web dashboard to turn these features on or off for specific sets of users (e.g., "users in India," "beta testers", "5% of all traffic") in real-time, without requiring a new code deployment.

## 🚀 Features

- **Feature Flag Management**: Create, update, delete, and toggle feature flags in real-time
- **User Segmentation**: Target specific user groups by geography, user type, and percentage rollout
- **Real-time Updates**: WebSocket-powered live updates across all connected clients
- **Analytics Dashboard**: Monitor flag performance and user engagement metrics
- **Developer API**: RESTful API for checking feature flag status in applications
- **Responsive Design**: Modern UI that works on desktop and mobile devices
- **Microservices Architecture**: Scalable backend with clear separation of concerns

## 🏗 System Architecture

### Overview

FeatureFlag Pro follows a microservices architecture with clear separation between the frontend dashboard, backend API services, and real-time communication layer. The system is designed for scalability and can be easily extended with additional services.

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   React Client  │◄──►│  Express.js API  │◄──►│  In-Memory DB   │
│   (Dashboard)   │    │   (REST + WS)    │    │   (Storage)     │
└─────────────────┘    └──────────────────┘    └─────────────────┘
        │                       │                       │
        │                       │                       │
        ▼                       ▼                       ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   WebSocket     │    │   API Gateway    │    │   PostgreSQL    │
│   (Real-time)   │    │   (Future)       │    │   (Future)      │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

### Technology Stack

#### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and production builds
- **UI Library**: Radix UI components with Tailwind CSS styling
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation
- **Real-time**: Native WebSocket API for live updates

#### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for RESTful API
- **Validation**: Zod for runtime type checking
- **Real-time**: WebSocket server using 'ws' library
- **Storage**: In-memory storage (easily replaceable with PostgreSQL)
- **Session Management**: Express sessions with PostgreSQL store support

#### Database Schema
```sql
-- Feature Flags
CREATE TABLE feature_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  enabled BOOLEAN DEFAULT false,
  environment TEXT DEFAULT 'development',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- User Segments for targeting
CREATE TABLE user_segments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  flag_id UUID REFERENCES feature_flags(id),
  name TEXT NOT NULL,
  criteria JSONB NOT NULL, -- {regions: [], userTypes: [], trafficPercentage: number}
  enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Activity logs for audit trail
CREATE TABLE flag_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  flag_id UUID REFERENCES feature_flags(id),
  action TEXT NOT NULL, -- enabled, disabled, updated, created
  details TEXT,
  timestamp TIMESTAMP DEFAULT NOW()
);

-- Analytics and performance metrics
CREATE TABLE analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  flag_id UUID REFERENCES feature_flags(id),
  date TIMESTAMP NOT NULL,
  impressions INTEGER DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  errors INTEGER DEFAULT 0,
  unique_users INTEGER DEFAULT 0
);
```

## 🚀 Quick Start

### Prerequisites
- Node.js 20 or higher
- npm or yarn package manager

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-username/featureflag-pro.git
cd featureflag-pro
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm run dev
```

4. **Open your browser**
```
http://localhost:5000
```

The application serves both the frontend and backend on the same port (5000) for simplified development.

## 📡 API Reference

### Feature Flags

#### Get All Feature Flags
```http
GET /api/flags?environment=production
```

#### Get Single Feature Flag
```http
GET /api/flags/:id
```

#### Create Feature Flag
```http
POST /api/flags
Content-Type: application/json

{
  "key": "new-checkout-flow",
  "name": "New Checkout Flow",
  "description": "Enhanced checkout experience",
  "enabled": false,
  "environment": "production"
}
```

#### Update Feature Flag
```http
PUT /api/flags/:id
Content-Type: application/json

{
  "enabled": true,
  "description": "Updated description"
}
```

#### Toggle Feature Flag
```http
POST /api/flags/:id/toggle
```

### Developer Integration

#### Check Feature Flag Status
```http
GET /api/check/:key?userId=123&region=US&userType=premium
```

**Response:**
```json
{
  "key": "new-checkout-flow",
  "enabled": true,
  "environment": "production"
}
```

### User Segmentation

#### Create User Segment
```http
POST /api/flags/:flagId/segments
Content-Type: application/json

{
  "name": "US Premium Users",
  "criteria": {
    "regions": ["US"],
    "userTypes": ["premium"],
    "trafficPercentage": 25
  },
  "enabled": true
}
```

### Real-time Updates

Connect to WebSocket for live updates:
```javascript
const ws = new WebSocket('ws://localhost:5000/ws');

ws.onmessage = (event) => {
  const update = JSON.parse(event.data);
  console.log('Feature flag update:', update);
};
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/featureflags
SESSION_SECRET=your-session-secret-here
```

### Database Setup (Future Enhancement)

Currently using in-memory storage. To use PostgreSQL:

1. Install PostgreSQL and create a database
2. Set the `DATABASE_URL` environment variable
3. Update `server/storage.ts` to use the PostgreSQL implementation

## 🏢 Production Deployment

### Docker Deployment
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

### Build for Production
```bash
npm run build
npm start
```

### Microservices Scaling

For production environments, consider splitting into microservices:

1. **API Gateway Service**: Route requests and handle authentication
2. **Feature Flag Service**: Core flag management logic
3. **Analytics Service**: Handle metrics and reporting
4. **Real-time Service**: WebSocket connections and broadcasting
5. **User Segmentation Service**: Advanced targeting logic

## 🧪 Usage Examples

### Frontend Integration

```javascript
// Check feature flag in your React app
const checkFeatureFlag = async (flagKey) => {
  const response = await fetch(`/api/check/${flagKey}?userId=${userId}&region=${region}`);
  const result = await response.json();
  return result.enabled;
};

// Use in component
const MyComponent = () => {
  const [showNewFeature, setShowNewFeature] = useState(false);
  
  useEffect(() => {
    checkFeatureFlag('new-checkout-flow').then(setShowNewFeature);
  }, []);
  
  return (
    <div>
      {showNewFeature ? <NewCheckoutFlow /> : <OldCheckoutFlow />}
    </div>
  );
};
```

### Backend Integration

```javascript
// Express.js middleware
const featureFlagMiddleware = (flagKey) => {
  return async (req, res, next) => {
    const response = await fetch(`http://localhost:5000/api/check/${flagKey}`);
    const result = await response.json();
    req.featureEnabled = result.enabled;
    next();
  };
};

// Usage
app.get('/checkout', featureFlagMiddleware('new-checkout-flow'), (req, res) => {
  if (req.featureEnabled) {
    res.render('new-checkout');
  } else {
    res.render('old-checkout');
  }
});
```

## 📊 Dashboard Features

### Main Dashboard
- **Stats Overview**: Total flags, active flags, users affected, environments
- **Feature Flag List**: Search, filter by environment, toggle states
- **Real-time Activity**: Live feed of flag changes and activities

### User Segmentation Panel
- **Geographic Targeting**: Select regions (US, EU, APAC)
- **User Type Targeting**: Beta testers, premium users, free users
- **Traffic Percentage**: Gradual rollout slider (0-100%)

### Analytics Panel
- **Performance Metrics**: Conversion rate, user engagement, error rate
- **Visual Progress Bars**: Quick metric visualization
- **Detailed Analytics**: Link to comprehensive reporting

## 🔐 Security Considerations

- **API Authentication**: Implement JWT or API key authentication
- **Rate Limiting**: Prevent API abuse with rate limiting
- **Input Validation**: All inputs validated with Zod schemas
- **CORS Configuration**: Properly configure CORS for production
- **Session Security**: Secure session configuration with proper secrets

## 🧪 Testing Strategy

### Unit Tests
```bash
npm run test
```

### Integration Tests
```bash
npm run test:integration
```

### End-to-End Tests
```bash
npm run test:e2e
```

## 🚧 Future Enhancements

### Phase 1: Database Integration
- [ ] PostgreSQL integration with Drizzle ORM
- [ ] Database migrations and seed data
- [ ] Connection pooling and optimization

### Phase 2: Advanced Features
- [ ] A/B testing with statistical analysis
- [ ] Advanced targeting rules engine
- [ ] Feature flag dependencies and prerequisites
- [ ] Scheduled flag activations

### Phase 3: Enterprise Features
- [ ] Multi-tenancy support
- [ ] Role-based access control (RBAC)
- [ ] Audit logging and compliance
- [ ] Integration with external analytics platforms

### Phase 4: Scaling
- [ ] Microservices architecture
- [ ] Redis caching layer
- [ ] Kafka event streaming
- [ ] Kubernetes deployment manifests

## 📖 API Documentation

Full API documentation is available at `/api/docs` when running the development server.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙋‍♂️ Support

For questions and support:
- Create an issue on GitHub
- Email: support@featureflagpro.com
- Documentation: [docs.featureflagpro.com](https://docs.featureflagpro.com)

---

**Note**: This project is built with Node.js/Express and React, not Spring Boot. The architecture is designed to be cloud-native and easily scalable for enterprise use cases.

