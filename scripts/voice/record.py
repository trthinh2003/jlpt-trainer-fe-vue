"""Records the lines of lines.json with VOICEVOX.

  python record.py <lines.json> <voicevox folder> <output folder> [voice,...] [part/parts]

The VOICEVOX folder holds the ONNX Runtime, the Open JTalk dictionary and the .vvm voices named below.
Needs voicevox_core and lameenc. Credits and terms: public/THIRD-PARTY-NOTICES.md.
"""
import io
import json
import re
import sys
import wave
from collections.abc import Iterable
from dataclasses import replace
from pathlib import Path

import lameenc
from voicevox_core import AudioQuery
from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile

# Voice of the app: voice file, styles, and the name to credit. Lessons mix two women and a man.
VOICES = {
    'lesson': ('n0', (10007, 10006, 10001), 'VOICEVOX Nemo'),
    'kappa': ('0', (3,), 'VOICEVOX:ずんだもん'),
    'kitsune': ('21', (109,), 'VOICEVOX:東北イタコ'),
    'tanuki': ('22', (113,), 'VOICEVOX:あんこもん'),
    'nekomata': ('0', (6,), 'VOICEVOX:四国めたん'),
    'yukionna': ('8', (23,), 'VOICEVOX:WhiteCUL'),
    'karakasa': ('14', (70,), 'VOICEVOX:満別花丸'),
    'oni': ('12', (51,), 'VOICEVOX:†聖騎士 紅桜†'),
    'zashiki': ('21', (108,), 'VOICEVOX:東北きりたん'),
    'clerk': ('4', (11,), 'VOICEVOX:玄野武宏'),
    'florist': ('1', (14,), 'VOICEVOX:冥鳴ひまり'),
    'student': ('0', (10,), 'VOICEVOX:雨晴はう'),
    'granny': ('2', (16,), 'VOICEVOX:九州そら'),
    'officer': ('12', (52,), 'VOICEVOX:雀松朱司'),
    'attendant': ('21', (107,), 'VOICEVOX:東北ずん子'),
    'dango': ('0', (8,), 'VOICEVOX:春日部つむぎ'),
    'masks': ('4', (21,), 'VOICEVOX:剣崎雌雄'),
    'chef': ('15', (13,), 'VOICEVOX:青山龍星'),
    'friend': ('3', (9,), 'VOICEVOX:波音リツ'),
    'patrol': ('19', (100,), 'VOICEVOX:黒沢冴白'),
    'tanaka': ('19', (99,), 'VOICEVOX:離途'),
    'boss': ('18', (94,), 'VOICEVOX:中部つるぎ'),
    'guard': ('12', (53,), 'VOICEVOX:麒ヶ島宗麟'),
    'kiosk': ('13', (55,), 'VOICEVOX:猫使アル'),
    'grandpa': ('10', (42,), 'VOICEVOX:ちび式じい'),
    'keeper': ('n0', (10002,), 'VOICEVOX Nemo 男声3'),
    'tea': ('n0', (10005,), 'VOICEVOX Nemo 女声1'),
    'kid': ('13', (54,), 'VOICEVOX:春歌ナナ'),
    'camera': ('n0', (10003,), 'VOICEVOX Nemo 女声4'),
    'monk': ('n0', (10000,), 'VOICEVOX Nemo 男声2'),
    'girl': ('15', (46,), 'VOICEVOX:小夜/SAYO'),
    'boy': ('9', (12,), 'VOICEVOX:白上虎太郎'),
}
SPEED = .92
# No voice is that of an elderly woman, so hers is lower and slower. So is that of the old gardener.
TUNING = {'granny': {'pitch_scale': -.07, 'speed_scale': .86, 'volume_scale': 1.25}, 'keeper': {'pitch_scale': -.05, 'speed_scale': .84}}

