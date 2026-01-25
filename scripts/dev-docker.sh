#!/bin/bash

# =============================================================================
# Docker-based Local Development Script
# =============================================================================
# Starts a complete development environment using Docker with PostgreSQL.
# This mirrors the production environment for dev/prod parity.
#
# Usage:
#   ./scripts/dev-docker.sh          # Start all services
#   ./scripts/dev-docker.sh down     # Stop all services
#   ./scripts/dev-docker.sh reset    # Reset database and restart
#   ./scripts/dev-docker.sh logs     # View logs
#   ./scripts/dev-docker.sh psql     # Connect to PostgreSQL
# =============================================================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
COMPOSE_FILE="$PROJECT_ROOT/docker-compose.dev.yml"

cd "$PROJECT_ROOT"

case "${1:-up}" in
    up)
        echo "=========================================="
        echo "  Team Dashboard - Docker Development"
        echo "=========================================="
        echo ""
        echo "Starting services with PostgreSQL..."
        echo ""
        docker-compose -f "$COMPOSE_FILE" up --build
        ;;

    down)
        echo "Stopping all services..."
        docker-compose -f "$COMPOSE_FILE" down
        echo "Services stopped."
        ;;

    reset)
        echo "Resetting database..."
        docker-compose -f "$COMPOSE_FILE" down -v
        echo "Volumes removed. Starting fresh..."
        docker-compose -f "$COMPOSE_FILE" up --build
        ;;

    logs)
        docker-compose -f "$COMPOSE_FILE" logs -f "${2:-}"
        ;;

    psql)
        echo "Connecting to PostgreSQL..."
        docker-compose -f "$COMPOSE_FILE" exec postgres psql -U postgres -d manager_dashboard
        ;;

    migrate)
        echo "Running migrations..."
        docker-compose -f "$COMPOSE_FILE" run --rm migrate
        ;;

    seed)
        echo "Seeding database..."
        docker-compose -f "$COMPOSE_FILE" run --rm seed
        ;;

    backend)
        echo "Connecting to backend shell..."
        docker-compose -f "$COMPOSE_FILE" exec backend sh
        ;;

    *)
        echo "Usage: $0 {up|down|reset|logs|psql|migrate|seed|backend}"
        echo ""
        echo "Commands:"
        echo "  up      - Start all services (default)"
        echo "  down    - Stop all services"
        echo "  reset   - Reset database and restart"
        echo "  logs    - View logs (optional: service name)"
        echo "  psql    - Connect to PostgreSQL shell"
        echo "  migrate - Run database migrations"
        echo "  seed    - Seed database with demo data"
        echo "  backend - Open shell in backend container"
        exit 1
        ;;
esac
