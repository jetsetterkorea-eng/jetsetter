import {config,validate} from '../lib/applications.mjs';
import {saveApplication} from '../lib/sheets.mjs';
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  const settings = config();
  if (req.method === 'GET') return res.status(200).json(settings);
  if (req.method !== 'POST') { res.setHeader('Allow','GET, POST'); return res.status(405).json({error:'허용하지 않는 요청입니다.'}); }
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  let origin; try { origin = new URL(req.headers.origin).host; } catch { origin = ''; }
  if (!host || origin !== host || !/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return res.status(403).json({error:'신청 페이지에서 다시 시도해 주세요.'});
  if (!settings.enabled) return res.status(503).json({error:'신청 접수를 준비 중입니다. 잠시 후 다시 확인해 주세요.'});
  let data;
  try {
    const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    if (!raw || Buffer.byteLength(raw)>16000) return res.status(413).json({error:'입력 내용이 너무 깁니다.'});
    data = validate(typeof req.body === 'string' ? JSON.parse(req.body) : req.body,settings.policyVersion);
  } catch(error) { return res.status(400).json({error:error.message}); }
  try {
    await saveApplication(data,settings.policyVersion);
    return res.status(200).json({ok:true,requestId:data.requestId});
  } catch { return res.status(503).json({error:'저장 여부를 확인하지 못했어요. 입력 내용을 유지한 채 다시 신청해 주세요.'}); }
}
