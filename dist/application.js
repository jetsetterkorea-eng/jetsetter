(() => {
  const root = document.querySelector('#apply');
  const form = root.querySelector('form');
  const button = root.querySelector('#application-submit');
  const consent = root.querySelector('#application-consent');
  const feedback = root.querySelector('.jaf-feedback');
  let settings, pending = false, completed = false, requestId, previousPayload;
  const update = () => {button.disabled = !settings?.enabled || !consent.checked || pending || completed;};
  consent.addEventListener('change',update);
  async function load() {
    try {
      const response = await fetch('/api/applications',{cache:'no-store',signal:AbortSignal.timeout(10000)});
      if (!response.ok) throw Error();
      settings = await response.json();
      root.querySelector('#jaf-note').textContent = settings.enabled ? '작성 내용을 확인한 뒤 신청해 주세요. 상담 후 최종 등록을 결정합니다.' : '현재 신청 접수를 준비 중이에요. 입력 내용은 아직 전송되지 않습니다.';
      root.querySelector('#application-privacy').textContent = settings.enabled ? `${settings.businessName}에서 아카데미 신청 확인과 상담을 위해 이름, 휴대전화, 이메일, 운영 채널, 채널 주소, 활동명, 팔로워·구독자 수, 참여 목표를 수집·이용합니다. 보유기간: ${settings.retention}. 동의를 거부할 수 있으며, 거부 시 신청이 어렵습니다.` : '접수가 활성화되면 개인정보 수집·이용 안내를 확인할 수 있습니다.';
    } catch {root.querySelector('#jaf-note').textContent = '신청 연결 상태를 확인하지 못했어요. 새로고침 후 다시 확인해 주세요.';}
    update();
  }
  button.addEventListener('click',async () => {
    if (button.disabled) return;
    const data = Object.fromEntries(['name','mobile','email','url','alias','audience','goal'].map(key=>[key,form.elements.namedItem(key).value.trim()]));
    data.channels = [...form.querySelectorAll('[name="channels"]:checked')].map(input=>input.value).join(', ');
    const payload = JSON.stringify(data);
    if (previousPayload !== payload) {requestId = crypto.randomUUID(); previousPayload = payload;}
    pending = true; update(); button.textContent='신청 중…'; feedback.textContent='신청 내용을 저장하고 있어요.';
    try {
      const response = await fetch('/api/applications',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,requestId,consent:consent.checked,policyVersion:settings.policyVersion}),signal:AbortSignal.timeout(25000)});
      const result = await response.json();
      if (!response.ok || !result.ok) throw Error(result.error || '접수에 실패했어요. 다시 신청해 주세요.');
      completed=true;
      feedback.textContent=`2기 신청이 접수됐어요. 접수번호: ${result.requestId}. 담당자가 확인 후 연락드립니다.`;
      root.querySelectorAll('[data-jaf-go]').forEach(control=>{control.disabled=true;});
      button.textContent='신청 완료';
    } catch(error) {
      feedback.textContent=error.name==='TimeoutError' ? '응답을 확인하지 못했어요. 입력 내용은 유지됩니다. 다시 신청하면 중복 저장을 확인합니다.' : (error.message || '접수에 실패했어요. 다시 신청해 주세요.');
      button.textContent='다시 신청하기';
    } finally {pending=false;update();}
  });
  load();
})();
