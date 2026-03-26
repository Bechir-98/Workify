"""
Sample data for Workify gig marketplace.
Run this script to populate your database with test gigs.
"""

from datetime import datetime
from bson import ObjectId
from app import create_app
from app.models.gig_model import GigModel

# Sample gig data
sample_gigs = [
    {
        "title": "Professional Logo Design",
        "description": "I will create a modern, professional logo for your business. Includes 3 concepts, unlimited revisions, and all file formats.",
        "category": "Design",
        "price": 50.0,
        "location": "Remote",
        "rating": 4.8,
        "delivery": "3 days",
        "image": "https://images.unsplash.com/photo-1626785774625-0b1c2c5b7c1e?w=400",
        "freelancer_id": "507f1f77bcf86cd799439011",  # Sample ObjectId
        "freelancer_name": "Sarah Johnson",
        "freelancer_avatar": "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100",
        "tags": ["logo", "branding", "graphic design"],
        "status": "active",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "views": 45,
        "orders": 12
    },
    {
        "title": "Website Development with React",
        "description": "Full-stack website development using React, Node.js, and MongoDB. Responsive design, SEO optimized, and fast loading.",
        "category": "Development",
        "price": 500.0,
        "location": "Remote",
        "rating": 4.9,
        "delivery": "7 days",
        "image": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400",
        "freelancer_id": "507f1f77bcf86cd799439012",
        "freelancer_name": "Mike Chen",
        "freelancer_avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
        "tags": ["react", "nodejs", "mongodb", "fullstack"],
        "status": "active",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "views": 78,
        "orders": 8
    },
    {
        "title": "SEO Content Writing - 1000 words",
        "description": "Professional SEO-optimized content writing. Keyword research included. Perfect for blogs, websites, and marketing materials.",
        "category": "Writing",
        "price": 30.0,
        "location": "Remote",
        "rating": 4.7,
        "delivery": "2 days",
        "image": "https://images.unsplash.com/photo-1456324504439-367cee3b3c32?w=400",
        "freelancer_id": "507f1f77bcf86cd799439013",
        "freelancer_name": "Emma Davis",
        "freelancer_avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
        "tags": ["seo", "content writing", "blogging"],
        "status": "active",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "views": 32,
        "orders": 15
    },
    {
        "title": "Social Media Marketing Package",
        "description": "Complete social media marketing strategy including content creation, posting schedule, and growth tactics for Instagram and Facebook.",
        "category": "Marketing",
        "price": 200.0,
        "location": "Remote",
        "rating": 4.6,
        "delivery": "5 days",
        "image": "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400",
        "freelancer_id": "507f1f77bcf86cd799439014",
        "freelancer_name": "Alex Rodriguez",
        "freelancer_avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100",
        "tags": ["social media", "marketing", "instagram", "facebook"],
        "status": "active",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "views": 67,
        "orders": 6
    },
    {
        "title": "Professional Video Editing",
        "description": "High-quality video editing for YouTube, commercials, or personal projects. Includes color grading, sound design, and effects.",
        "category": "Video",
        "price": 100.0,
        "location": "Remote",
        "rating": 4.8,
        "delivery": "4 days",
        "image": "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400",
        "freelancer_id": "507f1f77bcf86cd799439015",
        "freelancer_name": "Lisa Park",
        "freelancer_avatar": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100",
        "tags": ["video editing", "premiere", "after effects"],
        "status": "active",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "views": 89,
        "orders": 10
    },
    {
        "title": "Mobile App UI/UX Design",
        "description": "Beautiful and user-friendly mobile app design. Includes wireframes, mockups, and interactive prototypes.",
        "category": "Design",
        "price": 300.0,
        "location": "Remote",
        "rating": 4.9,
        "delivery": "6 days",
        "image": "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400",
        "freelancer_id": "507f1f77bcf86cd799439016",
        "freelancer_name": "David Kim",
        "freelancer_avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
        "tags": ["ui/ux", "mobile design", "figma", "prototyping"],
        "status": "active",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "views": 54,
        "orders": 7
    }
]

def insert_sample_data():
    """Insert sample gigs into the database."""
    app = create_app()

    with app.app_context():
        try:
            # Clear existing data (optional)
            # GigModel._collection().delete_many({})

            # Insert sample gigs
            for gig_data in sample_gigs:
                # Generate new ObjectId for each gig
                gig_data["_id"] = ObjectId()
                GigModel._collection().insert_one(gig_data)
                print(f"✓ Inserted gig: {gig_data['title']}")

            print(f"\n✅ Successfully inserted {len(sample_gigs)} sample gigs!")
            print("You can now test your API endpoints with real data.")

        except Exception as e:
            print(f"❌ Error inserting sample data: {str(e)}")

if __name__ == "__main__":
    insert_sample_data()