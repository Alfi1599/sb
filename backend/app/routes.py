from decimal import Decimal, InvalidOperation
from datetime import datetime, timezone

from flask import Blueprint, jsonify, request
from flask_jwt_extended import create_access_token, jwt_required, get_jwt, get_jwt_identity
from sqlalchemy import func

from . import db
from .models import (
    Branch,
    Category,
    Product,
    ProductImage,
    BranchProduct,
    AdminUser,
    Review,
    Enquiry,
    AnalyticsEvent,
    SiteSetting,
)

api = Blueprint("api", __name__)


def parse_bool(value, default=False):
    if value is None:
        return default
    if isinstance(value, bool):
        return value
    if isinstance(value, str):
        return value.strip().lower() in {"true", "1", "yes", "on"}
    return bool(value)


def branch_json(branch):
    return {
        "id": branch.id,
        "name": branch.name,
        "address": branch.address,
        "phone": branch.phone,
        "whatsapp_number": branch.whatsapp_number,
        "opening_hours": branch.opening_hours,
        "maps_url": branch.maps_url,
        "is_active": branch.is_active,
    }


def product_json(branch_product, product):
    image = product.images[0].image_url if product.images else None
    category_name = product.category.name if product.category else ""

    return {
        "id": product.id,
        "branch_product_id": branch_product.id,
        "name": product.name,
        "category": category_name,
        "description": product.description or "",
        "image_url": image,
        "image": image,
        "is_veg": product.is_veg,
        "veg": product.is_veg,
        "price": float(branch_product.price),
        "is_available": branch_product.is_available,
        "available": branch_product.is_available,
    }


# --------------------------------------------------
# PUBLIC BRANCHES
# --------------------------------------------------

@api.get("/branches")
def list_branches():
    branches = (
        Branch.query
        .filter_by(is_active=True)
        .order_by(Branch.name)
        .all()
    )
    return jsonify([branch_json(branch) for branch in branches])


# --------------------------------------------------
# PUBLIC BRANCH MENU
# --------------------------------------------------

@api.get("/menu")
def list_menu():
    branch_id = request.args.get("branch_id", type=int)

    if not branch_id:
        return jsonify({"error": "branch_id is required"}), 400

    branch = db.session.get(Branch, branch_id)

    if not branch or not branch.is_active:
        return jsonify({"error": "Branch not found"}), 404

    rows = (
        db.session.query(BranchProduct, Product)
        .join(Product, Product.id == BranchProduct.product_id)
        .join(Category, Category.id == Product.category_id)
        .filter(
            BranchProduct.branch_id == branch_id,
            Product.is_active.is_(True),
            Category.is_active.is_(True),
        )
        .order_by(Category.display_order, Product.name)
        .all()
    )

    return jsonify([
        product_json(branch_product, product)
        for branch_product, product in rows
    ])


# --------------------------------------------------
# CUSTOMER REVIEWS
# --------------------------------------------------

@api.post("/reviews")
def submit_review():
    data = request.get_json(silent=True) or {}

    name = str(data.get("customer_name", "")).strip()
    comment = str(data.get("comment", "")).strip()

    try:
        rating = int(data.get("rating", 0))
    except (TypeError, ValueError):
        rating = 0

    branch_id = data.get("branch_id")

    if (
        not name
        or not comment
        or len(name) > 100
        or len(comment) > 1000
        or rating not in range(1, 6)
    ):
        return jsonify({
            "error": "Enter a name, a comment (max 1000 characters), "
                     "and a rating from 1 to 5."
        }), 400

    if branch_id is not None:
        try:
            branch_id = int(branch_id)
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid branch"}), 400

        if not db.session.get(Branch, branch_id):
            return jsonify({"error": "Invalid branch"}), 400

    review = Review(
        customer_name=name,
        comment=comment,
        rating=rating,
        branch_id=branch_id,
        status="pending",
    )

    db.session.add(review)
    db.session.commit()

    return jsonify({
        "message": "Thank you. Your review will appear after approval."
    }), 201


