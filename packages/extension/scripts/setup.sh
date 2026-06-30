#!/bin/bash

# ============================================
# MindGit Setup Script
# ============================================
# This script sets up the entire project for development
# Run: ./scripts/setup.sh

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Print colored message
print_message() {
    echo -e "${BLUE}[SETUP]${NC} $1"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_header() {
    echo ""
    echo "============================================"
    echo -e "${GREEN}$1${NC}"
    echo "============================================"
    echo ""
}

# Check if running from root directory
check_directory() {
    if [ ! -f "pnpm-workspace.yaml" ]; then
        print_error "Please run this script from the root directory of the project"
        echo "Current directory: $(pwd)"
        echo "Expected: /path/to/mindgit"
        exit 1
    fi
}

# Check Node.js version
check_node() {
    print_message "Checking Node.js version..."
    
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed"
        echo "Please install Node.js 18 or higher from https://nodejs.org/"
        exit 1
    fi
    
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_error "Node.js version $NODE_VERSION detected. Need version 18 or higher"
        echo "Please upgrade Node.js from https://nodejs.org/"
        exit 1
    fi
    
    print_success "Node.js version $(node -v) detected"
}

# Install pnpm if not installed
install_pnpm() {
    print_message "Checking pnpm..."
    
    if ! command -v pnpm &> /dev/null; then
        print_warning "pnpm not found. Installing..."
        npm install -g pnpm
    else
        PNPM_VERSION=$(pnpm -v)
        print_success "pnpm version $PNPM_VERSION detected"
    fi
}

# Install dependencies
install_dependencies() {
    print_message "Installing dependencies..."
    pnpm install
    print_success "Dependencies installed"
}

# Setup environment files
setup_env_files() {
    print_message "Setting up environment files..."
    
    # Backend .env
    if [ ! -f "packages/backend/.env" ]; then
        cp packages/backend/.env.example packages/backend/.env
        print_success "Created packages/backend/.env"
    else
        print_warning "packages/backend/.env already exists - skipping"
    fi
    
    # Dashboard .env
    if [ ! -f "packages/dashboard/.env" ]; then
        echo "VITE_API_URL=http://localhost:3000/api" > packages/dashboard/.env
        echo "VITE_API_KEY=dev-key-123" >> packages/dashboard/.env
        print_success "Created packages/dashboard/.env"
    else
        print_warning "packages/dashboard/.env already exists - skipping"
    fi
    
    # Extension .env
    if [ ! -f "packages/extension/.env" ]; then
        echo "VITE_API_URL=http://localhost:3000/api" > packages/extension/.env
        echo "VITE_API_KEY=dev-key-123" >> packages/extension/.env
        print_success "Created packages/extension/.env"
    else
        print_warning "packages/extension/.env already exists - skipping"
    fi
}

# Generate Prisma client
generate_prisma() {
    print_message "Generating Prisma client..."
    cd packages/backend
    npx prisma generate
    cd ../..
    print_success "Prisma client generated"
}

# Setup database
setup_database() {
    print_message "Setting up database..."
    cd packages/backend
    
    # Check if .env has DATABASE_URL
    if ! grep -q "DATABASE_URL" .env; then
        print_warning "DATABASE_URL not found in .env"
        echo "Please set DATABASE_URL in packages/backend/.env"
        echo "Example: DATABASE_URL=postgresql://user:pass@localhost:5432/mindgit"
        cd ../..
        return 1
    fi
    
    # Try to push schema
    if npx prisma db push --skip-generate 2>/dev/null; then
        print_success "Database schema pushed"
    else
        print_warning "Database push failed. Skipping..."
        cd ../..
        return 1
    fi
    
    cd ../..
}

# Seed database
seed_database() {
    print_message "Seeding database..."
    cd packages/backend
    
    if npx prisma db seed 2>/dev/null; then
        print_success "Database seeded"
    else
        print_warning "Seeding failed - you may need to run it manually"
        echo "Run: cd packages/backend && npx prisma db seed"
    fi
    
    cd ../..
}

# Build shared package
build_shared() {
    print_message "Building shared package..."
    cd packages/shared
    pnpm build
    cd ../..
    print_success "Shared package built"
}

# Print next steps
print_next_steps() {
    print_header "✅ Setup Complete!"
    
    echo "📝 Next steps:"
    echo ""
    echo "1. Edit environment files with your API keys:"
    echo "   📁 packages/backend/.env"
    echo ""
    echo "2. Important: Set these values:"
    echo "   - OPENROUTER_API_KEY: Get from https://openrouter.ai/"
    echo "   - DATABASE_URL: Your PostgreSQL connection string"
    echo "   - API_KEY: Generate a random key for extension auth"
    echo ""
    echo "3. Start development servers:"
    echo "   ./scripts/dev.sh"
    echo ""
    echo "4. Or start individual services:"
    echo "   - Backend: cd packages/backend && pnpm dev"
    echo "   - Dashboard: cd packages/dashboard && pnpm dev"
    echo "   - Extension: cd packages/extension && pnpm dev"
    echo ""
    echo "5. Services will be available at:"
    echo "   📡 Backend API: http://localhost:3000"
    echo "   🎨 Dashboard: http://localhost:5173"
    echo "   🔌 Extension: Load in Chrome from packages/extension/dist"
    echo ""
    echo "📚 Documentation:"
    echo "   📖 API docs: packages/docs/api.md"
    echo "   📖 Readme: packages/docs/README.md"
    echo ""
}

# Main execution
main() {
    print_header "🚀 MindGit Setup Script"
    
    # Check if running from root
    check_directory
    
    # Run setup steps
    check_node
    install_pnpm
    install_dependencies
    setup_env_files
    build_shared
    generate_prisma
    setup_database
    seed_database
    
    # Print next steps
    print_next_steps
}

# Run main function
main