# Words the dictionary reads another way than the lessons do.
FIXES = [('日本人', 'にほんじん'), ('日本(?!語)', 'にほん'), ('暇', 'ひま'), ('辛(?=[いくか])', 'から'), ('描', 'か'), ('席が空', '席があ'), ('電車が空', '電車がす'), ('何の色', 'なんの色'), ('、撮って', '、とって'), ('空(?=[きけか])', 'す'),
         ('角を', 'かどを'), ('米から', 'こめから'), ('悪口', 'わるくち'), ('お帰り', 'おかえり'), ('降りそ', 'ふりそ'), ('^三本お', 'さんぼんお'),
         ('の方を', 'のかたを'), ('お持ちの方', 'お持ちのかた'), ('(?<=する|った)方は', 'かたは'), ('(?<=[ただの])上で', 'うえで'), ('まで開いて', 'まであいて'), ('一組', 'ひとくみ'), ('十分(?=ぐらい)', 'じゅっぷん'), ('(?<=ないで)作', 'つく'), ('何色', 'なにいろ'), ('何(?=ですか|と言)', 'なん'), ('土日月', 'ど、にち、げつ'), ('（[１-９]）', '、')]
ACCENTS = {('数多', 'あまた'): "ア'マタ", ('中', 'ちゅう'): "チュ'ウ", ('日', 'にち'): "ニ'チ", ('一月', 'ひとつき'): "ヒトツ'キ"}
# Their reading changes inside the example, as in 一つ貸し.
SHIFTING = {'貸し', '盛り', '玉', '本', '正', '年中', '祭', '今日', '音', '来る', '日', '言う'}

ROWS = 'アカサタナハマヤラワガザダバパァャヮ', 'イキシチニヒミリギジヂビピィ', 'ウクスツヌフムユルグズヅブプゥュヴッ', 'エケセテネヘメレゲゼデベペェ', 'オコソトノホモヨロヲゴゾドボポォョ'
VOWEL = {c: vowel for vowel, row in zip('アイウエオ', ROWS) for c in row}
katakana = lambda text: ''.join(chr(ord(c) + 96) if 'ぁ' <= c <= 'ゖ' else c for c in text)


def sound(kana: str) -> str:
    """Two spellings of the same sound compare equal: せんせい and センセエ."""
    out = ''
    for c in re.sub('[^ァ-ヶー]', '', katakana(kana)).translate(str.maketrans('ヲヂヅ', 'オジズ')):
        vowel = VOWEL.get(out[-1:], '')
        out += vowel if c == 'ー' or (c, vowel) in (('ウ', 'オ'), ('イ', 'エ')) else c
    return out.replace('ハ', 'ワ').replace('ヘ', 'エ')


class Reader:
    def __init__(self, dictionary: Path):
        self.jtalk = OpenJtalk(str(dictionary))

    def heard(self, text: str) -> str:
        return ''.join(mora.text for phrase in self.jtalk.analyze(text) for mora in phrase.moras)

    def spoken(self, line: dict) -> tuple[str, bool]:
        """What to hand to VOICEVOX, and whether it reads the way the lesson says."""
        text, kana = line['text'], re.sub('（[１-９]）', '', line.get('kana', ''))
        fixed = text
        for wrong, right in FIXES:
            fixed = re.sub(wrong, right, fixed)
        if kana:
            for candidate in (text, fixed):
                if sound(self.heard(candidate)) == sound(kana):
                    return candidate, True
            return (kana, True) if 'reading' in line else (fixed, False)
        word, reading = line.get('word') or ('', '')
        if reading and word not in SHIFTING:
            word, reading = re.sub('する$|な$', '', word.strip('〜～')), re.sub('する$|な$', '', reading.strip('〜～'))
            while word and reading and word[-1] == reading[-1]:
                word, reading = word[:-1], reading[:-1]
            if re.search('[一-龠]', word) and sound(reading) not in sound(self.heard(fixed)):
                own = fixed.replace(word, reading)
                if sound(self.heard(own)) != sound(self.heard(fixed)):
                    fixed = own
        return fixed, True


