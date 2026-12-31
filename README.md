# 이범석 아카이브 — Google Play 등록용 저장소

기자·작가 **이범석**의 공식 아카이브 앱 **「이범석 아카이브」**(v1.0.0)를 Google Play에 올리기 위한 공개 저장소입니다.

- **앱 이름**: 이범석 아카이브
- **패키지 ID**: `kr.mediaon.leebeomseok`
- **버전**: 1.0.0 (versionCode 1)
- **성격**: 무료 · 광고 없음 · 인앱 결제 없음 · 개인정보 미수집

---

## 공개 주소 (GitHub Pages)

| 용도 | 주소 |
|---|---|
| 개인정보처리방침 (Play Console 입력용) | https://lbsnews4113-boop.github.io/leebeomseok-archive/privacy_policy.html |
| 앱 본체 (PWA · 오프라인 설치형) | https://lbsnews4113-boop.github.io/leebeomseok-archive/www/ |
| 디지털 자산 링크 (TWA용 템플릿) | https://lbsnews4113-boop.github.io/leebeomseok-archive/www/.well-known/assetlinks.json |

> 개인정보처리방침 시행일: **2027년 1월 1일** · 문의: news4113@daum.net / 010-7519-4113

---

## 저장소 구조

```
leebeomseok-archive/
├── README.md                       이 문서
├── privacy_policy.html             개인정보처리방침 (단일 HTML · 외부 리소스 없음)
├── .nojekyll                       GitHub Pages가 Jekyll 처리 없이 파일을 그대로 서빙
├── .gitignore                      키스토어·로컬 빌드 산출물 제외
├── package.json                    Capacitor 프로젝트 설정
├── capacitor.config.json           앱 ID(appId) · 이름 · webDir(www)
├── assetlinks.json                 디지털 자산 링크 템플릿 (지문 2개 채워 넣기)
├── .github/workflows/
│   ├── create-keystore.yml         (1회) 업로드용 서명 키스토어 생성
│   └── android-aab.yml             서명된 Android AAB(.aab) 빌드
└── www/
    ├── index.html                  앱 본체 (v4 · 3D 캐릭터 인사 · SNS · 노래 · 도서 · 의뢰 · 강의)
    ├── manifest.webmanifest        PWA 매니페스트
    ├── sw.js                       서비스 워커 (오프라인 캐시)
    ├── pwa.js                      서비스 워커 등록
    ├── icons/                      앱 아이콘 3종 (192 · 512 · maskable 512)
    ├── .well-known/assetlinks.json 디지털 자산 링크 템플릿
    └── assets/                     캐릭터·표지·미리보기·곡 스프라이트 등 60개 파일
```

---

## GitHub Actions로 서명된 `.aab` 만들기 (Capacitor · 서버 불필요)

앱 파일이 앱 안에 들어가는 Capacitor 방식이라 호스팅·assetlinks 검증이 필요 없습니다.

### 1) 업로드용 키스토어 만들기 (최초 1회)

1. 저장소 **Actions** 탭 → **Create upload keystore** → **Run workflow**
2. 비밀번호(영문·숫자 12자 이상 권장)를 입력해 실행
3. 끝나면
   - **Summary**에 찍힌 **base64 문자열**을 복사
   - Artifacts의 **`upload-keystore.zip`** 안 `upload-keystore.jks`를 내려받아 안전한 곳에 **2곳 이상 백업**
   - (키스토어와 비밀번호를 잃어버리면 같은 앱을 다시 올릴 수 없습니다)

### 2) Secret 4개 등록

저장소 **Settings → Secrets and variables → Actions → New repository secret**:

| Secret 이름 | 값 |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | 1)에서 나온 base64 문자열 |
| `ANDROID_STORE_PASSWORD` | 1)에서 정한 비밀번호 |
| `ANDROID_KEY_ALIAS` | `upload` |
| `ANDROID_KEY_PASSWORD` | 1)에서 정한 비밀번호 |

### 3) `.aab` 빌드

1. **Actions** 탭 → **Build Android AAB (Capacitor)** → **Run workflow** (5~10분)
2. 끝나면 Artifacts **`app-release-aab`** 안의 **`app-release.aab`** 를 내려받아 Google Play Console에 업로드

> ⚠️ 이 저장소에는 키스토어·비밀번호·토큰 같은 비밀값이 **전혀 들어 있지 않습니다.**
> Secret은 GitHub 저장소 설정에만 보관되며, 키스토어 파일은 절대 커밋하지 마세요.

### (대안) 내 PC에서 Android Studio로 직접 빌드

```bash
npm install
npx cap add android      # 최초 1회
npx cap sync android     # www/ 변경사항 반영
npx cap open android     # Android Studio에서 Build → Generate Signed App Bundle
```

결과물: `android/app/build/outputs/bundle/release/app-release.aab`

---

## 앱을 고쳐서 새 버전을 낼 때

1. `www/index.html` 또는 `www/assets/` 를 새 내용으로 바꿉니다.
2. `www/sw.js` 맨 위 `CACHE = 'leebeomseok-archive-v1'` → `v2` 로 올립니다. (캐시 갱신)
3. 버전을 올립니다.
   - `package.json` 의 `"version": "1.0.0"` → `"1.0.1"`
   - `.github/workflows/android-aab.yml` 의 `Set version` 단계에서 versionCode·versionName 수정
4. 다시 빌드해 새 `.aab` 를 Play Console에 올리고 출시 노트를 씁니다.

---

## 참고

- 개인정보처리방침 원본: `privacy_policy.html` (단일 파일 · 외부 리소스 없음)
- 앱은 개인정보를 수집·저장·전송하지 않으며, 회원가입·로그인·광고·분석 도구가 없습니다.
- 문의: news4113@daum.net · 010-7519-4113 · https://media-on.kr
