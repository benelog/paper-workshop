# 개발 안내

## 명령

Node.js 22 이상, Chrome, Noto Sans CJK 글꼴이 필요합니다. npm 패키지는 쓰지 않습니다.

```sh
node tools/check.mjs [작품...]                 # 접는 계산, 접는 선의 방향, 조각의 배치, 번역 점검
node tools/preview.mjs 작품... --out 폴더      # 단계별 그림과 도안을 한 장에 모아 보기
node tools/build.mjs [--serve 8000]            # _site/ 만들기. 바뀐 작품의 그림과 PDF만 다시 만든다
node tools/shot.mjs ko/car/ en/@390 --out 폴더 # 화면 저장. --all은 모든 페이지 점검
```

`main`에 push하면 GitHub Actions가 점검하고 그림과 PDF를 만들어 GitHub Pages(https://paper-workshop.benelog.net/)에 배포합니다. 도메인은 저장소의 Pages 설정과 Netlify DNS의 CNAME 레코드(`benelog.github.io`)로 연결합니다. 만든 파일은 저장소에 넣지 않습니다.

## 구조

| 위치 | 내용 |
|---|---|
| `src/toys/order.json` | 작품의 순서 |
| `src/toys/<작품>/toy.js` | 도안(`art`), 접는 순서(`steps`), 치수 점검(`check`) |
| `src/toys/<작품>/ko.json`, `en.json` | 작품의 문구. 두 파일의 항목이 같아야 한다 |
| `src/text/` | 사이트 공통 문구 |
| `src/lib/paper.js` | 종이를 접는 계산 |
| `src/lib/art.js` | 도안 그리기(SVG) |
| `src/lib/stage.js` | 3D 그림(three.js). 도구와 페이지가 함께 쓴다 |
| `src/lib/motion.js`, `player.js` | 단계 사이를 잇는 움직임과 단계 이동의 순서 |
| `src/site/` | 스타일과 페이지의 프로그램 |
| `tools/og.mjs` | 공유 이미지(`og:image`). 작품 이름과 완성 그림으로 언어마다 만든다 |

## 접는 계산

도안과 3D 그림은 `toy.js`의 치수를 함께 씁니다. 종이의 면은 도안 위의 다각형과 공간의 위치로 나타내며, 면은 늘어나거나 휘지 않습니다.

- `Paper.fold`, `folds`: 납작하게 놓인 종이를 직선으로 접는다. 접기만으로 만드는 작품에 쓴다.
- `Net`: 전개도의 면을 각도에 따라 세운다. 풀로 붙이는 상자에 쓴다.
- `stripNet`, `rollAngles`: 종이를 말아 관을 만든다.
- `openCone`: 모자나 배처럼 네 면이 한 꼭짓점에 모인 모양을 벌린다.

## 단계 이동

3D 보기에서 단계를 옮기면 지금 단계를 끝(`t=1`)까지 접고, 다음 단계의 첫 모습으로 옮긴 다음, 그림에 나온 정도(`t`)까지 접습니다. 뒤로 갈 때는 거꾸로 합니다. 움직임 줄이기를 설정한 기기에서는 바로 바꿉니다.

단계의 끝과 다음 단계의 처음이 다르면 `morph`가 두 모습을 잇습니다. 도안에서 같은 자리에 있는 면을 짝짓고, 이웃한 면은 접는 선을 축으로 돌립니다. "옮기는 동안 벌어짐"이 나오면 두 모습의 차이가 너무 큰 것이므로 `pose`에 중간 모습을 넣습니다.

## 작품 추가

1. `src/toys/<작품>/`에 `toy.js`, `ko.json`, `en.json`을 만들고 `order.json`에 넣습니다.
2. `check.mjs`를 통과시킵니다. "벌어짐"은 붙어 있어야 할 종이가 떨어진 거리입니다. "접는 방향이 다름"은 도안의 산 접기와 골 접기 표시가 계산과 반대라는 뜻입니다.
3. `preview.mjs`로 모든 단계의 그림과 도안을 직접 봅니다.
4. README의 표에 추가합니다.

공유 이미지와 og 태그는 `build.mjs`가 `ko.json`, `en.json`의 이름과 설명으로 만듭니다.

`tools: []`인 작품에 "접기만" 태그가 붙습니다. 도안의 문구는 `a.label(x, y, '이름')`으로 넣고 내용은 JSON의 `sheet`에 씁니다. 3D 그림에는 문구가 나오지 않으므로 그림을 언어별로 만들지 않습니다.
