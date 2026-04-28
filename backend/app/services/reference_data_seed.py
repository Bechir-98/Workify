"""
Seed data for profile reference endpoints.

These defaults are inserted into MongoDB once (if the collections are empty),
so the app no longer depends on hardcoded lists at runtime.
"""

PROFILE_CATEGORIES = [
    {"id": "web-dev", "name": "Web Development", "icon": "code-slash-outline", "description": "Frontend, backend, and full-stack development"},
    {"id": "mobile", "name": "Mobile Development", "icon": "phone-portrait-outline", "description": "iOS, Android, and cross-platform apps"},
    {"id": "ai-ml", "name": "AI & Machine Learning", "icon": "hardware-chip-outline", "description": "AI models, data science, and ML solutions"},
    {"id": "ui-ux", "name": "UI/UX Design", "icon": "color-palette-outline", "description": "User interface and experience design"},
    {"id": "writing", "name": "Writing & Content", "icon": "document-text-outline", "description": "Content creation, copywriting, and blogging"},
    {"id": "marketing", "name": "Digital Marketing", "icon": "megaphone-outline", "description": "SEO, social media, and marketing strategies"},
    {"id": "data", "name": "Data & Analytics", "icon": "bar-chart-outline", "description": "Data analysis, visualization, and business intelligence"},
    {"id": "devops", "name": "DevOps & Cloud", "icon": "cloud-outline", "description": "Infrastructure, deployment, and cloud services"},
]

# Map category id -> skill names (used for search filtering).
CATEGORY_SKILL_MAP = {
    "web-dev": [
        "HTML", "CSS", "JavaScript", "TypeScript", "React", "Angular", "Vue.js", "Next.js",
        "Node.js", "Express.js", "Python", "Django", "Flask", "PHP", "Laravel", "Ruby on Rails",
        "GraphQL", "REST APIs", "MongoDB", "PostgreSQL", "MySQL", "Redis",
    ],
    "mobile": [
        "React Native", "Flutter", "Ionic", "Swift", "Kotlin", "Java", "Objective-C",
        "Xamarin", "Cordova", "Capacitor",
    ],
    "ai-ml": [
        "Python", "TensorFlow", "PyTorch", "Scikit-learn", "Pandas", "NumPy", "Jupyter",
        "Machine Learning", "Deep Learning", "NLP", "Computer Vision", "Data Science",
    ],
    "ui-ux": [
        "Figma", "Adobe XD", "Sketch", "InVision", "Photoshop", "Illustrator",
        "Prototyping", "Wireframing", "User Research", "Usability Testing",
    ],
    "writing": [
        "Content Writing", "Copywriting", "Technical Writing", "Blogging", "SEO Writing",
        "Creative Writing", "Ghostwriting", "Editing", "Proofreading",
    ],
    "marketing": [
        "SEO", "SEM", "Social Media Marketing", "Google Ads", "Facebook Ads",
        "Content Marketing", "Email Marketing", "Analytics", "Google Analytics",
    ],
    "data": [
        "SQL", "Tableau", "Power BI", "Excel", "R", "Statistics", "Data Visualization",
        "ETL", "Data Warehousing", "Big Data",
    ],
    "devops": [
        "AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "Jenkins", "GitLab CI",
        "Terraform", "Ansible", "Linux", "Bash", "Monitoring",
    ],
}

EDUCATION_DEGREES = [
    {"value": "high_school", "label": "High School Diploma"},
    {"value": "associate", "label": "Associate Degree"},
    {"value": "bachelor", "label": "Bachelor's Degree"},
    {"value": "master", "label": "Master's Degree"},
    {"value": "phd", "label": "PhD/Doctorate"},
    {"value": "certificate", "label": "Professional Certificate"},
    {"value": "other", "label": "Other"},
]

CURRENCIES = [
    {"code": "USD", "symbol": "$", "name": "US Dollar"},
    {"code": "EUR", "symbol": "EUR", "name": "Euro"},
    {"code": "GBP", "symbol": "GBP", "name": "British Pound"},
    {"code": "TND", "symbol": "TND", "name": "Tunisian Dinar"},
    {"code": "CAD", "symbol": "C$", "name": "Canadian Dollar"},
    {"code": "AUD", "symbol": "A$", "name": "Australian Dollar"},
]

