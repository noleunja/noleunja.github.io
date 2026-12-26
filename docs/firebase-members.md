# 노른자 플레이 Firebase 설정

1. 노른자 플레이 전용 Firebase 프로젝트에 웹 앱을 등록한다. **Authentication → Sign-in method**에서 Google을 활성화하고 **Settings → Authorized domains**에 `play.noleunja.com`을 추가한다. Firebase Hosting으로 기존 사이트를 옮길 필요는 없다.
2. Cloud Firestore 기본 데이터베이스를 프로덕션 모드로 만들고 이 저장소의 `firestore.rules`를 배포한다. 이 규칙 파일은 노른자 플레이 전용 DB 기준이다. 다른 서비스와 DB를 공유한다면 기존 규칙에 두 컬렉션의 규칙을 통합한다.
3. Firebase 콘솔에서 `playInvites/{소문자 Google 이메일}` 문서를 만들고 불리언 `active`를 `true`로 설정한다. 이메일 목록과 초대 권한은 클라이언트에 공개하지 않는다. `active: false`로 전환하면 해당 계정의 회원 문서 접근이 중지된다.
4. Firebase 웹 앱의 공개 SDK 설정 객체를 `assets/firebase-web-config.js`의 `firebaseConfig`에 넣는다. `apiKey`, `authDomain`, `projectId`, `appId`가 필요하다. 서비스 계정 키와 OAuth 클라이언트 시크릿은 웹 파일이나 저장소에 넣지 않는다.
5. 승인된 계정으로 첫 로그인, 재로그인, 별명 변경, 로그아웃을 확인한다. 승인되지 않은 Google 계정은 Firebase Authentication에 인증 기록이 생길 수 있지만, `playMembers/{uid}` 가입은 Firestore 규칙이 거부한다.

회원 문서에는 인증 이메일, 별명, 최초 생성 시각을 저장한다. 별명은 가입 시 자동 생성되고 프로필에서 수정할 수 있다. 공개 카탈로그는 계정이 없어도 이용할 수 있다.