@api.get("/reviews")
def approved_reviews():
    reviews = (
        Review.query
        .filter_by(status="approved")
        .order_by(Review.created_at.desc())
        .limit(50)
        .all()
    )

    return jsonify([
        {
            "id": review.id,
            "customer_name": review.customer_name,
            "rating": review.rating,
            "comment": review.comment,
            "branch_id": review.branch_id,
        }
        for review in reviews
    ])


# --------------------------------------------------
# CUSTOMER ENQUIRIES
# --------------------------------------------------

@api.post("/enquiries")
def create_enquiry():
    data = request.get_json(silent=True) or {}

    message = str(data.get("message", "")).strip()
    name = str(data.get("customer_name", "")).strip() or None
    phone = str(data.get("phone", "")).strip() or None
    branch_id = data.get("branch_id")

    if not message or len(message) > 1500:
        return jsonify({
            "error": "Message is required (max 1500 characters)."
        }), 400

    if branch_id is not None:
        try:
            branch_id = int(branch_id)
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid branch"}), 400

        if not db.session.get(Branch, branch_id):
            return jsonify({"error": "Invalid branch"}), 400

    enquiry = Enquiry(
        customer_name=name,
        phone=phone,
        branch_id=branch_id,
        message=message,
    )

    db.session.add(enquiry)
    db.session.commit()

    return jsonify({"message": "Enquiry received."}), 201


# --------------------------------------------------
# PUBLIC ANALYTICS EVENTS
# --------------------------------------------------

@api.post("/analytics/events")
def record_event():
    data = request.get_json(silent=True) or {}

    allowed_events = {
        "page_view",
        "branch_view",
        "product_view",
        "whatsapp_click",
    }

    event_name = data.get("event_name")

    if event_name not in allowed_events:
        return jsonify({"error": "Unsupported event"}), 400

    branch_id = data.get("branch_id")
    product_id = data.get("product_id")

    if branch_id is not None:
        try:
            branch_id = int(branch_id)
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid branch"}), 400

        if not db.session.get(Branch, branch_id):
            return jsonify({"error": "Invalid branch"}), 400

    if product_id is not None:
        try:
            product_id = int(product_id)
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid product"}), 400

        if not db.session.get(Product, product_id):
            return jsonify({"error": "Invalid product"}), 400

    event = AnalyticsEvent(
        event_name=event_name,
        branch_id=branch_id,
        product_id=product_id,
    )

    db.session.add(event)
    db.session.commit()

    return jsonify({"message": "Recorded"}), 201


# --------------------------------------------------
# ADMIN LOGIN
# --------------------------------------------------

@api.post("/admin/login")
def admin_login():
    data = request.get_json(silent=True) or {}

    username = str(data.get("username", "")).strip()
    password = str(data.get("password", ""))

    user = AdminUser.query.filter_by(
        username=username,
        is_active=True,
    ).first()

    if not user or not user.check_password(password):
        return jsonify({"error": "Invalid username or password"}), 401

    branch_ids = [
        assignment.branch_id
        for assignment in user.branch_assignments
    ]

    token = create_access_token(
        identity=str(user.id),
        additional_claims={
            "role": user.role,
            "branch_ids": branch_ids,
        },
    )

    user.last_login_at = datetime.now(timezone.utc)
    db.session.commit()

    return jsonify({
        "access_token": token,
        "role": user.role,
        "branch_ids": branch_ids,
    })


# --------------------------------------------------
# ADMIN: CHANGE OWN PASSWORD
# --------------------------------------------------

