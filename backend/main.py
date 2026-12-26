import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from typing import Annotated

import jwt
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field, StringConstraints

SECRET_KEY = "dev-secret-key-neuron-to-neuron-0123456789"  # только для учебного проекта (минимум 32 байта)
ALGORITHM = "HS256"
TOKEN_MINUTES = 60

app = FastAPI(title="Neuron-to-neuron API")
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+",  # Vite может занять не 5173, а другой порт
    allow_methods=["*"],
    allow_headers=["*"],
)
bearer = HTTPBearer(auto_error=False)

class SimParams(BaseModel):
    amp: float = Field(ge=0, le=5)  # ток стимула, нА
    dur: float = Field(ge=0.01, le=100)  # длительность стимула, мс
    delay: float = Field(ge=0, le=500)  # задержка стимула, мс
    weight: float = Field(ge=0, le=1000)  # вес синапса A -> B, нСм
    syndelay: float = Field(ge=0, le=50)  # задержка синапса, мс
    echo: float = Field(ge=0, le=1000)  # вес обратной связи B -> A, нСм
    use: float = Field(ge=0, le=1)  # доля выброса U
    trec: float = Field(ge=1, le=5000)  # время восстановления синапса, мс
    tstop: float = Field(ge=1, le=3000)  # длительность расчёта, мс
    celsius: float = Field(ge=0, le=40)  # температура, градусы Цельсия


class Preset(BaseModel):
    id: int
    name: str
    params: SimParams


Email = Annotated[str, StringConstraints(strip_whitespace=True, to_lower=True)]  # email без регистра и пробелов


class LoginRequest(BaseModel):
    email: Email
    password: str


class RegisterRequest(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=50)]
    email: Annotated[str, StringConstraints(strip_whitespace=True, to_lower=True, pattern=r"^\S+@\S+\.\S+$")]
    password: str = Field(min_length=6, max_length=100)


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class User(BaseModel):
    id: int
    email: str
    name: str

BASE = dict(amp=0.6, dur=1, delay=5, weight=20, syndelay=1, echo=20, use=0.2, trec=200, tstop=150, celsius=6.3)
PRESETS = [
    Preset(id=1, name="Базовый прогон", params=SimParams(**BASE)),
    Preset(id=2, name="Слабый стимул", params=SimParams(**{**BASE, "amp": 0.2})),
    Preset(id=3, name="Слабый синапс", params=SimParams(**{**BASE, "weight": 3})),
    Preset(id=4, name="Без обратной связи", params=SimParams(**{**BASE, "echo": 0})),
]


def hash_password(password: str, salt: bytes) -> str:
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 100_000).hex()


def new_user(user_id: int, name: str, password: str) -> dict:
    salt = secrets.token_bytes(16)
    return {"id": user_id, "name": name, "salt": salt, "hash": hash_password(password, salt)}


USERS = {"student@example.com": new_user(1, "Студент", "password123")}

def create_token(user_id: int) -> str:
    exp = datetime.now(timezone.utc) + timedelta(minutes=TOKEN_MINUTES)
    return jwt.encode({"sub": str(user_id), "exp": exp}, SECRET_KEY, algorithm=ALGORITHM)


def unauthorized(text: str) -> HTTPException:
    return HTTPException(status_code=401, detail=text, headers={"WWW-Authenticate": "Bearer"})


def current_user(creds: HTTPAuthorizationCredentials | None = Depends(bearer)) -> User:
    if creds is None:
        raise unauthorized("Требуется авторизация")
    try:
        payload = jwt.decode(creds.credentials, SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.PyJWTError:
        raise unauthorized("Недействительный или истёкший токен")
    for email, u in USERS.items():
        if str(u["id"]) == payload.get("sub"):
            return User(id=u["id"], email=email, name=u["name"])
    raise unauthorized("Пользователь не найден")

@app.get("/presets", response_model=list[Preset])
def get_presets():
    return PRESETS


@app.post("/auth/register", response_model=LoginResponse, status_code=201)
def register(data: RegisterRequest):
    if data.email in USERS:
        raise HTTPException(status_code=409, detail="Пользователь с таким email уже существует")
    user_id = max(u["id"] for u in USERS.values()) + 1
    USERS[data.email] = new_user(user_id, data.name, data.password)
    return LoginResponse(access_token=create_token(user_id))


@app.post("/auth/login", response_model=LoginResponse)
def login(data: LoginRequest):
    user = USERS.get(data.email)
    if user is None or not secrets.compare_digest(hash_password(data.password, user["salt"]), user["hash"]):
        raise unauthorized("Неверный email или пароль")
    return LoginResponse(access_token=create_token(user["id"]))


@app.get("/auth/me", response_model=User)
def me(user: User = Depends(current_user)):
    return user
