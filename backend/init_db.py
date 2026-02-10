"""
Database initialization script.
Run this to create tables and seed initial data.
"""
import sys
sys.path.insert(0, '/Users/dharunkamisetty/Desktop/01_Active/campus-event-management')

from backend.database import engine, Base, SessionLocal
from backend.models import User, Venue

def init_db():
    """Initialize database tables"""
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✓ Tables created successfully")
    
    # Seed initial admin user (optional)
    db = SessionLocal()
    try:
        admin_exists = db.query(User).filter(User.role == "admin").first()
        if not admin_exists:
            print("No admin user found. You can create one via Google OAuth and manually update the role in the database.")
        
        # Seed initial venues
        venue_count = db.query(Venue).count()
        if venue_count == 0:
            print("Seeding initial venues...")
            venues = [
                Venue(
                    name="Main Auditorium",
                    capacity=500,
                    location="Block A, Ground Floor",
                    logistics='{"projector": true, "sound_system": true, "ac": true}'
                ),
                Venue(
                    name="Seminar Hall 1",
                    capacity=100,
                    location="Block B, 2nd Floor",
                    logistics='{"projector": true, "whiteboard": true, "ac": true}'
                ),
                Venue(
                    name="Conference Room",
                    capacity=50,
                    location="Admin Block, 3rd Floor",
                    logistics='{"projector": true, "video_conferencing": true, "ac": true}'
                ),
            ]
            db.add_all(venues)
            db.commit()
            print(f"✓ Seeded {len(venues)} venues")
        else:
            print(f"✓ Database already has {venue_count} venues")
            
    finally:
        db.close()
    
    print("\n✅ Database initialization complete!")


if __name__ == "__main__":
    init_db()
