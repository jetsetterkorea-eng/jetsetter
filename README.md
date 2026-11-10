# 젯셋터 크리에이터 아카데미 2기

요미맘 에어로케이 항공 특집 누적 11억 원 반영. 모집·신청은 2기로 변경했으며 기존 교육생 영상의 1기 출처는 유지합니다.

## 접수 연결

`docs/academy-applications-2.xlsx`를 Google Drive에 업로드한 후 Google 스프레드시트로 저장합니다. `신청접수` 탭과 A~P 헤더 순서를 유지합니다. 웹 신청은 이 구글 시트로 저장되며, 엑셀 파일은 업로드용 양식입니다.

허니스드메와 같은 접수용 서비스 계정에 새 시트의 편집 권한을 부여합니다. 기존 시트 ID는 사용하지 않습니다. 인증 키는 저장소에 올리지 않습니다.

Vercel에서 이 프로젝트 폴더를 Root Directory로 지정합니다. Framework: Other, Build: npm run build, Output: dist, Node: 22.x. `vercel.json`에도 반영되어 있습니다.

`.env.example`에 있는 환경변수를 Vercel에 설정합니다. `APPLICATION_RETENTION`은 운영자가 정한 실제 보유·파기 기간이며 현재 미설정입니다. 사업자명, 보유기간, 동의 버전, 인증정보, 시트 연결을 모두 확인한 뒤 `APPLICATION_ENABLED=true`로 배포합니다. 설정 전에는 접수가 비활성화됩니다.

`GET /api/applications`에서 enabled:true를 확인하고, 테스트임을 명시한 신청 1건으로 실제 시트 저장을 확인합니다. 브라우저는 서버 저장이 확인된 경우에만 접수 완료를 표시합니다.

재시도는 접수번호별 고유 named range와 행 저장을 한 번의 batchUpdate로 처리합니다. 동일 내용의 재시도는 같은 번호를 사용하며 시트에서 해당 이름 범위를 삭제하지 않습니다. 고객에게 시트 내용이나 인증정보를 반환하지 않습니다. 입력값은 수식이 아닌 문자열로 기록합니다.

상담상태·담당자·상담메모는 운영자가 시트에서 관리합니다. Preview에서는 APPLICATION_ENABLED=false로 유지하거나 시험용 시트를 사용합니다.

## 검증

`npm ci && npm run build && npm test`

입력 검증과 동의 검증 테스트는 실제 Google 시트에 데이터를 쓰지 않습니다. 실계정 연결과 배포는 별도 확인이 필요합니다.
