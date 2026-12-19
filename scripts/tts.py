"""Voice-over bahasa Indonesia untuk pipeline render.

Mencoba edge-tts (suara neural id-ID) lebih dulu, lalu gTTS sebagai cadangan.
Dipakai oleh scripts/render.mjs: python3 scripts/tts.py "<teks>" <keluaran.mp3>
"""

import asyncio
import os
import sys
import time

TEXT = sys.argv[1]
OUT = sys.argv[2]


def valid():
    return os.path.exists(OUT) and os.path.getsize(OUT) > 2000


def reset():
    if os.path.exists(OUT):
        os.remove(OUT)


async def edge_tts_save():
    import edge_tts

    voice = os.environ.get("TTS_VOICE", "id-ID-ArdiNeural")
    communicate = edge_tts.Communicate(TEXT, voice)
    await communicate.save(OUT)


def gtts_save():
    from gtts import gTTS

    gTTS(text=TEXT, lang="id", slow=False).save(OUT)


def attempt(label, callback, tries):
    for index in range(tries):
        try:
            reset()
            callback()
            if valid():
                print(f"{label}: ok")
                return True
        except Exception as error:  # noqa: BLE001 - semua kegagalan dianggap bisa dicoba ulang
            print(f"{label}: gagal ({index + 1}/{tries}) {error}", file=sys.stderr)
        time.sleep(2 + index * 3)
    return False


if attempt("edge-tts", lambda: asyncio.run(edge_tts_save()), 3):
    sys.exit(0)
if attempt("gTTS", gtts_save, 2):
    sys.exit(0)
print("Semua mesin TTS gagal", file=sys.stderr)
sys.exit(1)
