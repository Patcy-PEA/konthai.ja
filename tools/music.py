"""ตัดเพลงประกอบเกมถ่ายรูปกับเมนให้วนได้เนียนและดังเท่ากัน แล้วบีบเป็น m4a (macOS เท่านั้น ใช้ afconvert)
รัน: python3 -I tools/music.py ~/Downloads   (โฟลเดอร์ที่มี mp3 ต้นฉบับจาก Pixabay)"""
import array, json, math, pathlib, subprocess, sys, tempfile, wave

SR, FADE, PAD, RMS = 44100, 0.6, 0.3, 0.1
# ชื่อในเกม: (ไฟล์ต้นฉบับ, เริ่มวินาทีที่, ยาวราวๆ กี่วินาที)
TRACKS = {
    'win': ('music_for_videos-jazz-happy-110855', 0, 48),
    'sprint': ('kulakovka-pop-dance-266606', 15.5, 20),
    'play-a': ('kulakovka-modern-kpop-308489', 15.5, 62),
    'play-b': ('jonasblakewood-dance-pop-dance-pop-music-573476', 14, 62),
    'sad': ('alexgrohl-sad-story-629163', 0, 58),
    'jeju': ('ultrafi-jeju-sunrise-uplifting-k-pop-lofi-background-476577', 4, 52),
    'rain': ('ultrafi-gangnam-rain-relaxing-k-pop-ambient-vibes-476584', 4, 52),
    'play-c': ('softbee-40-soft-bee-korea-empty-dance-korean-318568', 8, 60),
    'chill': ('ultrafi-han-river-nights-ambient-k-pop-study-music-476579', 4, 56),
}
src, out = pathlib.Path(sys.argv[1]).expanduser(), pathlib.Path(__file__).resolve().parent.parent / 'apps/main-shot/src/assets/music'
out.mkdir(parents=True, exist_ok=True)


def envelope(mono, a, n, hop=441):
    return [sum(map(abs, mono[i:i + hop:7])) for i in range(a, a + n, hop)]


def alike(a, b):
    ma, mb = sum(a) / len(a), sum(b) / len(b)
    x, y = [v - ma for v in a], [v - mb for v in b]
    return sum(p * q for p, q in zip(x, y)) / math.sqrt(sum(p * p for p in x) * sum(q * q for q in y) + 1)


loops = {}
with tempfile.TemporaryDirectory() as tmp:
    for name, (file, start, length) in TRACKS.items():
        wav = f'{tmp}/{name}.wav'
        subprocess.run(['afconvert', '-f', 'WAVE', '-d', f'LEI16@{SR}', '-c', '2', str(src / f'{file}.mp3'), wav], check=True)
        with wave.open(wav) as w:
            pcm = array.array('h', w.readframes(w.getnframes()))
        left, a = pcm[0::2], int(start * SR)
        # หาจุดวนที่จังหวะตรงกับตอนเริ่มที่สุด ในช่วง ±3 วิ
        want = envelope(left, a, 5 * SR)
        spots = [int((length + d / 100) * SR) for d in range(-300, 301)]
        score, n = max((alike(want, envelope(left, a + s, 5 * SR)), s) for s in spots if a + s + 5 * SR < len(left))
        fade, pad = int(FADE * SR), int(PAD * SR)
        gain = RMS * 32768 / math.sqrt(sum(v * v for v in left[a:a + n:9]) / len(left[a:a + n:9]))
        loop = array.array('h', bytes(n * 4))
        for i in range(n * 2):
            f = i // 2
            v = pcm[a * 2 + i]
            if f < fade:  # หางเพลงหลังจุดวนค่อยๆ จางเข้าหัวเพลง
                k = f / fade
                v = v * math.sin(k * math.pi / 2) + pcm[(a + n) * 2 + i] * math.cos(k * math.pi / 2)
            loop[i] = max(-32767, min(32767, int(v * gain)))
        with wave.open(wav, 'w') as w:  # แถมหัวเพลงต่อท้าย ให้เกมวนข้ามช่องเงียบที่ตัวบีบไฟล์เติมไว้
            w.setparams((2, 2, SR, 0, 'NONE', '')); w.writeframes((loop + loop[:pad * 2]).tobytes())
        subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '96000', '-s', '2', wav, str(out / f'{name}.m4a')], check=True)
        loops[name] = round(n / SR, 4)
        print(name, 'loop', round(n / SR, 3), 'match', round(score, 2), 'gain', round(gain, 2), 'KB', (out / f'{name}.m4a').stat().st_size // 1024)
(out / 'loops.json').write_text(json.dumps(loops) + '\n')
