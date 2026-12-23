import os
import os
from app import create_app, db
from app.models import AdminUser

# Run only after setting OWNER_USERNAME and OWNER_PASSWORD in your environment.
app = create_app()
with app.app_context():
    username = os.environ.get("OWNER_USERNAME")
    password = os.environ.get("OWNER_PASSWORD")
    if not username or not password or len(password) < 12:
        raise SystemExit("Set OWNER_USERNAME and OWNER_PASSWORD (at least 12 characters).")
    if AdminUser.query.filter_by(username=username).first():
        raise SystemExit("That username already exists.")
    owner = AdminUser(username=username, role="owner")
    owner.set_password(password)
    db.session.add(owner)
    db.session.commit()
    print("Owner account created.")
