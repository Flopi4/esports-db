"""Повідомлення з форми контактів.

Прочитати отримані повідомлення:  py.exe messages.py
"""
import re
import threading
import time
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import AfterValidator, BaseModel, StringConstraints

import auth
import db

SUBJECTS = {
    "data": "Помилка в даних",
    "support": "Технічна підтримка",
    "collab": "Пропозиція співпраці",
    "other": "Інше",
}
# Захист від спаму: з однієї адреси та загалом на добу
PER_VISITOR, VISITOR_WINDOW = 3, 600
PER_DAY = 200

router = APIRouter(prefix="/api", tags=["Контакти"])
_recent: dict[str, list[float]] = {}
_lock = threading.Lock()


def _printable(text: str) -> str:
    """Прибирає керівні символи: вони могли б зіпсувати вивід у терміналі."""
    text = re.sub(r"[^\S\n]", " ", text.replace("\r\n", "\n"))
    text = "".join(c for c in text if c == "\n" or c.isprintable()).strip()
    if not text:
        raise ValueError("Порожнє поле")
    return text


class Message(BaseModel):
    name: Annotated[str, StringConstraints(max_length=100, pattern=r"^[^\r\n]+$"), AfterValidator(_printable)]
    email: Annotated[str, StringConstraints(strip_whitespace=True, max_length=200, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$"),
                     AfterValidator(_printable)]
    subject: Literal["data", "support", "collab", "other"]
    text: Annotated[str, StringConstraints(max_length=3000), AfterValidator(_printable)]


def _visitor(request: Request) -> str:
    # На хостингу запити приходять через проксі, адресу відвідувача він пише в заголовок.
    # Заголовок можна підробити, тому є ще й загальне обмеження на добу
    forwarded = request.headers.get("x-forwarded-for", "") if auth.SITE_URL else ""
    return forwarded.split(",")[0].strip() or (request.client.host if request.client else "")


@router.post("/messages", summary="Надіслати повідомлення з форми контактів",
             status_code=201, dependencies=[Depends(auth.same_site)])
def send_message(message: Message, request: Request):
    now, visitor = time.time(), _visitor(request)
    with _lock:
        for key in [k for k, times in _recent.items() if times[-1] < now - VISITOR_WINDOW]:
            del _recent[key]
        times = [t for t in _recent.get(visitor, []) if t > now - VISITOR_WINDOW]
        if len(times) >= PER_VISITOR or db.messages_since(int(now) - 86400) >= PER_DAY:
            raise HTTPException(status_code=429, detail="Забагато повідомлень, спробуйте пізніше")
        db.add_message(message.name, message.email, message.subject, message.text)
        _recent[visitor] = times + [now]
    return {"status": "ok"}


def main() -> None:
    messages = db.list_messages()
    if not messages:
        print("Повідомлень ще немає.")
    for m in messages:
        when = time.strftime("%d.%m.%Y %H:%M", time.localtime(m["created_at"]))
        print(f"{'-' * 60}\n#{m['id']}  {when}  {SUBJECTS.get(m['subject'], m['subject'])}\n"
              f"Від: {m['name']} <{m['email']}>\n\n{m['text']}\n")


if __name__ == "__main__":
    main()