@api.post("/admin/change-password")
@jwt_required()
def admin_change_password():
    identity = get_jwt_identity()

    try:
        user_id = int(identity)
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid authentication identity"}), 401

    user = AdminUser.query.filter_by(
        id=user_id,
        is_active=True
    ).first()

    if not user:
        return jsonify({"error": "Active admin account not found"}), 404

    data = request.get_json(silent=True) or {}
    current_password = data.get("current_password")
    new_password = data.get("new_password")

    if not isinstance(current_password, str) or not isinstance(new_password, str):
        return jsonify({"error": "Both passwords are required"}), 400

    if not current_password or not new_password:
        return jsonify({"error": "Both passwords are required"}), 400

    if len(new_password) < 12:
        return jsonify({"error": "New password must contain at least 12 characters"}), 400

    if len(new_password) > 128:
        return jsonify({"error": "New password must not exceed 128 characters"}), 400

    if current_password == new_password:
        return jsonify({"error": "New password must differ from current password"}), 400

    if not user.check_password(current_password):
        return jsonify({"error": "Current password is incorrect"}), 401

    try:
        user.set_password(new_password)
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"error": "Could not update password"}), 500

    return jsonify({"message": "Password changed successfully"}), 200


def require_owner():
    return get_jwt().get("role") == "owner"


# --------------------------------------------------
# PUBLIC: READ WEBSITE SETTINGS
# --------------------------------------------------

@api.get("/site-settings")
def get_site_settings():
    setting = db.session.get(SiteSetting, 1)

    if setting is None:
        return jsonify({
            "announcement_en": "",
            "announcement_ta": "",
            "announcement_enabled": False,
        })

    return jsonify({
        "announcement_en": setting.announcement_en,
        "announcement_ta": setting.announcement_ta,
        "announcement_enabled": setting.announcement_enabled,
        "updated_at": setting.updated_at.isoformat() if setting.updated_at else None,
    })


# --------------------------------------------------
# OWNER: UPDATE WEBSITE ANNOUNCEMENT
# --------------------------------------------------

@api.put("/admin/site-settings")
@jwt_required()
def update_site_settings():
    if not require_owner():
        return jsonify({"error": "Owner permission required"}), 403

    data = request.get_json(silent=True) or {}

    announcement_en = data.get("announcement_en")
    announcement_ta = data.get("announcement_ta")
    announcement_enabled = data.get("announcement_enabled")

    if not isinstance(announcement_en, str) or not isinstance(announcement_ta, str):
        return jsonify({"error": "English and Tamil announcements must be text"}), 400

    if len(announcement_en) > 1000 or len(announcement_ta) > 1000:
        return jsonify({"error": "Each announcement must be 1000 characters or fewer"}), 400

    if not isinstance(announcement_enabled, bool):
        return jsonify({"error": "Announcement enabled status must be true or false"}), 400

    try:
        admin_id = int(get_jwt_identity())
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid admin identity"}), 401

    setting = db.session.get(SiteSetting, 1)

    if setting is None:
        setting = SiteSetting(id=1)
        db.session.add(setting)

    setting.announcement_en = announcement_en.strip()
    setting.announcement_ta = announcement_ta.strip()
    setting.announcement_enabled = announcement_enabled
    setting.updated_by = admin_id

    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"error": "Could not save announcement settings"}), 500

    return jsonify({
        "message": "Announcement settings saved successfully",
        "announcement_en": setting.announcement_en,
        "announcement_ta": setting.announcement_ta,
        "announcement_enabled": setting.announcement_enabled,
    }), 200



# --------------------------------------------------
# OWNER: CREATE BRANCH
# --------------------------------------------------

@api.post("/admin/branches")
@jwt_required()
def create_branch():
    if not require_owner():
        return jsonify({"error": "Owner permission required"}), 403

    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    address = str(data.get("address", "")).strip()

    if not name or not address:
        return jsonify({
            "error": "Branch name and address are required"
        }), 400

    branch = Branch(
        name=name,
        address=address,
        phone=data.get("phone"),
        whatsapp_number=data.get("whatsapp_number"),
        opening_hours=data.get("opening_hours"),
        maps_url=data.get("maps_url"),
    )

    db.session.add(branch)
    db.session.commit()

    return jsonify(branch_json(branch)), 201


