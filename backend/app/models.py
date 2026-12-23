
from datetime import datetime, timezone
from werkzeug.security import generate_password_hash, check_password_hash
from sqlalchemy import CheckConstraint, UniqueConstraint, Index
from . import db


def utc_now():
    return datetime.now(timezone.utc)


# --------------------------------------------------
# BRANCHES
# --------------------------------------------------

class Branch(db.Model):
    __tablename__ = "branches"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    address = db.Column(db.String(300), nullable=False)
    phone = db.Column(db.String(30))
    whatsapp_number = db.Column(db.String(20))
    opening_hours = db.Column(db.String(120))
    maps_url = db.Column(db.String(500))
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False,
                           default=utc_now)

    products = db.relationship(
        "BranchProduct", back_populates="branch",
        cascade="all, delete-orphan"
    )
    manager_assignments = db.relationship(
        "AdminBranchAssignment", back_populates="branch",
        cascade="all, delete-orphan"
    )


# --------------------------------------------------
# PRODUCTION CENTRES
# --------------------------------------------------

class ProductionCenter(db.Model):
    __tablename__ = "production_centers"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    address = db.Column(db.String(300))
    phone = db.Column(db.String(30))
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False,
                           default=utc_now)

    stock_notifications = db.relationship(
        "StockNotification", back_populates="production_center"
    )


# --------------------------------------------------
# CATEGORIES
# --------------------------------------------------

class Category(db.Model):
    __tablename__ = "categories"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    description = db.Column(db.String(500))
    image_url = db.Column(db.String(1000))
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    display_order = db.Column(db.Integer, nullable=False, default=0)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False,
                           default=utc_now)

    products = db.relationship("Product", back_populates="category")


# --------------------------------------------------
# PRODUCTS
# --------------------------------------------------

class Product(db.Model):
    __tablename__ = "products"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    category_id = db.Column(
        db.Integer, db.ForeignKey("categories.id"), nullable=False
    )
    description = db.Column(db.Text)
    is_veg = db.Column(db.Boolean, nullable=False, default=True)
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False,
                           default=utc_now)
    updated_at = db.Column(db.DateTime(timezone=True),
                           nullable=False, default=utc_now,
                           onupdate=utc_now)

    category = db.relationship("Category", back_populates="products")
    images = db.relationship(
        "ProductImage", back_populates="product",
        cascade="all, delete-orphan",
        order_by="ProductImage.display_order"
    )
    branch_entries = db.relationship(
        "BranchProduct", back_populates="product",
        cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("ix_products_name", "name"),
        Index("ix_products_category_active", "category_id", "is_active"),
    )


class ProductImage(db.Model):
    __tablename__ = "product_images"

    id = db.Column(db.Integer, primary_key=True)
    product_id = db.Column(
        db.Integer, db.ForeignKey("products.id", ondelete="CASCADE"),
        nullable=False
    )
    image_url = db.Column(db.String(1000), nullable=False)
    alt_text = db.Column(db.String(200))
    display_order = db.Column(db.Integer, nullable=False, default=0)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False,
                           default=utc_now)

    product = db.relationship("Product", back_populates="images")


# --------------------------------------------------
# BRANCH-SPECIFIC PRODUCT, PRICE AND STOCK
# --------------------------------------------------

