import test from 'node:test';
import assert from 'node:assert/strict';
import {validate,rowFor,HEADERS,config} from '../lib/applications.mjs';
const good={name:'테스트',mobile:'010-1234-5678',email:'test@example.com',channels:'인스타그램',url:'https://www.instagram.com/example',alias:'테스트',audience:'0명 · 이제 시작해요',goal:'릴스 제작',requestId:'12345678-1234-4234-8234-123456789abc',consent:true,policyVersion:'v1'};
test('정상 신청과 행 순서',()=>{const data=validate(good,'v1');assert.equal(data.mobile,'01012345678');assert.equal(rowFor(data,'v1').length,HEADERS.length);assert.equal(rowFor(data,'v1')[2],'2기');});
test('동의 누락 및 과거 동의 버전 차단',()=>{for(const patch of [{consent:false},{policyVersion:'v0'}])assert.throws(()=>validate({...good,...patch},'v1'));});
test('변조한 선택값, 잘못된 URL, 초과 길이 차단',()=>{for(const patch of [{audience:'변조'},{channels:'없는채널'},{url:'javascript:alert(1)'},{goal:'a'.repeat(1001)},{requestId:'invalid'},{email:'invalid'}])assert.throws(()=>validate({...good,...patch},'v1'));});
test('미설정 접수 비활성화',()=>assert.equal(config({APPLICATION_ENABLED:'true'}).enabled,false));