def pieces(query: AudioQuery) -> list[AudioQuery]:
    """Cuts a long passage at its pauses. Read whole, it would take gigabytes of memory."""
    cut, start, moras = [replace(query)], 0, 0
    for at, phrase in enumerate(query.accent_phrases, 1):
        moras += len(phrase.moras)
        if moras >= 30 and phrase.pause_mora and at < len(query.accent_phrases):
            rest = phrase.pause_mora['vowel_length'] / 2
            cut[-1].accent_phrases = [*query.accent_phrases[start:at - 1], replace(phrase, pause_mora=None)]
            cut[-1].post_phoneme_length = rest
            cut.append(replace(query, accent_phrases=query.accent_phrases[at:], pre_phoneme_length=rest))
            start, moras = at, 0
    return cut


def mp3(sound_files: Iterable[bytes]) -> bytes:
    encoder = lameenc.Encoder()
    encoder.silence()
    encoder.set_bit_rate(48)
    encoder.set_quality(2)
    encoder.set_in_sample_rate(24000)
    encoder.set_channels(1)
    clip = b''
    for sound_file in sound_files:
        with wave.open(io.BytesIO(sound_file)) as source:
            clip += encoder.encode(source.readframes(source.getnframes()))
    return clip + encoder.flush()


def main() -> None:
    lines, voicevox, output = json.loads(Path(sys.argv[1]).read_text('utf-8')), Path(sys.argv[2]), Path(sys.argv[3])
    chosen = sys.argv[4].split(',') if len(sys.argv) > 4 else list(VOICES)
    part, parts = map(int, sys.argv[5].split('/')) if len(sys.argv) > 5 else (1, 1)
    reader = Reader(next(voicevox.glob('open_jtalk_dic*')))
    runtime = Onnxruntime.load_once(filename=str(next(voicevox.rglob('voicevox_onnxruntime.dll'))))
    synthesizer = Synthesizer(runtime, reader.jtalk, acceleration_mode='CPU', cpu_num_threads=max(1, 8 // parts))
    for file in {VOICES[voice][0] for voice in chosen}:
        with VoiceModelFile.open(str(next(voicevox.rglob(f'{file}.vvm')))) as model:
            synthesizer.load_voice_model(model)

    for line in [line for line in lines if line['voice'] in chosen][part - 1::parts]:
        target = output / line['voice'] / f"{line['name']}.mp3"
        if target.exists():
            continue
        # A line keeps its voice, and the kana all share one.
        styles = VOICES[line['voice']][1]
        style = styles[0 if line.get('letter') else int(line['name'], 16) % len(styles)]
        accent = ACCENTS.get((line['text'], line.get('reading')))
        if line.get('letter'):
            # On its own は would be read as the particle わ. The engine takes one spelling of each sound.
            sound = katakana(line['text']).translate(str.maketrans('ヲヂヅ', 'オジズ'))
            query = synthesizer.create_audio_query_from_kana(sound + "'", style)
        elif accent:
            query = synthesizer.create_audio_query_from_kana(accent, style)
        else:
            text, sure = reader.spoken(line)
            if not sure:
                print('check', line['text'], line['kana'], reader.heard(text), sep=' | ', flush=True)
            query = synthesizer.create_audio_query(text, style)
        query.speed_scale = SPEED
        for setting, value in TUNING.get(line['voice'], {}).items():
            setattr(query, setting, value)
        clip = mp3(synthesizer.synthesis(piece, style) for piece in pieces(query))
        target.parent.mkdir(parents=True, exist_ok=True)
        unfinished = target.with_suffix('.part')
        unfinished.write_bytes(clip)
        unfinished.replace(target)
    if part == 1:
        (output / 'voices.json').write_text(json.dumps([voice for voice in VOICES if (output / voice).is_dir()]), 'utf-8')


if __name__ == '__main__':
    main()
