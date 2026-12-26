from decimal import Decimal, InvalidOperation
from datetime import datetime, timezone
import os
import uuid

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




def ensure_default_branches():
    """Create the four known Sundaram branches only when the DB has none."""
    existing = Branch.query.filter_by(is_active=True).order_by(Branch.id).all()
    if existing:
        return existing

    defaults = [
        ("Aranthangi Court Branch", "Near Aranthangi Court, Kattumavadi - Aranthangi Rd, Aranthangi, Tamil Nadu 614616"),
        ("Peravurani Road Branch", "Peravurani - Aranthangi Rd, Aranthangi, Tamil Nadu 614616"),
        ("Agni Bazar Branch", "Fathima Kalandar Complex, Agni Bazar, 93, Big Bazaar St, opposite Indane Gas, Aranthangi, Tamil Nadu 614616"),
        ("Sri Bharathi Maligai Branch", "Sri Bharathi Maligai, Aranthangi, Tamil Nadu 614616"),
    ]
    branches = [Branch(name=name, address=address, is_active=True) for name, address in defaults]
    db.session.add_all(branches)
    db.session.flush()
    return branches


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
# OWNER: LIST PRODUCTS FOR ADMIN
# --------------------------------------------------

@api.get("/admin/products")
@jwt_required()
def list_admin_products():
    if not require_owner():
        return jsonify({"error": "Owner permission required"}), 403

    rows = (
        db.session.query(Product)
        .filter(Product.is_active.is_(True))
        .order_by(Product.created_at.desc())
        .all()
    )
    result = []
    for product in rows:
        entries = sorted(product.branch_entries, key=lambda item: item.branch_id)
        if not entries:
            continue
        entry = entries[0]
        result.append({
            "id": product.id,
            "branch_product_id": entry.id,
            "name": product.name,
            "category": product.category.name if product.category else "",
            "description": product.description or "",
            "price": float(entry.price),
            "image": product.images[0].image_url if product.images else None,
            "image_url": product.images[0].image_url if product.images else None,
            "veg": product.is_veg,
            "available": all(item.is_available for item in entries),
            "branch_ids": [item.branch_id for item in entries],
        })
    return jsonify(result)


# --------------------------------------------------
# OWNER: OPTIONAL PRODUCT IMAGE UPLOAD TO CLOUDFLARE R2
# --------------------------------------------------

@api.post("/admin/product-images")
@jwt_required()
def upload_product_image():
    if not require_owner():
        return jsonify({"error": "Owner permission required"}), 403

    account_id = os.getenv("R2_ACCOUNT_ID", "").strip()
    access_key = os.getenv("R2_ACCESS_KEY_ID", "").strip()
    secret_key = os.getenv("R2_SECRET_ACCESS_KEY", "").strip()
    bucket = os.getenv("R2_BUCKET_NAME", "").strip()
    public_base = os.getenv("R2_PUBLIC_BASE_URL", "").strip().rstrip("/")
    if not all((account_id, access_key, secret_key, bucket, public_base)):
        return jsonify({
            "error": "Image storage is not configured yet. You can save this product without an image, or configure the R2 credentials in Render."
        }), 503

    uploaded = request.files.get("file")
    if uploaded is None or not uploaded.filename:
        return jsonify({"error": "Choose an image file to upload."}), 400

    allowed_types = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
    }
    extension = allowed_types.get(uploaded.mimetype)
    if not extension:
        return jsonify({"error": "Only JPG, PNG and WebP images are supported."}), 400

    try:
        import boto3
        from botocore.config import Config
        client = boto3.client(
            "s3",
            endpoint_url=f"https://{account_id}.r2.cloudflarestorage.com",
            aws_access_key_id=access_key,
            aws_secret_access_key=secret_key,
            region_name="auto",
            config=Config(signature_version="s3v4"),
        )
        key = f"product-images/{uuid.uuid4().hex}.{extension}"
        client.put_object(
            Bucket=bucket,
            Key=key,
            Body=uploaded.stream,
            ContentType=uploaded.mimetype,
            CacheControl="public, max-age=31536000, immutable",
        )
        return jsonify({"image_url": f"{public_base}/{key}", "key": key}), 201
    except Exception:
        return jsonify({"error": "The image could not be uploaded to Cloudflare R2. Check the R2 credentials, bucket and public URL settings."}), 502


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

    requested_branch_ids = data.get("branch_ids")
    if requested_branch_ids is None and data.get("branch_id") is not None:
        requested_branch_ids = [data.get("branch_id")]
    if requested_branch_ids is None:
        target_branches = ensure_default_branches()
    else:
        if not isinstance(requested_branch_ids, list) or not requested_branch_ids:
            return jsonify({"error": "At least one active branch is required"}), 400
        try:
            requested_ids = {int(value) for value in requested_branch_ids}
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid branch selection"}), 400
        target_branches = Branch.query.filter(
            Branch.id.in_(requested_ids), Branch.is_active.is_(True)
        ).all()
        if len(target_branches) != len(requested_ids):
            return jsonify({"error": "One or more selected branches were not found"}), 404

    if not target_branches:
        return jsonify({"error": "Create an active branch before adding products"}), 400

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
    else:
        category.is_active = True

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

    branch_products = [
        BranchProduct(
            branch_id=branch.id,
            product_id=product.id,
            price=price,
            is_available=parse_bool(data.get("is_available"), True),
        )
        for branch in target_branches
    ]
    db.session.add_all(branch_products)
    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"error": "Could not save the product to the database"}), 500

    return jsonify({
        "id": product.id,
        "branch_product_id": branch_products[0].id,
        "branch_ids": [branch.id for branch in target_branches],
        "category": category.name,
        "price": float(price),
        "image_url": image_url or None,
    }), 201