class BranchProduct(db.Model):
    __tablename__ = "branch_products"

    id = db.Column(db.Integer, primary_key=True)

    branch_id = db.Column(
        db.Integer, db.ForeignKey("branches.id", ondelete="CASCADE"),
        nullable=False
    )
    product_id = db.Column(
        db.Integer, db.ForeignKey("products.id", ondelete="CASCADE"),
        nullable=False
    )

    price = db.Column(db.Numeric(10, 2), nullable=False)

    discount_price = db.Column(db.Numeric(10, 2))
    discount_start_at = db.Column(db.DateTime(timezone=True))
    discount_end_at = db.Column(db.DateTime(timezone=True))

    # Owner-configured maximum discount managers can apply.
    manager_discount_limit_percent = db.Column(
        db.Numeric(5, 2), nullable=False, default=0
    )

    is_available = db.Column(db.Boolean, nullable=False, default=True)

    # Supports pieces, kg, packets, etc.
    stock_quantity = db.Column(db.Numeric(10, 3))
    stock_unit = db.Column(db.String(20), default="piece")
    low_stock_threshold = db.Column(db.Numeric(10, 3))

    branch = db.relationship("Branch", back_populates="products")
    product = db.relationship("Product", back_populates="branch_entries")

    __table_args__ = (
        UniqueConstraint("branch_id", "product_id",
                         name="uq_branch_product"),
        CheckConstraint("price >= 0", name="ck_branch_price_nonnegative"),
        CheckConstraint(
            "discount_price IS NULL OR "
            "(discount_price >= 0 AND discount_price < price)",
            name="ck_discount_price_valid"
        ),
        CheckConstraint(
            "manager_discount_limit_percent >= 0 AND "
            "manager_discount_limit_percent <= 100",
            name="ck_manager_discount_limit"
        ),
        Index("ix_branch_products_branch_available",
              "branch_id", "is_available"),
        Index("ix_branch_products_product", "product_id"),
    )


# --------------------------------------------------
# ADMIN ACCOUNTS
# --------------------------------------------------

class AdminUser(db.Model):
    __tablename__ = "admin_users"

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)

    # owner, manager, production
    role = db.Column(db.String(20), nullable=False, default="manager")

    production_center_id = db.Column(
        db.Integer,
        db.ForeignKey("production_centers.id"),
        nullable=True
    )

    is_active = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False,
                           default=utc_now)
    last_login_at = db.Column(db.DateTime(timezone=True))

    production_center = db.relationship("ProductionCenter")

    branch_assignments = db.relationship(
        "AdminBranchAssignment", back_populates="admin",
        cascade="all, delete-orphan"
    )

    __table_args__ = (
        CheckConstraint(
            "role IN ('owner', 'manager', 'production')",
            name="ck_admin_role"
        ),
    )

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)


class AdminBranchAssignment(db.Model):
    __tablename__ = "admin_branch_assignments"

    id = db.Column(db.Integer, primary_key=True)

    admin_id = db.Column(
        db.Integer, db.ForeignKey("admin_users.id", ondelete="CASCADE"),
        nullable=False
    )
    branch_id = db.Column(
        db.Integer, db.ForeignKey("branches.id", ondelete="CASCADE"),
        nullable=False
    )

    assigned_at = db.Column(db.DateTime(timezone=True), nullable=False,
                            default=utc_now)

    admin = db.relationship("AdminUser", back_populates="branch_assignments")
    branch = db.relationship("Branch", back_populates="manager_assignments")

    __table_args__ = (
        UniqueConstraint("admin_id", "branch_id",
                         name="uq_admin_branch"),
    )


# --------------------------------------------------
# STOCK NOTIFICATIONS
# --------------------------------------------------

class StockNotification(db.Model):
    __tablename__ = "stock_notifications"

    id = db.Column(db.Integer, primary_key=True)

    branch_id = db.Column(
        db.Integer, db.ForeignKey("branches.id"), nullable=False
    )
    product_id = db.Column(
        db.Integer, db.ForeignKey("products.id"), nullable=False
    )
    production_center_id = db.Column(
        db.Integer, db.ForeignKey("production_centers.id"),
        nullable=False
    )
    created_by_admin_id = db.Column(
        db.Integer, db.ForeignKey("admin_users.id"), nullable=False
    )

    # unavailable, low_stock, manual_request
    notification_type = db.Column(db.String(30), nullable=False)

    requested_quantity = db.Column(db.Numeric(10, 3))
    message = db.Column(db.String(1000))

    # pending, acknowledged, resolved
    status = db.Column(db.String(20), nullable=False, default="pending")

    created_at = db.Column(db.DateTime(timezone=True), nullable=False,
                           default=utc_now)
    acknowledged_at = db.Column(db.DateTime(timezone=True))
    resolved_at = db.Column(db.DateTime(timezone=True))

    branch = db.relationship("Branch")
    product = db.relationship("Product")
    production_center = db.relationship(
        "ProductionCenter", back_populates="stock_notifications"
    )
    created_by = db.relationship("AdminUser")

    __table_args__ = (
        CheckConstraint(
            "notification_type IN "
            "('unavailable', 'low_stock', 'manual_request')",
            name="ck_stock_notification_type"
        ),
        CheckConstraint(
            "status IN ('pending', 'acknowledged', 'resolved')",
            name="ck_stock_notification_status"
        ),
        Index("ix_stock_notifications_status_created",
              "status", "created_at"),
    )