# --------------------------------------------------
# OWNER: CREATE PRODUCT AND BRANCH PRICE
# --------------------------------------------------

@api.post("/admin/products")
@jwt_required()
def create_product():
    if not require_owner():
        return jsonify({"error": "Owner permission required"}), 403

    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    category_name = str(data.get("category", "")).strip()

    if not name or not category_name:
        return jsonify({
            "error": "Product name and category are required"
        }), 400

    try:
        branch_id = int(data.get("branch_id"))
    except (TypeError, ValueError):
        return jsonify({"error": "A valid branch_id is required"}), 400

    branch = db.session.get(Branch, branch_id)

    if not branch or not branch.is_active:
        return jsonify({"error": "Branch not found"}), 404

    try:
        price = Decimal(str(data.get("price")))

        if not price.is_finite() or price < 0:
            raise InvalidOperation()

    except (InvalidOperation, ValueError, TypeError):
        return jsonify({
            "error": "Price must be a valid non-negative number"
        }), 400

    category = Category.query.filter(
        func.lower(Category.name) == category_name.lower()
    ).first()

    if not category:
        category = Category(
            name=category_name,
            is_active=True,
        )
        db.session.add(category)
        db.session.flush()

    product = Product(
        name=name,
        category_id=category.id,
        description=str(data.get("description", "")).strip(),
        is_veg=parse_bool(data.get("is_veg"), True),
        is_active=True,
    )

    db.session.add(product)
    db.session.flush()

    image_url = str(data.get("image_url", "")).strip()

    if image_url:
        image = ProductImage(
            product_id=product.id,
            image_url=image_url,
            alt_text=name,
            display_order=0,
        )
        db.session.add(image)

    branch_product = BranchProduct(
        branch_id=branch.id,
        product_id=product.id,
        price=price,
        is_available=parse_bool(data.get("is_available"), True),
    )

    db.session.add(branch_product)
    db.session.commit()

    return jsonify({
        "id": product.id,
        "branch_product_id": branch_product.id,
        "branch_id": branch.id,
        "category": category.name,
        "price": float(price),
    }), 201


# --------------------------------------------------
# OWNER / ASSIGNED MANAGER: UPDATE BRANCH MENU
# --------------------------------------------------

@api.patch("/admin/branch-products/<int:entry_id>")
@jwt_required()
def update_branch_product(entry_id):
    claims = get_jwt()
    role = claims.get("role")

    if role not in {"owner", "manager"}:
        return jsonify({"error": "Permission denied"}), 403

    entry = db.session.get(BranchProduct, entry_id)

    if not entry:
        return jsonify({"error": "Menu entry not found"}), 404

    assigned_branch_ids = claims.get("branch_ids", [])

    if role == "manager" and entry.branch_id not in assigned_branch_ids:
        return jsonify({
            "error": "You can only manage your assigned branches"
        }), 403

    data = request.get_json(silent=True) or {}

    if "price" in data:
        try:
            price = Decimal(str(data["price"]))

            if not price.is_finite() or price < 0:
                raise InvalidOperation()

            entry.price = price

        except (InvalidOperation, ValueError, TypeError):
            return jsonify({"error": "Invalid price"}), 400

    if "is_available" in data:
        entry.is_available = parse_bool(data["is_available"])

    db.session.commit()

    return jsonify({
        "message": "Branch menu updated",
        "branch_product_id": entry.id,
        "price": float(entry.price),
        "is_available": entry.is_available,
    })


# --------------------------------------------------
# OWNER: ANALYTICS
# --------------------------------------------------

@api.get("/admin/analytics")
@jwt_required()
def admin_analytics():
    if not require_owner():
        return jsonify({"error": "Owner permission required"}), 403

    rows = (
        db.session.query(
            AnalyticsEvent.event_name,
            func.count(AnalyticsEvent.id),
        )
        .group_by(AnalyticsEvent.event_name)
        .all()
    )

    return jsonify({
        name: count
        for name, count in rows
    })