# --------------------------------------------------
# OWNER: UPDATE OR DELETE A PRODUCT
# --------------------------------------------------

@api.patch("/admin/products/<int:product_id>")
@jwt_required()
def update_product(product_id):
    if not require_owner():
        return jsonify({"error": "Owner permission required"}), 403
    product = db.session.get(Product, product_id)
    if not product or not product.is_active:
        return jsonify({"error": "Product not found"}), 404
    data = request.get_json(silent=True) or {}

    if "name" in data:
        name = str(data.get("name", "")).strip()
        if not name or len(name) > 150:
            return jsonify({"error": "Product name is required (maximum 150 characters)"}), 400
        product.name = name
    if "category" in data:
        category_name = str(data.get("category", "")).strip()
        if not category_name:
            return jsonify({"error": "Category is required"}), 400
        category = Category.query.filter(func.lower(Category.name) == category_name.lower()).first()
        if not category:
            category = Category(name=category_name, is_active=True)
            db.session.add(category)
            db.session.flush()
        else:
            category.is_active = True
        product.category_id = category.id
    if "description" in data:
        product.description = str(data.get("description") or "").strip()
    if "is_veg" in data:
        product.is_veg = parse_bool(data.get("is_veg"))
    if "is_active" in data:
        product.is_active = parse_bool(data.get("is_active"))
    if "image_url" in data:
        image_url = str(data.get("image_url") or "").strip()
        if image_url:
            if product.images:
                product.images[0].image_url = image_url
                product.images[0].alt_text = product.name
            else:
                db.session.add(ProductImage(product_id=product.id, image_url=image_url, alt_text=product.name))
        elif parse_bool(data.get("remove_image"), False):
            for image in list(product.images):
                db.session.delete(image)
    availability_key = (
        "available" if "available" in data
        else "is_available" if "is_available" in data
        else None
    )

    if "price" in data or availability_key:
        for entry in product.branch_entries:
            if "price" in data:
                try:
                    price = Decimal(str(data["price"]))
                    if not price.is_finite() or price < 0:
                        raise InvalidOperation()
                    entry.price = price
                except (InvalidOperation, ValueError, TypeError):
                    db.session.rollback()
                    return jsonify({"error": "Price must be a valid non-negative number"}), 400

            if availability_key:
                entry.is_available = parse_bool(data[availability_key])
    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"error": "Could not update the product"}), 500
    return jsonify({"message": "Product updated successfully", "id": product.id})


@api.delete("/admin/products/<int:product_id>")
@jwt_required()
def delete_product(product_id):
    if not require_owner():
        return jsonify({"error": "Owner permission required"}), 403
    product = db.session.get(Product, product_id)
    if not product:
        return jsonify({"error": "Product not found"}), 404
    try:
        db.session.delete(product)
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"error": "Could not delete the product"}), 500
    return jsonify({"message": "Product deleted successfully"})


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
