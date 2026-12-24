# Novel Bridge Web v0.2

Node.js + Vite + vanilla JavaScript 기반의 스마트폰 소설 번역 앱입니다. 갤럭시 점프3(6GB RAM)에서 Qwen2.5 1.5B 모델을 WebLLM/WebGPU로 실행하도록 구성했습니다.

## 1. 설치 및 실행 (Windows)
기존에 PIXEL SURVIVAL 5를 개발했던 Node.js 환경을 그대로 사용할 수 있습니다. Android Studio, NDK, CUDA, Python, Ollama는 필요하지 않습니다.

1. ZIP 압축을 풉니다.
2. VS Code에서 **NovelBridge-Web** 폴더(이 README와 package.json이 있는 폴더)를 엽니다.
3. 터미널(CMD 또는 PowerShell)에서 다음 명령을 순서대로 실행합니다.

```cmd
node -v
npm.cmd install
npm.cmd run dev
```

Vite 7.2.2는 Node 20.19 이상 또는 22.12 이상을 요구합니다. 기존 Node 26도 사용할 수 있으나 문제가 있으면 지원되는 LTS로 전환합니다. PowerShell에서 npm.ps1 실행 정책 오류가 발생했던 경우 npm.cmd를 사용하면 됩니다.

터미널의 Local 주소(기본 http://localhost:5173/)를 PC의 Chrome에서 엽니다.

## 2. 휴대폰에서 테스트하기
WebGPU는 보안 컨텍스트가 필요합니다. PC localhost는 예외적으로 허용되지만, 휴대폰에서 PC 사설 IP(예: http://192.168.x.x:5173)로 접속한 경우 AI 실행은 보통 차단됩니다. 휴대폰에서는 **HTTPS 주소**를 사용해야 합니다.

### 무료 정적 배포(GitHub Pages)
이 프로젝트에는 미리 빌드한 dist와 GitHub Actions 설정이 포함되어 있습니다. 실제 GitHub 사이트는 아직 게시하지 않았습니다.

1. https://github.com 에서 본인 계정으로 공개 저장소(예: novelbridge-web)를 만듭니다. 공개 저장소에 넣는 것은 프로그램 소스만이며 소설 원문, 개인 백업, AI 모델 파일을 올리지 마세요.
2. GitHub 웹 인터페이스에서 소스 파일과 폴더를 업로드하거나 Git으로 프로젝트를 push합니다. **node_modules와 dist는 제외**합니다. 숨은 폴더 .github/workflows/pages.yml도 포함해야 합니다. Git 사용 시 아래 명령은 새 저장소에서만 실행합니다.

```cmd
git init
git add .
git commit -m "Initial Novel Bridge web app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/novelbridge-web.git
git push -u origin main
```

YOUR_USERNAME을 실제 GitHub 사용자명으로 바꿉니다. Git 로그인/저장소 인증은 GitHub의 지원 방식으로 직접 수행합니다.

3. 저장소 Settings → Pages → Build and deployment → Source에서 GitHub Actions를 선택합니다.
4. Actions 탭 → Deploy Novel Bridge 워크플로 → Run workflow를 선택합니다. 빌드 및 배포 완료 후 Pages에서 HTTPS URL을 확인합니다.
5. 갤럭시 점프3의 최신 Chrome에서 URL을 엽니다. Chrome 메뉴 → 앱 설치(또는 홈 화면에 추가).
6. AI 테스트 메뉴에서 먼저 **호환성 확인**. 이 버튼은 모델 파일을 다운로드하지 않습니다. WebGPU 또는 어댑터가 없으면 본체는 사용 가능하지만 로컬 AI 번역은 실행되지 않습니다.

### 최초 AI 로드
- WebGPU와 FP16 지원 확인 후 q4f16_1-MLC를 사용합니다. FP16 미지원이면 q4f32_1-MLC를 시도합니다. 두 형식을 사용자에게 구분하여 안내합니다.
- RAM 공유 방식, 드라이버, 브라우저 메모리 제한에 따라 초기화 실패 가능성이 있습니다. 단순 WebGPU 지원 표시가 AI 추론 성공을 보장하지 않습니다.
- 모델 리소스 파일을 다운로드하므로 Wi-Fi를 권장합니다. 스마트폰 내부 저장공간을 최소 4GB 정도 확보하세요. 브라우저 저장소 한도 수치는 휴대폰 실제 남은 용량이 아닙니다.
- 모델 설치 확인 대화상자를 승인한 뒤 진행률을 기다립니다. 저장공간 부족이나 초기화 오류는 오류 메시지를 확인하세요.
- **실제 번역 시험**을 실행하면 AI 결과와 생성에 걸린 시간이 화면에 표시됩니다. 테스트 문자열은 예시를 위해 새로 작성한 중국어 문장입니다.
- AI 다운로드(초기/캐시 삭제 후) 이외에는 원문과 번역이 서버로 전송되지 않습니다. 원문은 프로그램이 실행 중인 브라우저 메모리에서 모델로 전달됩니다.
- WebLLM은 브라우저 캐시를 사용합니다. 서비스 워커는 앱의 자체 정적 빌드 파일을 저장합니다. 브라우저 캐시 유지, 모델 전체 저장 및 오프라인 로딩 가능 여부는 실제 기기로 확인해야 합니다.

## 3. 작품 관리
서재 → 새 작품 → 회차 추가 → 번역 권한이 있는 중국어 원문 붙여넣기 또는 UTF-8 TXT → 용어 사전/작품 문체 등록 → AI 모델 로드 → 번역 시작. 
번역 작업은 각 문단 완료 시 IndexedDB에 저장됩니다. 중단 후 이어서 번역하면 미완료 문단만 처리합니다. 수동 수정은 저장된 번역 및 직전 번역 문맥에 반영됩니다. 확정 고유명사는 용어 사전에 등록해야 이후 회차 전체에 적용됩니다.
문단별 재번역은 성공 시에만 기존 번역을 업데이트합니다. 자동 검수는 한자 잔존, 번역 길이, 확정 용어 포함 여부를 검사하는 휴리스틱이라 오역을 모두 잡을 수 없습니다. 인물 관계와 회차 요약은 직접 입력하는 기본 버전입니다.
설정에서 전체 데이터 JSON 내보내기/복원 가능. 브라우저 데이터는 기기/주소(Origin)마다 별개입니다. 테스트 주소를 바꾸기 전에 백업하세요. 동일 주소를 여러 탭에서 동시에 편집하지 마세요.
앱/Chrome을 종료하거나 화면을 잠그면 모바일 브라우저가 작업을 중단할 수 있습니다. 이번 버전은 포그라운드 번역으로 설계했으며 백그라운드 다음 회차 자동 실행은 제공하지 않습니다.

## 4. 검증 / 명령
```cmd
npm.cmd test
npm.cmd run build
npm.cmd run preview
```
dist 폴더는 배포용입니다. 파일을 더블클릭하지 말고 웹서버로 열어야 합니다.
WebLLM 0.2.89 고정, Vite 7.2.2 고정, package-lock.json 포함. 외부 모델 파일을 ZIP에 포함하지 않았습니다.

## 5. 이번 버전 검증 결과
- npm install, Vite production build 성공.
- 6개 자동 테스트 통과: Unicode 원문 분할, 회차 진행 상태, 작품별 문맥 분리, 백업 데이터 검증, 휴리스틱 검수, 모의 DOM/IndexedDB를 이용한 작품·용어·회차 등록 및 수정 저장. 모의 DOM 테스트는 실제 브라우저와 GPU 테스트를 대신하지 않습니다.
- WebLLM 실제 패키지에서 q4f16_1-MLC / q4f32_1-MLC 모델 ID 및 Worker API 존재 확인.
- 이 환경의 Chromium 실행 파일 부재 및 브라우저 다운로드 차단으로 시각적 실브라우저 테스트는 미완료.
- 실제 갤럭시 점프3 GPU 추론, 모델 다운로드/오프라인 재로드 성능, GitHub Pages 게시 확인은 아직 필요합니다.
