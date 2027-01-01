# JLPT Trainer frontend · Third-party notices

The app shows these credits in both languages on its **Credits** page (`/credits`), linked from the sign-in screen and the account menu.

## Recorded voices

The Japanese recordings served at `/voice` were made with [VOICEVOX](https://voicevox.hiroshiba.jp/) by Hiroshiba Kazuyuki and contributors. Each voice requires the credit below and has its own terms.

| Used for | Credit | Terms |
| --- | --- | --- |
| Lessons, cards and dish names | VOICEVOX Nemo | [Terms](https://voicevox.hiroshiba.jp/nemo/term/) |
| Kappa | VOICEVOX:ずんだもん | [Terms](https://zunko.jp/con_ongen_kiyaku.html) |
| Fox spirit | VOICEVOX:東北イタコ | [Terms](https://zunko.jp/con_ongen_kiyaku.html) |
| Tanuki | VOICEVOX:あんこもん | [Terms](https://zunko.jp/con_ongen_kiyaku.html) |
| Two-tailed cat | VOICEVOX:四国めたん | [Terms](https://zunko.jp/con_ongen_kiyaku.html) |
| Snow woman | VOICEVOX:WhiteCUL | [Terms](https://www.whitecul.net/guideline) |
| Umbrella ghost | VOICEVOX:満別花丸 | [Terms](https://100hanamaru.wixsite.com/manbetsu-hanamaru/rule) |
| Oni | VOICEVOX:†聖騎士 紅桜† | [Terms](https://commons.nicovideo.jp/material/nc296132) |
| House child | VOICEVOX:東北きりたん | [Terms](https://zunko.jp/con_ongen_kiyaku.html) |
| Convenience store clerk | VOICEVOX:玄野武宏 | [Terms](https://www.virvoxproject.com/voicevox%E3%81%AE%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84) |
| Florist | VOICEVOX:冥鳴ひまり | [Terms](https://www.meimeihimari.com/terms-of-use) |
| Classmate | VOICEVOX:雨晴はう | [Terms](https://amehau.com/?page_id=225) |
| Elderly lady | VOICEVOX:九州そら | [Terms](https://zunko.jp/con_ongen_kiyaku.html) |
| Police officer | VOICEVOX:雀松朱司 | [Terms](https://www.virvoxproject.com/voicevox%E3%81%AE%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84) |
| Station attendant | VOICEVOX:東北ずん子 | [Terms](https://zunko.jp/con_ongen_kiyaku.html) |
| Dango seller | VOICEVOX:春日部つむぎ | [Terms](https://tsumugi-official.studio.site/rule) |
| Mask seller | VOICEVOX:剣崎雌雄 | [Terms](https://frontier.creatia.cc/fanclubs/413/posts/4507) |
| Ramen cook | VOICEVOX:青山龍星 | [Terms](https://www.virvoxproject.com/voicevox%E3%81%AE%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84) |
| Schoolmate at the festival | VOICEVOX:波音リツ | [Terms](https://www.canon-voice.com/terms) |
| Police officer on festival duty | VOICEVOX:黒沢冴白 | [Terms](https://www.virvoxproject.com/voicevox%E3%81%AE%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84) |
| Colleague on the platform | VOICEVOX:離途 | [Terms](https://litmus9.com/#/voicebank#rules) |
| Manager on the platform | VOICEVOX:中部つるぎ | [Terms](https://zunko.jp/con_ongen_kiyaku.html) |
| Platform attendant | VOICEVOX:麒ヶ島宗麟 | [Terms](https://www.virvoxproject.com/voicevox%E3%81%AE%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84) |
| Kiosk seller | VOICEVOX:猫使アル | [Terms](https://nekotukarb.wixsite.com/nekonohako/%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84) |
| Elderly man on the platform | VOICEVOX:ちび式じい | [Terms](https://docs.google.com/presentation/d/1AcD8zXkfzKFf2ertHwWRwJuQXjNnijMxhz7AJzEkaI4) |
| Gardener of the temple | VOICEVOX Nemo 男声3 | [Terms](https://voicevox.hiroshiba.jp/nemo/term/) |
| Tea house keeper | VOICEVOX Nemo 女声1 | [Terms](https://voicevox.hiroshiba.jp/nemo/term/) |
| Little boy | VOICEVOX:春歌ナナ | [Terms](https://nanahira.jp/haruka_nana/guideline.html) |
| Visitor with a camera | VOICEVOX Nemo 女声4 | [Terms](https://voicevox.hiroshiba.jp/nemo/term/) |
| Monk | VOICEVOX Nemo 男声2 | [Terms](https://voicevox.hiroshiba.jp/nemo/term/) |
| The learner, as a girl character | VOICEVOX:小夜/SAYO | [Terms](https://316soramegu.wixsite.com/sayo-official/guideline) |
| The learner, as a boy character | VOICEVOX:白上虎太郎 | [Terms](https://www.virvoxproject.com/voicevox%E3%81%AE%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84) |

- The recordings are not in this repository. Anyone who copies or reuses them must keep these credits, follow the terms of each voice, and pass on the same conditions, as the [voice model terms](https://github.com/VOICEVOX/voicevox_vvm/blob/main/TERMS.txt) require.
- Do not use the recordings to train machine learning models. VOICEVOX Nemo, WhiteCUL and the voices of VirVox Project forbid it, and this project applies the rule to every voice.
- The pictures and 3D models of the guests and the people in the conversations are the project’s own. They do not depict the VOICEVOX characters.
- Example sentences under a share-alike license are not recorded. A voice on the device reads them.

[record.py](../scripts/voice/record.py) makes the recordings with these tools. None of them is distributed with the app.

| Tool | Credit | License |
| --- | --- | --- |
| [VOICEVOX CORE 0.17.2](https://github.com/VOICEVOX/voicevox_core) | © 2021 Hiroshiba Kazuyuki | MIT |
| [VOICEVOX ONNX Runtime 1.23.2](https://github.com/VOICEVOX/onnxruntime-builder) | VOICEVOX, based on [ONNX Runtime](https://github.com/microsoft/onnxruntime) by Microsoft | VOICEVOX terms, credit required. ONNX Runtime is MIT |
| [VOICEVOX voice models 0.18.0](https://github.com/VOICEVOX/voicevox_vvm) | VOICEVOX and the voice owners above | [Terms](https://github.com/VOICEVOX/voicevox_vvm/blob/main/TERMS.txt) |
| [Open JTalk 1.11](https://github.com/r9y9/open_jtalk) and its dictionary | © 2008–2016 Nagoya Institute of Technology, © 2009 Nara Institute of Science and Technology | Modified BSD |
| [lameenc 1.9.0](https://github.com/chrisstaite/lameenc) | Chris Staite, with [LAME](https://lame.sourceforge.io/) by The LAME Project | LGPL |

## Study library

The vocabulary, kanji and grammar catalogs are adapted from the sources below. Changes include Vietnamese meanings and translations, a new selection of examples, and corrections. The English meanings and sentence translations in `src/shared/i18n/glossary.json` and `src/shared/i18n/examples.en.json` come from the same sources. Claude by Anthropic wrote the English grammar notes and the meanings and translations the sources do not have. The derived catalogs and both files keep the [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) license.

- [OpenJLPT](https://github.com/evanclan/OpenJLPT) by evanclan and contributors, revision `0d1d341`, CC BY-SA 4.0. Lists of words, kanji and grammar points, and the N3 grammar examples.
- [JLPT Resources](https://www.tanos.co.uk/jlpt/) by Jonathan Waller, CC BY. Level of each word and kanji, and English glosses.
- [JMdict](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project) and [KANJIDIC2](https://www.edrdg.org/wiki/index.php/KANJIDIC_Project), property of the Electronic Dictionary Research and Development Group and used in conformance with the Group’s [licence](https://www.edrdg.org/edrdg/licence.html). Readings, meanings and stroke counts.
- [Tatoeba](https://tatoeba.org/), [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/). Most example sentences of the vocabulary and their English translations. [tatoeba-sentences.tsv](tatoeba-sentences.tsv) lists each Japanese sentence number with its contributor. The page of a sentence on Tatoeba names the contributors of its translations.
- [Jisho](https://jisho.org/about) by Kim Ahlström, Miwa Ahlström and Andrew Plummer. The backend looks up a word there when one is added.

Keep the source of every workbook you import, and add it here.

## KanjiVG

The handwriting templates in `src/features/kanji-drawing/data/templates.ts` adapt stroke paths from [KanjiVG r20260714](https://github.com/KanjiVG/kanjivg/tree/r20260714) by Ulrich Apel and contributors. The templates include the 18 characters in the first N2 stage. The adapted geometry is distributed under [Creative Commons Attribution-ShareAlike 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Each stroke was sampled at eight equally spaced points along the path. Coordinates were centered, scaled, quantized and encoded. Keep the credit, license and modification notice with redistributed templates.

## Typography

The browser requests these fonts from Google Fonts. All use the [SIL Open Font License 1.1](https://openfontlicense.org/open-font-license-official-text/).

- [Nunito](https://github.com/google/fonts/blob/main/ofl/nunito/OFL.txt) © 2014 The Nunito Project Authors.
- [Playfair Display](https://github.com/google/fonts/blob/main/ofl/playfairdisplay/OFL.txt) © 2017 The Playfair Display Project Authors, with Reserved Font Name "Playfair Display".
- [Shippori Mincho](https://github.com/google/fonts/blob/main/ofl/shipporimincho/OFL.txt) © 2021 The Shippori Mincho Project Authors.
- [Zen Kaku Gothic New](https://github.com/google/fonts/blob/main/ofl/zenkakugothicnew/OFL.txt) © 2022 The Zen Kaku Gothic Project Authors.
- [Dela Gothic One](https://github.com/google/fonts/blob/main/ofl/delagothicone/OFL.txt) © 2020 The Dela Gothic Project Authors. Used on the signs of the conversation street.
- [Yuji Syuku](https://github.com/google/fonts/blob/main/ofl/yujisyuku/OFL.txt) © 2021 The Yuji Project Authors. Used on the signs of the conversation street.

## Pictures and sound

- The 3D characters, stages, race tracks, attack effects and game sounds are the project’s own code. The background music was written for this project. All of it is synthesized in the browser, without samples or recordings from others.
- The dishes, the pictures of the paths, the two pictures of the placement quiz and the pictures prepared for the vocabulary library on 1 January 2027 were generated with OpenAI’s image tool. The portraits of the stall’s guests and the pictures of the conversation street and its people are rendered from the project’s 3D models.
- The Google “G” is a trademark of Google LLC, and the Invertocat is a trademark of GitHub, Inc. They only mark the sign-in buttons. Neither company sponsors or endorses JLPT Trainer.

## The test and textbooks

The Japan Foundation and Japan Educational Exchanges and Services run the [JLPT](https://www.jlpt.jp/e/). The N5 and N4 paths follow the lesson order of *Minna no Nihongo*, published by [3A Corporation](https://www.3anet.co.jp/). Their example sentences and exercises were written for this project. JLPT Trainer is independent and is not affiliated with or endorsed by these organizations.

## Browser dependencies

The production build includes `dependency-licenses.md` with the bundled package versions and available license texts, including Vue (Yuxi Evan You), Vue Router (Eduardo San Martin Morote), Vue I18n (Kazuya Kawaguchi) and Three.js (Three.js authors). Distribute both notice files with the application.

### @microsoft/signalr 10.0.11

[ASP.NET Core license](https://github.com/dotnet/aspnetcore/blob/v10.0.11/LICENSE.txt)

The MIT License (MIT)

Copyright (c) .NET Foundation and Contributors

All rights reserved.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Development tools

These packages build and test the app and are not part of the production bundle. Versions come from `package-lock.json`.

| Package | Credit | License |
| --- | --- | --- |
| [@eslint/js 9.39.5](https://www.npmjs.com/package/@eslint/js/v/9.39.5) | OpenJS Foundation and contributors | MIT |
| [@playwright/test 1.66.1](https://www.npmjs.com/package/@playwright/test/v/1.66.1) | Microsoft | Apache-2.0 |
| [@types/node 24.19.2](https://www.npmjs.com/package/@types/node/v/24.19.2) | DefinitelyTyped contributors | MIT |
| [@types/three 0.188.0](https://www.npmjs.com/package/@types/three/v/0.188.0) | DefinitelyTyped contributors | MIT |
| [@vitejs/plugin-vue 6.0.11](https://www.npmjs.com/package/@vitejs/plugin-vue/v/6.0.11) | Yuxi (Evan) You and contributors | MIT |
| [eslint 9.39.5](https://www.npmjs.com/package/eslint/v/9.39.5) | OpenJS Foundation and contributors | MIT |
| [eslint-plugin-vue 10.14.0](https://www.npmjs.com/package/eslint-plugin-vue/v/10.14.0) | Toru Nagashima | MIT |
| [globals 17.15.1](https://www.npmjs.com/package/globals/v/17.15.1) | Sindre Sorhus | MIT |
| [openapi-typescript 7.13.0](https://www.npmjs.com/package/openapi-typescript/v/7.13.0) | Drew Powers | MIT |
| [typescript 5.9.3](https://www.npmjs.com/package/typescript/v/5.9.3) | Microsoft | Apache-2.0 |
| [typescript-eslint 8.77.0](https://www.npmjs.com/package/typescript-eslint/v/8.77.0) | typescript-eslint and contributors | MIT |
| [vite 7.3.8](https://www.npmjs.com/package/vite/v/7.3.8) | VoidZero Inc. and Vite contributors | MIT |
| [vue-tsc 3.3.14](https://www.npmjs.com/package/vue-tsc/v/3.3.14) | Johnson Chu | MIT |
