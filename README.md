# 🚀 Mini Seller Console

A modern, lightweight sales management application built with React, TypeScript, and Tailwind CSS. This console helps sales teams triage leads and convert them into opportunities with an intuitive, professional interface.

![Mini Seller Console](https://img.shields.io/badge/React-18.2.0-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.2.2-blue) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.3.5-38B2AC) ![Docker](https://img.shields.io/badge/Docker-Ready-2496ED)

## ✨ Features

### 🎯 Lead Management
- **Lead Tracking**: Comprehensive lead management with status tracking
- **Lead Scoring**: Intelligent scoring system for lead prioritization
- **Lead Conversion**: Seamless conversion from leads to opportunities
- **Inline Editing**: Quick editing of lead details directly in the table
- **Advanced Filtering**: Filter leads by status, source, and other criteria
- **Pagination**: Efficient handling of large lead datasets

### 💼 Opportunity Management
- **Pipeline Management**: Visual pipeline with stage progression
- **Stage Advancement**: Move opportunities through sales stages
- **Comments & Notes**: Add contextual comments at each stage
- **Close Management**: Close opportunities as won or lost
- **Reopen Capability**: Reopen closed opportunities for follow-up
- **Progress Tracking**: Visual progress indicators for each opportunity

### 🎨 User Experience
- **Dark/Light Theme**: Toggle between dark and light themes
- **Responsive Design**: Optimized for desktop and mobile devices
- **Professional UI**: Clean, modern interface inspired by GitHub's design
- **Real-time Updates**: Live data updates with optimistic UI
- **Form Validation**: Comprehensive client-side validation
- **Loading States**: Smooth loading indicators throughout the app

## 🛠️ Technology Stack

### Frontend
- **React 18.2.0** - Modern React with hooks and context
- **TypeScript 5.2.2** - Type-safe development
- **Vite 4.5.0** - Fast build tool and dev server
- **Tailwind CSS 3.3.5** - Utility-first CSS framework
- **React Router 6.20.1** - Client-side routing

### Development Tools
- **ESLint** - Code linting and quality
- **PostCSS** - CSS processing
- **Autoprefixer** - CSS vendor prefixing

### Containerization
- **Docker** - Containerization for development and production
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Production web server
- **Alpine Linux** - Lightweight base images

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Docker (optional, for containerized deployment)

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/onlygreb/Mini-Seller-Console.git
   cd mini-seller-console
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   - Navigate to `http://localhost:5173`
   - Use any email/password combination to login (demo mode)

### Docker Development

1. **Start development environment**
   ```bash
   npm run docker:dev
   # or
   docker-compose -f docker-compose.dev.yml up --build
   ```

2. **Access the application**
   - Development: `http://localhost:5173`
   - Hot reload enabled with volume mounting

### Docker Production

1. **Build and start production environment**
   ```bash
   npm run docker:prod
   # or
   docker-compose up --build
   ```

2. **Access the application**
   - Production: `http://localhost:3000`
   - Health check: `http://localhost:3000/health`

## 📋 Available Scripts

### Development Scripts
```bash
npm run dev          # Start Vite development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Docker Scripts
```bash
npm run docker:dev        # Start development container
npm run docker:prod      # Start production container
npm run docker:stop      # Stop all containers
npm run docker:logs      # View production logs
npm run docker:logs:dev  # View development logs
npm run docker:cleanup   # Clean up Docker resources
npm run docker:test      # Test Docker setup
```

### Management Script
```bash
./docker-scripts.sh dev      # Start development
./docker-scripts.sh prod     # Start production
./docker-scripts.sh stop    # Stop all containers
./docker-scripts.sh logs     # View production logs
./docker-scripts.sh logs dev # View development logs
./docker-scripts.sh cleanup  # Clean up everything
./docker-scripts.sh help     # Show help
```

## 🐳 Docker Configuration

### Development Environment
- **Base Image**: `node:18-alpine`
- **Port**: 5173 (Vite dev server)
- **Features**: Hot reload, source maps, volume mounting
- **Volume Mounting**: Source code mounted for live updates

### Production Environment
- **Multi-stage Build**: Optimized for size and security
- **Base Image**: `nginx:alpine`
- **Port**: 3000 (Nginx server)
- **Features**: Static asset serving, gzip compression, security headers
- **Health Checks**: Built-in health monitoring

## 🏗️ Project Structure

```
mini-seller-console/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── layout/         # Layout components (Navigation, Footer)
│   │   ├── leads/          # Lead-specific components
│   │   ├── opportunities/  # Opportunity-specific components
│   │   └── ui/            # Generic UI components
│   ├── contexts/          # React contexts (Auth, Theme)
│   ├── hooks/             # Custom React hooks
│   ├── pages/             # Page components
│   ├── types/             # TypeScript type definitions
│   ├── data/              # Mock data and API simulation
│   └── utils/             # Utility functions
├── public/                # Static assets
├── Dockerfile            # Production Docker configuration
├── Dockerfile.dev        # Development Docker configuration
├── docker-compose.yml    # Production orchestration
├── docker-compose.dev.yml # Development orchestration
├── nginx.conf            # Nginx configuration
└── package.json          # Dependencies and scripts
```

## 🚀 Deployment

### Local Deployment
```bash
# Build and start production
npm run docker:prod

# Access at http://localhost:3000
```

### Production Deployment
```bash
# Build production image
docker build -t mini-seller-console .

# Run with custom configuration
docker run -d -p 3000:3000 --name mini-seller-console mini-seller-console
```

## 🧪 Testing

### Docker Setup Validation
```bash
# Test Docker configuration
npm run docker:test

# Manual validation
docker-compose config
docker-compose -f docker-compose.dev.yml config
```

### Health Checks
```bash
# Check container health
docker ps

# Test health endpoint
curl http://localhost:3000/health
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Use Tailwind CSS for styling
- Write reusable components
- Add proper error handling
- Include loading states
- Test with Docker containers

---

**Built with ❤️ using React, TypeScript, and Tailwind CSS**
