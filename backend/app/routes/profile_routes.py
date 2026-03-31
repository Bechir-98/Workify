from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required

profile_bp = Blueprint('profile_bp', __name__)

# Mock data - in production, this would come from a database
CATEGORIES = [
    {"id": "web-dev", "name": "Web Development", "icon": "code-slash-outline", "description": "Frontend, backend, and full-stack development"},
    {"id": "mobile", "name": "Mobile Development", "icon": "phone-portrait-outline", "description": "iOS, Android, and cross-platform apps"},
    {"id": "ai-ml", "name": "AI & Machine Learning", "icon": "hardware-chip-outline", "description": "AI models, data science, and ML solutions"},
    {"id": "ui-ux", "name": "UI/UX Design", "icon": "color-palette-outline", "description": "User interface and experience design"},
    {"id": "writing", "name": "Writing & Content", "icon": "document-text-outline", "description": "Content creation, copywriting, and blogging"},
    {"id": "marketing", "name": "Digital Marketing", "icon": "megaphone-outline", "description": "SEO, social media, and marketing strategies"},
    {"id": "data", "name": "Data & Analytics", "icon": "bar-chart-outline", "description": "Data analysis, visualization, and business intelligence"},
    {"id": "devops", "name": "DevOps & Cloud", "icon": "cloud-outline", "description": "Infrastructure, deployment, and cloud services"}
]

SKILLS = [
    # Web Development
    "HTML", "CSS", "JavaScript", "TypeScript", "React", "Angular", "Vue.js", "Next.js",
    "Node.js", "Express.js", "Python", "Django", "Flask", "PHP", "Laravel", "Ruby on Rails",
    "GraphQL", "REST APIs", "MongoDB", "PostgreSQL", "MySQL", "Redis",

    # Mobile Development
    "React Native", "Flutter", "Ionic", "Swift", "Kotlin", "Java", "Objective-C",
    "Xamarin", "Cordova", "Capacitor",

    # AI & ML
    "Python", "TensorFlow", "PyTorch", "Scikit-learn", "Pandas", "NumPy", "Jupyter",
    "Machine Learning", "Deep Learning", "NLP", "Computer Vision", "Data Science",

    # UI/UX Design
    "Figma", "Adobe XD", "Sketch", "InVision", "Photoshop", "Illustrator",
    "Prototyping", "Wireframing", "User Research", "Usability Testing",

    # Writing & Content
    "Content Writing", "Copywriting", "Technical Writing", "Blogging", "SEO Writing",
    "Creative Writing", "Ghostwriting", "Editing", "Proofreading",

    # Digital Marketing
    "SEO", "SEM", "Social Media Marketing", "Google Ads", "Facebook Ads",
    "Content Marketing", "Email Marketing", "Analytics", "Google Analytics",

    # Data & Analytics
    "SQL", "Tableau", "Power BI", "Excel", "R", "Statistics", "Data Visualization",
    "ETL", "Data Warehousing", "Big Data",

    # DevOps & Cloud
    "AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "Jenkins", "GitLab CI",
    "Terraform", "Ansible", "Linux", "Bash", "Monitoring"
]

EDUCATION_DEGREES = [
    {"value": "high_school", "label": "High School Diploma"},
    {"value": "associate", "label": "Associate Degree"},
    {"value": "bachelor", "label": "Bachelor's Degree"},
    {"value": "master", "label": "Master's Degree"},
    {"value": "phd", "label": "PhD/Doctorate"},
    {"value": "certificate", "label": "Professional Certificate"},
    {"value": "other", "label": "Other"}
]

CURRENCIES = [
    {"code": "USD", "symbol": "$", "name": "US Dollar"},
    {"code": "EUR", "symbol": "€", "name": "Euro"},
    {"code": "GBP", "symbol": "£", "name": "British Pound"},
    {"code": "TND", "symbol": "د.ت", "name": "Tunisian Dinar"},
    {"code": "CAD", "symbol": "C$", "name": "Canadian Dollar"},
    {"code": "AUD", "symbol": "A$", "name": "Australian Dollar"}
]

@profile_bp.route('/categories', methods=['GET'])
def get_categories():
    """Get all available categories for freelancers"""
    return jsonify({"categories": CATEGORIES})

@profile_bp.route('/skills', methods=['GET'])
def get_skills():
    """Get all available skills"""
    return jsonify({"skills": SKILLS})

@profile_bp.route('/education-degrees', methods=['GET'])
def get_education_degrees():
    """Get available education degree options"""
    return jsonify({"degrees": EDUCATION_DEGREES})

@profile_bp.route('/currencies', methods=['GET'])
def get_currencies():
    """Get available currency options"""
    return jsonify({"currencies": CURRENCIES})

@profile_bp.route('/skills/search', methods=['GET'])
def search_skills():
    """Search skills with optional category filter"""
    query = request.args.get('q', '').lower()
    category = request.args.get('category', '').lower()

    filtered_skills = SKILLS

    if query:
        filtered_skills = [skill for skill in filtered_skills if query in skill.lower()]

    if category:
        # Filter skills by category (simplified logic)
        category_skill_map = {
            "web-dev": ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Angular", "Vue.js", "Next.js", "Node.js", "Express.js", "Python", "Django", "Flask", "PHP", "Laravel", "Ruby on Rails", "GraphQL", "REST APIs", "MongoDB", "PostgreSQL", "MySQL", "Redis"],
            "mobile": ["React Native", "Flutter", "Ionic", "Swift", "Kotlin", "Java", "Objective-C", "Xamarin", "Cordova", "Capacitor"],
            "ai-ml": ["Python", "TensorFlow", "PyTorch", "Scikit-learn", "Pandas", "NumPy", "Jupyter", "Machine Learning", "Deep Learning", "NLP", "Computer Vision", "Data Science"],
            "ui-ux": ["Figma", "Adobe XD", "Sketch", "InVision", "Photoshop", "Illustrator", "Prototyping", "Wireframing", "User Research", "Usability Testing"],
            "writing": ["Content Writing", "Copywriting", "Technical Writing", "Blogging", "SEO Writing", "Creative Writing", "Ghostwriting", "Editing", "Proofreading"],
            "marketing": ["SEO", "SEM", "Social Media Marketing", "Google Ads", "Facebook Ads", "Content Marketing", "Email Marketing", "Analytics", "Google Analytics"],
            "data": ["SQL", "Tableau", "Power BI", "Excel", "R", "Statistics", "Data Visualization", "ETL", "Data Warehousing", "Big Data"],
            "devops": ["AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "Jenkins", "GitLab CI", "Terraform", "Ansible", "Linux", "Bash", "Monitoring"]
        }
        if category in category_skill_map:
            filtered_skills = [skill for skill in filtered_skills if skill in category_skill_map[category]]

    return jsonify({"skills": filtered_skills[:50]})  # Limit results