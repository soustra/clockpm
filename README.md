# clockpm (PWA)

갤럭시 탭 S3(안드로이드 9, Chrome) 가로 화면 상시 표시용 플립 시계 앱 clockpm입니다. 빌드 과정 없이 HTML/CSS/JS만으로 동작합니다.

## 기능
- 시/분 플립 애니메이션, 초·날짜·요일 표시, 12/24시간제
- 글꼴 10종(Google Fonts + 시스템), 굵기, 숫자 크기
- 테마 7종: 클래식 다크/라이트, 레트로, 네온, 미니멀, AMOLED, 우드 + 사용자 색상
- 밝기, 야간 자동 어둡게, 번인 방지(3분마다 픽셀 이동)
- 미세먼지(Open-Meteo): 왼쪽 아래 색 점(환경부 기준 등급) + PM10·PM2.5 수치, 30분마다 갱신, 오프라인 캐시
- 화면 켜짐 유지(Wake Lock), 전체 화면 버튼
- 화면을 탭하면 오른쪽 위에 ⚙ 버튼이 3초간 나타납니다. 설정은 기기에 자동 저장됩니다.

## 주의: HTTPS 필요
위치(geolocation), 서비스 워커(오프라인/앱 설치), Wake Lock은 **HTTPS 또는 localhost**에서만 동작합니다.
`http://192.168.x.x` 주소나 파일(`file://`)로 열면 시계와 미세먼지는 동작하지만, 위치 대신 **설정에서 선택한 도시**가 사용되고 앱 설치/화면 켜짐 유지는 안 될 수 있습니다. 이 경우 태블릿 설정 > 디스플레이 > 화면 자동 꺼짐 시간을 늘리세요.

## 방법 1: GitHub Pages (권장)
1. github.com 가입 후 오른쪽 위 **+ > New repository** → 이름 `flipclock`, Public → Create.
2. **uploading an existing file** 링크 클릭 → 이 폴더의 `index.html, style.css, app.js, manifest.json, sw.js, icons 폴더`를 끌어다 놓기 → Commit changes.
3. 저장소 **Settings > Pages** → Source: `Deploy from a branch`, Branch: `main` / `(root)` → Save.
4. 1~2분 후 `https://<아이디>.github.io/flipclock/` 주소가 생깁니다.
5. 탭 S3의 Chrome에서 주소 접속 → 메뉴(⋮) > **홈 화면에 추가**(또는 앱 설치).
6. 홈 화면 아이콘으로 실행하면 가로 전체 화면으로 뜹니다. 위치 권한을 허용하면 현재 위치 미세먼지가 표시됩니다.

## 방법 2: 같은 와이파이의 PC에서 서버 실행
```bash
cd flipclock
python3 -m http.server 8000
```
태블릿 Chrome에서 `http://<PC의 IP>:8000` 접속. (HTTPS가 아니므로 위치·설치·Wake Lock 제한 → 설정에서 도시 선택)
PC 자체 브라우저에서 `http://localhost:8000`으로 열면 모든 기능을 시험할 수 있습니다.

## 파일 구성
`index.html` 화면 · `style.css` 디자인 · `app.js` 동작 · `manifest.json` 앱 정보 · `sw.js` 오프라인 캐시 · `icons/` 아이콘

## 미세먼지 등급 (환경부)
| 등급 | PM10 | PM2.5 | 색 |
|---|---|---|---|
| 좋음 | 0–30 | 0–15 | 파랑 |
| 보통 | 31–80 | 16–35 | 초록 |
| 나쁨 | 81–150 | 36–75 | 주황 |
| 매우나쁨 | 151+ | 76+ | 빨강 |

두 값 중 나쁜 쪽이 종합 등급입니다. 예보는 각 시간대 최댓값 기준입니다. 데이터: Open-Meteo (CAMS 모델 기반 예측값으로 에어코리아 측정값과 다를 수 있음).

코드를 수정했다면 `sw.js`의 `CACHE` 이름(v1→v2)을 바꿔야 태블릿에 새 버전이 반영됩니다.
