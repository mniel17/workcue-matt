# WorkCue - Nursing Transitions

A web app + installable PWA that helps nurses and nursing students manage role micro-transitions with visual cues and rituals.

> See the comprehensive architecture overview in [docs/STEERING.md](docs/STEERING.md).

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account

### Local Development

1. **Clone and install dependencies**
   ```bash
   git clone <repository-url>
   cd workcue
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp env.example .env.local
   ```
   
   Edit `.env.local` with your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

3. **Set up Supabase database**
   ```bash
   # Install Supabase CLI
   npm install -g supabase
   
   # Initialize Supabase (if not already done)
   supabase init
   
   # Start local Supabase (optional, for local development)
   supabase start
   
   # Run migrations (in order)
   supabase db push
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Create admin user**
   ```bash
   # Set up service role key in .env.local
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   
   # Run seed script
   node scripts/seed-admin.js admin@workcue.app admin123456 "Admin User"
   ```

## 🏗️ Project Structure

```
workcue/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Timer.tsx
│   │   ├── RitualCard.tsx
│   │   ├── InstallPWA.tsx
│   │   └── Charts/
│   ├── pages/              # Page components
│   │   ├── Home.tsx
│   │   ├── Rituals.tsx
│   │   ├── Notify.tsx
│   │   ├── Admin.tsx
│   │   ├── SignIn.tsx
│   │   ├── SignUp.tsx
│   │   └── Landing.tsx
│   ├── hooks/              # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useRituals.ts
│   │   ├── useNotifications.ts
│   │   └── useOnlineQueue.ts
│   ├── lib/                # Utilities and configurations
│   │   ├── supabase.ts
│   │   ├── pwa.ts
│   │   └── utils.ts
│   ├── routes/             # Routing configuration
│   ├── types/              # TypeScript type definitions
│   └── test/               # Test setup and utilities
├── supabase/
│   └── migrations/         # Database migrations
├── public/                 # Static assets
└── scripts/                # Utility scripts
```

## 🗄️ Database Schema

### Tables
- **profiles**: User profiles with roles (default/admin/org_owner)
- **rituals**: Transition rituals (default and user-created)
- **transitions**: Log of completed transitions
- **notifications**: User-scheduled reminders

### Row Level Security (RLS)
- Users can only access their own data
- Admins can view aggregate metrics
- Default rituals are publicly readable

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

## 📱 PWA Features

- **Installable**: Works on mobile and desktop
- **Offline Support**: Core functionality works offline
- **Push Notifications**: Reminder system (with iOS limitations)
- **Vibration**: Haptic feedback for transitions
- **Background Sync**: Queues offline actions for sync

## 🚀 Deployment

### Vercel (Recommended)

1. **Connect repository to Vercel**
2. **Set environment variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. **Deploy**: Automatic on git push

### Netlify

1. **Connect repository to Netlify**
2. **Set environment variables** in Netlify dashboard
3. **Build settings**:
   - Build command: `npm run build`
   - Publish directory: `dist`

### Supabase Setup

1. **Create new Supabase project**
2. **Run migrations** (files are named with timestamp format YYYYMMDD######):
   ```bash
   supabase db push
   ```
3. **Create admin user**:
   ```bash
   node scripts/seed-admin.js
   ```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run test` - Run tests
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run type-check` - Run TypeScript type checking

## 🎯 Features

### For Nurses and Nursing Students
- **Enter/Exit Mode**: Simple two-button interface
- **Visual Rituals**: Card-based prompts with optional timers
- **Custom Rituals**: Create and manage personal rituals
- **Reminders**: Schedule notification reminders
- **Offline Support**: Works without internet connection
- **PWA Installation**: Install as native app

### For Admins
- **Dashboard**: System-wide metrics and analytics
- **User Analytics**: Active users, retention rates
- **Transition Tracking**: Daily completion statistics
- **Retention Analysis**: Week-over-week user retention

## 🔒 Security

- **Row Level Security**: Database-level access control
- **Authentication**: Supabase Auth with email/password
- **Role-based Access**: User vs Admin permissions
- **Input Validation**: Client and server-side validation

## 📊 Monitoring

The admin dashboard provides:
- Active user counts
- Daily transition metrics
- Average transitions per user
- Retention rate analysis
- Transition trends over time

## 🐛 Troubleshooting

### Common Issues

1. **Supabase connection errors**
   - Check environment variables
   - Verify Supabase project is active
   - Ensure RLS policies are set up

2. **PWA not installing**
   - Check HTTPS requirement
   - Verify manifest.json is accessible
   - Clear browser cache

3. **Notifications not working**
   - Check browser permissions
   - Note iOS PWA limitations
   - Verify service worker is registered

### Getting Help

- Check the [Issues](link-to-issues) page
- Review Supabase documentation
- Check browser console for errors

## 🧪 Beta Testing

### For Beta Testers

1. **Sign Up**: Create an account using the sign-up page
2. **Complete Onboarding**: Set your preferred rituals in Profile settings
3. **Try Core Features**:
   - Run Enter/Exit transitions from Home
   - Create custom rituals in Rituals page
   - View your progress in Dashboard
   - Browse the Transition Library

### Known Limitations

- Push notifications require VAPID key configuration (coming soon)
- iOS PWA notifications have limitations
- Some features may be unavailable offline

### Reporting Issues

Please report bugs or issues via:
- Email: support@workcue.app
- Include: Browser/device, steps to reproduce, screenshots if possible

### Beta Testing Checklist

- [ ] Sign up and create account
- [ ] Complete at least one Enter transition
- [ ] Complete at least one Exit transition
- [ ] Create a custom ritual
- [ ] View Dashboard statistics
- [ ] Test offline functionality
- [ ] Try PWA installation

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📞 Support

For support, email support@workcue.app or create an issue in the repository.
