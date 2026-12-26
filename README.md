# VIP 컨시어지 홈페이지

클락·앙헬레스 방문 고객을 위한 VIP 컨시어지 홍보 및 상담 사이트입니다. 한국어(기본)와 영어, 관리자 페이지, 문의 접수를 포함합니다.

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Motion(Framer Motion) · Supabase

## 바로 실행하기

```bash
npm install
cp .env.example .env.local   # ADMIN_PASSWORD를 12자 이상으로 입력
npm run dev                  # http://localhost:3000, 관리자: /admin
```

Supabase 없이도 모든 기능이 작동하며, 데이터는 `.data/` 폴더에 저장됩니다. 개발이나 단일 서버용입니다.

## 운영 배포 (Vercel + Supabase)

Vercel 같은 서버리스 환경은 파일을 보관하지 않으므로 Supabase가 필요합니다.

1. [Supabase](https://supabase.com)에서 프로젝트를 만들고 SQL Editor에서 `supabase/migrations/0001_init.sql`을 실행합니다.
2. Authentication → Users에서 관리자 계정을 만들고, 공개 가입(Sign up)은 끕니다. 그다음 SQL Editor에서 관리자로 지정합니다.
   ```sql
   insert into public.admins select id from auth.users where email = '관리자 이메일';
   ```
3. Vercel 환경 변수에 `.env.example`의 `NEXT_PUBLIC_SITE_URL`과 `SUPABASE_*` 세 값을 넣고 배포합니다.
4. `/admin`에 로그인해 **기본 콘텐츠 불러오기**를 누릅니다. 이후 모든 문구와 이미지를 수정할 수 있습니다.
5. 문의를 이메일로도 받으려면 [Resend](https://resend.com) 키와 `INQUIRY_EMAIL_*`을 넣습니다.

## 공개 전에 채워야 할 정보

`/admin/settings`에서 입력합니다. 관리자 첫 화면에 빠진 항목이 표시됩니다.

- 카카오톡·텔레그램 주소, 전화번호, 이메일: 비어 있으면 해당 버튼은 문의 양식으로 연결됩니다.
- 브랜드 이름(현재 ‘THE CONCIERGE’는 임시 이름), 담당자 이름과 사진
- 상호, 인허가 번호, 개인정보 보호책임자
- 실제 사진: 지금 이미지는 직접 렌더링한 콘셉트 이미지입니다. 모두 바꾼 뒤 ‘콘셉트 이미지’ 안내를 끄세요.

개인정보처리방침과 이용약관은 초안입니다(`src/content/legal.ts`). 카지노·환전 안내와 광고 문구를 포함해 공개 전에 한국과 필리핀 법률 검토를 받으세요.

## 구조

| 위치 | 내용 |
| --- | --- |
| `src/content/` | 기본 문구와 이미지 목록, 화면 번역(`dictionary.ts`), 약관 |
| `src/app/(site)/[locale]/` | 방문자 페이지 |
| `src/app/(admin)/admin/` | 관리자 페이지와 서버 액션 |
| `src/components/site`, `admin` | 화면 구성 요소 |
| `src/lib/store/` | 저장소. Supabase와 로컬 파일이 같은 인터페이스를 씁니다 |
| `src/lib/admin/fields.ts` | 관리자 입력 항목 정의. 항목을 추가하면 양식과 검증이 함께 생깁니다 |
| `supabase/migrations/` | 테이블과 접근 권한(RLS) |
| `public/images/` | 이미지. `tools/renders/`의 Blender 스크립트로 만들었습니다 |

## 보안

- 문의 내용은 방문자 권한으로 읽거나 쓸 수 없고, 서버가 검증한 뒤에만 저장합니다.
- 모든 관리자 페이지와 작업은 요청마다 로그인을 확인합니다. `/admin`은 사이트에서 링크하지 않으며 검색에서 제외됩니다.
- 문의 양식은 IP별 횟수 제한과 스팸 방지 필드를 사용합니다. 횟수는 서버 인스턴스별로 셉니다.
- 보관 기간이 지난 문의는 관리자 첫 화면에서 한 번에 삭제합니다.

## 검사

```bash
npm run lint && npm run typecheck
npx playwright install chromium       # 처음 한 번
npm run build && npm run test:e2e     # 방문자·관리자 전 과정을 브라우저로 확인
```