# --------------------------------------------------
# CUSTOMER REVIEWS
# --------------------------------------------------

class Review(db.Model):
    __tablename__ = "reviews"

    id = db.Column(db.Integer, primary_key=True)
    customer_name = db.Column(db.String(100), nullable=False)
    rating = db.Column(db.Integer, nullable=False)
    comment = db.Column(db.String(1000), nullable=False)

    branch_id = db.Column(
        db.Integer, db.ForeignKey("branches.id"), nullable=True
    )

    # pending, approved, rejected
    status = db.Column(db.String(20), nullable=False, default="pending")

    moderated_by_admin_id = db.Column(
        db.Integer, db.ForeignKey("admin_users.id"), nullable=True
    )

    created_at = db.Column(db.DateTime(timezone=True), nullable=False,
                           default=utc_now)

    __table_args__ = (
        CheckConstraint("rating >= 1 AND rating <= 5",
                        name="ck_review_rating"),
        CheckConstraint(
            "status IN ('pending', 'approved', 'rejected')",
            name="ck_review_status"
        ),
        Index("ix_reviews_status_created", "status", "created_at"),
    )


# --------------------------------------------------
# CUSTOMER ENQUIRIES
# --------------------------------------------------

class Enquiry(db.Model):
    __tablename__ = "enquiries"

    id = db.Column(db.Integer, primary_key=True)
    customer_name = db.Column(db.String(100))
    phone = db.Column(db.String(30))
    branch_id = db.Column(
        db.Integer, db.ForeignKey("branches.id"), nullable=True
    )
    message = db.Column(db.String(1500), nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False,
                           default=utc_now)

    __table_args__ = (
        Index("ix_enquiries_created", "created_at"),
    )


# --------------------------------------------------
# WEBSITE ANALYTICS
# --------------------------------------------------

class AnalyticsEvent(db.Model):
    __tablename__ = "analytics_events"

    id = db.Column(db.BigInteger, primary_key=True)
    event_name = db.Column(db.String(80), nullable=False)

    branch_id = db.Column(
        db.Integer, db.ForeignKey("branches.id"), nullable=True
    )
    product_id = db.Column(
        db.Integer, db.ForeignKey("products.id"), nullable=True
    )

    created_at = db.Column(db.DateTime(timezone=True), nullable=False,
                           default=utc_now)

    __table_args__ = (
        Index("ix_analytics_event_created", "event_name", "created_at"),
    )


# --------------------------------------------------
# ADMIN AUDIT LOGS
# --------------------------------------------------

class AdminAuditLog(db.Model):
    __tablename__ = "admin_audit_logs"

    id = db.Column(db.BigInteger, primary_key=True)

    admin_id = db.Column(
        db.Integer, db.ForeignKey("admin_users.id", ondelete="SET NULL"),
        nullable=True
    )

    action = db.Column(db.String(100), nullable=False)
    entity_type = db.Column(db.String(80), nullable=False)
    entity_id = db.Column(db.Integer)

    details = db.Column(db.JSON)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False,
                           default=utc_now)

    admin = db.relationship("AdminUser")

    __table_args__ = (
        Index("ix_audit_admin_created", "admin_id", "created_at"),
    )

# --------------------------------------------------
# PUBLIC WEBSITE SETTINGS
# --------------------------------------------------

class SiteSetting(db.Model):
    __tablename__ = "site_settings"

    # One shared settings record, identified by ID 1.
    id = db.Column(db.Integer, primary_key=True, default=1)

    announcement_en = db.Column(db.Text, nullable=False, default="")
    announcement_ta = db.Column(db.Text, nullable=False, default="")
    announcement_enabled = db.Column(
        db.Boolean, nullable=False, default=False
    )

    updated_by = db.Column(
        db.Integer,
        db.ForeignKey("admin_users.id", ondelete="SET NULL"),
        nullable=True
    )

    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=utc_now,
        onupdate=utc_now
    )

