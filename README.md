# Sneaker Studio - Product Customizer Tool

A fully functional, interactive web application for customizing and previewing e-commerce products (sneakers) in real-time.

## 🚀 Features

- **User Authentication**: JWT-based login/signup with validation and session management
- **Product Selection**: Choose from multiple sneaker models (Air Max 90, Jordan 1, Dunk Low)
- **Real-Time Customization**: 
  - Color picker for all parts (upper, sole, laces, swoosh)
  - Material selection (Leather, Canvas, Suede, Mesh)
  - Custom text engraving (up to 20 characters)
- **Live 2D Preview Canvas**: Instant visual feedback with zoom/pan controls
- **Design Gallery**: Full CRUD operations with search/filter by tags
- **AI-Powered Suggestions**: Get design recommendations using natural language prompts
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **State Management**: Zustand
- **Data Fetching**: TanStack Query
- **UI Library**: Shadcn with Tailwind CSS
- **Animations**: Framer Motion
- **Backend**: Lovable Cloud (Supabase)
- **Database**: PostgreSQL with Row Level Security
- **AI**: Lovable AI Gateway (Gemini 2.5 Flash)

## 🎨 Design System

The app features a vibrant, energetic design inspired by sneaker culture:
- **Primary**: Bold Orange/Red (#F97316)
- **Accent**: Electric Blue (#3B82F6)
- **Secondary**: Deep Navy
- Smooth animations and transitions throughout
- Custom color pickers and material selectors

## 📦 Installation & Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd sneaker-studio

# Install dependencies
npm install

# Start development server
npm run dev
```

## 🔑 Test Credentials

**Email**: test@example.com  
**Password**: Test1234!

*(Create a new account via the signup page)*

## 🎯 Core Functionality

### Authentication
- Secure signup with password strength validation
- Login with session persistence
- Protected routes with automatic redirects

### Customization
- Select base sneaker model
- Choose colors for each part (8 preset colors)
- Select materials (4 options)
- Add custom text overlay

### AI Assistant
- Enter natural language prompts like "Summer vibes with bright colors"
- Get intelligent color and material suggestions
- Apply suggestions with one click

### Design Management
- Save designs with custom names and tags
- Search and filter gallery
- Load saved designs for editing
- Delete unwanted designs

## 📱 Customizer Explained (For Kids)

Imagine you have a magic coloring book for sneakers! You can pick any color you want for different parts of the shoe - like making the top red and the bottom blue. You can also choose if you want it to feel like leather or soft fabric. When you're happy with your design, you save it in your special collection so you can show your friends or come back to it later!

## 🏗️ Project Structure

```
src/
├── components/
│   ├── auth/              # Authentication layouts
│   ├── customizer/        # Customization components
│   └── ui/                # Shadcn UI components
├── lib/
│   └── store.ts          # Zustand state management
├── pages/
│   ├── Index.tsx         # Landing page
│   ├── Login.tsx         # Login page
│   ├── Signup.tsx        # Signup page
│   └── Dashboard.tsx     # Main customizer
└── integrations/
    └── supabase/         # Backend integration

supabase/
└── functions/
    └── ai-design-suggestions/  # AI endpoint
```

## 🚀 Deployment

The app is deployed on Vercel. Visit the live URL provided in the submission email.

## 🎓 What I Learned

This project demonstrates:
- Complex state management with multiple data sources
- Real-time visual feedback systems
- AI integration for enhanced UX
- Secure authentication with RLS policies
- Modern React patterns and TypeScript
- Responsive design principles

---

Built with ❤️ using Lovable, React, and modern web technologies.