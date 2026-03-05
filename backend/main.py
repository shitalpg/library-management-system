from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel, ConfigDict
from sqlalchemy import create_engine, Column, Integer, String, ForeignKey, DateTime, Text
from sqlalchemy.orm import sessionmaker, declarative_base, relationship, Session
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timedelta
from typing import List, Optional
import bcrypt
import jwt
from jwt.exceptions import InvalidTokenError
from passlib.context import CryptContext
from fastapi.security import OAuth2PasswordBearer

DATABASE_URL = "mysql+pymysql://root:Shital%402301@localhost:3306/library_management"

# JWT Configuration
SECRET_KEY = "library-management-system-2026"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

app = FastAPI(title="Library Management System API")

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Password hashing
import bcrypt
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

# ==================== MODELS ====================

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(255), unique=True, nullable=False)
    email = Column(String(255), unique=True, nullable=True)
    password = Column(String(255), nullable=False)
    role = Column(String(50), default="user")
    full_name = Column(String(255), nullable=True)
    phone = Column(String(20), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    borrow_records = relationship("BorrowRecord", back_populates="user")

class Category(Base):
    __tablename__ = "categories"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    books = relationship("Book", back_populates="category")

class Book(Base):
    __tablename__ = "books"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    author = Column(String(255), nullable=False)
    isbn = Column(String(20), unique=True, nullable=True)
    description = Column(Text, nullable=True)
    published_year = Column(Integer, nullable=True)
    publisher = Column(String(255), nullable=True)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    total_copies = Column(Integer, default=1)
    available_copies = Column(Integer, default=1)
    cover_image = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    category = relationship("Category", back_populates="books")
    borrow_records = relationship("BorrowRecord", back_populates="book")

class BorrowRecord(Base):
    __tablename__ = "borrow_records"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    book_id = Column(Integer, ForeignKey("books.id"), nullable=False)
    borrow_date = Column(DateTime, default=datetime.utcnow)
    due_date = Column(DateTime, nullable=False)
    return_date = Column(DateTime, nullable=True)
    status = Column(String(50), default="borrowed")
    notes = Column(Text, nullable=True)
    
    user = relationship("User", back_populates="borrow_records")
    book = relationship("Book", back_populates="borrow_records")

Base.metadata.create_all(bind=engine)

# ==================== SCHEMAS ====================

class UserCreate(BaseModel):
    username: str
    email: Optional[str] = None
    password: str
    role: str = "user"
    full_name: Optional[str] = None
    phone: Optional[str] = None

class UserUpdate(BaseModel):
    email: Optional[str] = None
    full_name: Optional[str] = None
    phone: Optional[str] = None
    role: Optional[str] = None

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    id: int
    username: str
    email: Optional[str]
    role: str
    full_name: Optional[str]
    phone: Optional[str]
    created_at: datetime

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None

class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    id: int
    name: str
    description: Optional[str]
    created_at: datetime

class BookCreate(BaseModel):
    title: str
    author: str
    isbn: Optional[str] = None
    description: Optional[str] = None
    published_year: Optional[int] = None
    publisher: Optional[str] = None
    category_id: Optional[int] = None
    total_copies: int = 1
    cover_image: Optional[str] = None

class BookUpdate(BaseModel):
    title: Optional[str] = None
    author: Optional[str] = None
    isbn: Optional[str] = None
    description: Optional[str] = None
    published_year: Optional[int] = None
    publisher: Optional[str] = None
    category_id: Optional[int] = None
    total_copies: Optional[int] = None
    available_copies: Optional[int] = None
    cover_image: Optional[str] = None

class BookResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    id: int
    title: str
    author: str
    isbn: Optional[str]
    description: Optional[str]
    published_year: Optional[int]
    publisher: Optional[str]
    category_id: Optional[int]
    total_copies: int
    available_copies: int
    cover_image: Optional[str]
    created_at: datetime
    category: Optional[CategoryResponse] = None

class BorrowRecordCreate(BaseModel):
    book_id: int
    user_id: int
    due_days: int = 14

class BorrowRecordResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    id: int
    user_id: int
    book_id: int
    borrow_date: datetime
    due_date: datetime
    return_date: Optional[datetime]
    status: str
    notes: Optional[str]
    user: Optional[UserResponse] = None
    book: Optional[BookResponse] = None

class LoginRequest(BaseModel):
    username: str
    password: str

# ==================== UTILITY FUNCTIONS ====================

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

def get_password_hash(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# ==================== DEPENDENCIES ====================

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    # More detailed error handling
    if not token:
        raise HTTPException(
            status_code=401,
            detail="Token not provided",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    credentials_exception = HTTPException(
        status_code=401,
        detail="Not authenticated",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except InvalidTokenError as e:
        raise HTTPException(
            status_code=401,
            detail=f"Invalid token: {str(e)}",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user = db.query(User).filter(User.username == username).first()
    if user is None:
        raise credentials_exception
    return user

def get_current_user_optional(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username:
            user = db.query(User).filter(User.username == username).first()
            return user
    except InvalidTokenError:
        pass
    return None

def require_admin(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Access denied. Admin privileges required."
        )
    return current_user

# ==================== AUTH ENDPOINTS ====================

@app.post("/auth/register", response_model=TokenResponse)
def register(user: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.username == user.username).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    if user.email:
        existing_email = db.query(User).filter(User.email == user.email).first()
        if existing_email:
            raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = get_password_hash(user.password)
    
    new_user = User(
        username=user.username,
        email=user.email,
        password=hashed_password,
        role=user.role,
        full_name=user.full_name,
        phone=user.phone
    )
    db.add(new_user)
    try:
        db.commit()
        db.refresh(new_user)
        
        # Create access token
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": new_user.username, "role": new_user.role},
            expires_delta=access_token_expires
        )
        
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": new_user
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/auth/login", response_model=TokenResponse)
def login(credentials: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == credentials.username).first()
    
    if not user or not verify_password(credentials.password, user.password):
        raise HTTPException(
            status_code=401,
            detail="Invalid username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username, "role": user.role},
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

# ==================== USER ENDPOINTS ====================

@app.get("/users", response_model=List[UserResponse])
def get_users(db: Session = Depends(get_db), current_user: User = Depends(get_current_user), skip: int = 0, limit: int = 100):
    users = db.query(User).offset(skip).limit(limit).all()
    return users

@app.get("/users/me", response_model=UserResponse)
def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current logged in user information"""
    return current_user

@app.get("/users/{user_id}", response_model=UserResponse)
def get_user(user_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@app.put("/users/{user_id}")
def update_user(user_id: int, user_update: UserUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Users can only update their own profile (except role), admins can update anyone
    if current_user.id != user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="You can only update your own profile")
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user_update.email:
        user.email = user_update.email
    if user_update.full_name:
        user.full_name = user_update.full_name
    if user_update.phone:
        user.phone = user_update.phone
    # Only admins can change role
    if user_update.role and current_user.role == "admin":
        user.role = user_update.role
    
    db.commit()
    db.refresh(user)
    return {"message": "User updated successfully", "user": user}

@app.delete("/users/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db), current_user: User = Depends(require_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully"}

# ==================== CATEGORY ENDPOINTS ====================

@app.get("/categories", response_model=List[CategoryResponse])
def get_categories(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    categories = db.query(Category).all()
    return categories

@app.post("/categories", response_model=CategoryResponse)
def create_category(category: CategoryCreate, db: Session = Depends(get_db), current_user: User = Depends(require_admin)):
    new_category = Category(name=category.name, description=category.description)
    db.add(new_category)
    db.commit()
    db.refresh(new_category)
    return new_category

@app.put("/categories/{category_id}", response_model=CategoryResponse)
def update_category(category_id: int, category: CategoryCreate, db: Session = Depends(get_db), current_user: User = Depends(require_admin)):
    existing_category = db.query(Category).filter(Category.id == category_id).first()
    if not existing_category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    existing_category.name = category.name
    existing_category.description = category.description
    db.commit()
    db.refresh(existing_category)
    return existing_category

@app.delete("/categories/{category_id}")
def delete_category(category_id: int, db: Session = Depends(get_db), current_user: User = Depends(require_admin)):
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    db.delete(category)
    db.commit()
    return {"message": "Category deleted successfully"}

# ==================== BOOK ENDPOINTS ====================

# GET /books - All authenticated users can view
@app.get("/books", response_model=List[BookResponse])
def get_books(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 100,
    category_id: Optional[int] = None,
    search: Optional[str] = None
):
    query = db.query(Book)
    
    if category_id:
        query = query.filter(Book.category_id == category_id)
    
    if search:
        query = query.filter(
            (Book.title.contains(search)) | 
            (Book.author.contains(search)) |
            (Book.isbn.contains(search))
        )
    
    books = query.offset(skip).limit(limit).all()
    return books

@app.get("/books/{book_id}", response_model=BookResponse)
def get_book(book_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book

# POST /books - Admin only
@app.post("/books", response_model=BookResponse)
def create_book(book: BookCreate, db: Session = Depends(get_db), current_user: User = Depends(require_admin)):
    new_book = Book(
        title=book.title,
        author=book.author,
        isbn=book.isbn,
        description=book.description,
        published_year=book.published_year,
        publisher=book.publisher,
        category_id=book.category_id,
        total_copies=book.total_copies,
        available_copies=book.total_copies,
        cover_image=book.cover_image
    )
    db.add(new_book)
    db.commit()
    db.refresh(new_book)
    return new_book

# PUT /books/:id - Admin only
@app.put("/books/{book_id}", response_model=BookResponse)
def update_book(book_id: int, book_update: BookUpdate, db: Session = Depends(get_db), current_user: User = Depends(require_admin)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    update_data = book_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(book, key, value)
    
    db.commit()
    db.refresh(book)
    return book

# DELETE /books/:id - Admin only
@app.delete("/books/{book_id}")
def delete_book(book_id: int, db: Session = Depends(get_db), current_user: User = Depends(require_admin)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    db.delete(book)
    db.commit()
    return {"message": "Book deleted successfully"}

# PATCH /books/:id/status - Update book status (admin only)
class BookStatusUpdate(BaseModel):
    status: str  # 'available' or 'borrowed'

@app.patch("/books/{book_id}/status", response_model=BookResponse)
def update_book_status(book_id: int, status_update: BookStatusUpdate, db: Session = Depends(get_db), current_user: User = Depends(require_admin)):
    """Update the status of a book (available/borrowed)"""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    # Validate status
    if status_update.status not in ['available', 'borrowed']:
        raise HTTPException(status_code=400, detail="Status must be 'available' or 'borrowed'")
    
    # Update available_copies based on status
    if status_update.status == 'available':
        # When marking as available, we need to check borrowed records
        borrowed_count = db.query(BorrowRecord).filter(
            BorrowRecord.book_id == book_id,
            BorrowRecord.status == 'borrowed'
        ).count()
        book.available_copies = book.total_copies - borrowed_count
    else:
        book.available_copies = 0
    
    db.commit()
    db.refresh(book)
    return book

# ==================== BORROW RECORD ENDPOINTS ====================

@app.get("/borrow-records", response_model=List[BorrowRecordResponse])
def get_borrow_records(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    user_id: Optional[int] = None,
    status: Optional[str] = None
):
    query = db.query(BorrowRecord)
    
    # Regular users can only see their own records
    if current_user.role != "admin":
        query = query.filter(BorrowRecord.user_id == current_user.id)
    elif user_id:
        query = query.filter(BorrowRecord.user_id == user_id)
    
    if status:
        query = query.filter(BorrowRecord.status == status)
    
    records = query.order_by(BorrowRecord.borrow_date.desc()).all()
    return records

@app.post("/borrow", response_model=BorrowRecordResponse)
def borrow_book(record: BorrowRecordCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Only admin can borrow for other users
    if record.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Cannot borrow books for other users")
    
    book = db.query(Book).filter(Book.id == record.book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    if book.available_copies <= 0:
        raise HTTPException(status_code=400, detail="No copies available")
    
    user = db.query(User).filter(User.id == record.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    due_date = datetime.utcnow() + timedelta(days=record.due_days)
    
    new_record = BorrowRecord(
        user_id=record.user_id,
        book_id=record.book_id,
        borrow_date=datetime.utcnow(),
        due_date=due_date,
        status="borrowed"
    )
    
    book.available_copies -= 1
    
    db.add(new_record)
    db.commit()
    db.refresh(new_record)
    return new_record

@app.put("/return/{record_id}", response_model=BorrowRecordResponse)
def return_book(record_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    record = db.query(BorrowRecord).filter(BorrowRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Borrow record not found")
    
    # Only the borrower or admin can return
    if record.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Cannot return book borrowed by another user")
    
    if record.status == "returned":
        raise HTTPException(status_code=400, detail="Book already returned")
    
    book = db.query(Book).filter(Book.id == record.book_id).first()
    
    record.return_date = datetime.utcnow()
    record.status = "returned"
    book.available_copies += 1
    
    db.commit()
    db.refresh(record)
    return record

# ==================== DASHBOARD STATS ====================

@app.get("/stats")
def get_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    total_books = db.query(Book).count()
    total_users = db.query(User).count()
    total_borrowed = db.query(BorrowRecord).filter(BorrowRecord.status == "borrowed").count()
    total_categories = db.query(Category).count()
    
    return {
        "total_books": total_books,
        "total_users": total_users,
        "total_borrowed": total_borrowed,
        "total_categories": total_categories,
        "total_available": total_books - total_borrowed
    }

# ==================== SEED DATA ====================

@app.post("/seed")
def seed_data(db: Session = Depends(get_db)):
    # Create default admin user
    admin_exists = db.query(User).filter(User.username == "admin").first()
    if not admin_exists:
        admin_password = get_password_hash("admin123")
        admin = User(
            username="admin",
            email="admin@library.com",
            password=admin_password,
            role="admin",
            full_name="System Administrator"
        )
        db.add(admin)
    
    # Create default categories
    categories_data = [
        {"name": "Fiction", "description": "Fiction books"},
        {"name": "Non-Fiction", "description": "Non-fiction books"},
        {"name": "Science", "description": "Science books"},
        {"name": "Technology", "description": "Technology books"},
        {"name": "History", "description": "History books"},
        {"name": "Biography", "description": "Biography books"},
    ]
    
    for cat_data in categories_data:
        existing = db.query(Category).filter(Category.name == cat_data["name"]).first()
        if not existing:
            category = Category(**cat_data)
            db.add(category)
    
    db.commit()
    return {"message": "Seed data created successfully"}

