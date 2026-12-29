# DARK ESCAPE — 1인칭 공포 추격 러너

웹 브라우저에서 바로 실행되며, 아래 공식 플레이 링크로 다른 컴퓨터·다른 사람과 함께 플레이할 수 있습니다.

- **게임 플레이 링크:** https://wfemin.github.io/dark-escape/
- **GitHub 저장소:** https://github.com/WFemin/dark-escape

---

## 1. 자동 최신 버전 업데이트 구조

이 프로젝트에는 **GitHub Pages 자동 배포(`.github/workflows/deploy-pages.yml`)**와 **네트워크 우선 서비스 워커(`sw.js`)**가 적용되어 있습니다.
- 코드를 수정해 `main` 브랜치에 업로드(`push`)하면 약 20~30초 후 위 플레이 링크가 자동으로 최신 버전으로 갱신됩니다.
- 플레이어가 같은 링크나 바탕화면에 설치한 앱을 다시 열면 자동으로 최신 버전을 받아와 실행됩니다.

---

## 2. 다른 컴퓨터(PC)에서도 이어서 작업 & 업데이트하는 방법

1. 다른 PC에 [Git](https://git-scm.com) 또는 [GitHub Desktop](https://desktop.github.com)을 설치하고 GitHub(`WFemin`) 계정으로 로그인합니다.
2. 저장소를 복제(Clone)합니다:
   ```bash
   git clone https://github.com/WFemin/dark-escape.git
   ```
3. 다른 PC에서 작업하기 전 항상 최신 코드를 받아옵니다:
   ```bash
   git pull
   ```
4. 게임 파일을 수정한 뒤 업로드하면 플레이 링크가 자동 업데이트됩니다:
   ```bash
   git add .
   git commit -m "업데이트 내용"
   git push
   ```

---

## 3. 플레이어 컴퓨터에 "앱"처럼 설치하기 (스팀 게임 느낌)

1. 크롬(Chrome) 또는 엣지(Edge)에서 https://wfemin.github.io/dark-escape/ 에 접속합니다.
2. 주소창 오른쪽의 **앱 설치 아이콘** 또는 로비 좌측 상단의 **`⬇ 앱 설치`** 버튼을 누릅니다.
3. 바탕화면과 시작 메뉴에 **DARK ESCAPE** 독립 실행 앱이 생성되며, 실행할 때마다 최신 버전으로 자동 동기화됩니다.
