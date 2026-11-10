export const HEADERS = ['접수시각','접수번호','기수','상담상태','이름','휴대전화','이메일','운영채널','대표채널URL','활동명','팔로워·구독자수','참여목표','개인정보동의','동의버전','담당자','상담메모'];
export const CHANNELS = ['인스타그램','유튜브','틱톡','블로그','기타'];
export const AUDIENCES = ['0명 · 이제 시작해요','1명~999명','1천 명~1만 명 미만','1만 명~5만 명 미만','5만 명~10만 명 미만','10만 명 이상'];
export function config(env = process.env) {
  const enabled = env.APPLICATION_ENABLED === 'true' && ['GOOGLE_SHEETS_ID','GOOGLE_SERVICE_ACCOUNT_EMAIL','GOOGLE_PRIVATE_KEY','APPLICATION_BUSINESS_NAME','APPLICATION_RETENTION','APPLICATION_POLICY_VERSION'].every(k => env[k]?.trim());
  return {enabled:Boolean(enabled), businessName:env.APPLICATION_BUSINESS_NAME || '',retention:env.APPLICATION_RETENTION || '',policyVersion:env.APPLICATION_POLICY_VERSION || ''};
}
export function validate(input, policyVersion) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('입력 내용을 확인해 주세요.');
  const result = {};
  const limits = {name:80,mobile:24,email:254,channels:150,url:2048,alias:100,audience:80,goal:1000,requestId:36};
  for (const [key,limit] of Object.entries(limits)) {
    if (typeof input[key] !== 'string' || !input[key].trim() || input[key].length > limit || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(input[key])) throw Error('입력 내용을 확인해 주세요.');
    result[key] = input[key].trim();
  }
  result.mobile = result.mobile.replace(/[\s()-]/g,'').replace(/^\+82(?:0)?/,'0');
  if (!/^01(?:0\d{8}|[16789]\d{7,8})$/.test(result.mobile)) throw Error('휴대전화 번호를 확인해 주세요.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email)) throw Error('이메일을 확인해 주세요.');
  let url; try { url = new URL(result.url); } catch { throw Error('채널 주소를 확인해 주세요.'); }
  if (!['http:','https:'].includes(url.protocol) || !url.hostname.includes('.') || url.username || url.password) throw Error('채널 주소를 확인해 주세요.');
  const channels = result.channels.split(',').map(s=>s.trim());
  if (channels.some(c=>!CHANNELS.includes(c)) || new Set(channels).size !== channels.length || !AUDIENCES.includes(result.audience)) throw Error('선택한 채널과 구독자 수를 확인해 주세요.');
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(result.requestId)) throw Error('신청 화면을 새로 열어 주세요.');
  if (input.consent !== true || input.policyVersion !== policyVersion) throw Error('개인정보 안내를 확인하고 동의해 주세요.');
  return result;
}
export function rowFor(data, policyVersion) {
  return [new Date().toISOString(),data.requestId,'2기','신규',data.name,data.mobile,data.email,data.channels,data.url,data.alias,data.audience,data.goal,'동의',policyVersion,'',''];
}
