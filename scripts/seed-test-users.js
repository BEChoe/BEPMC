/**
 * scripts/seed-test-users.js
 * 기능 시험용 테스트 회원 8개 계정 생성 및 Supabase Cloud / Local DB 동기화 스크립트
 */
require('dotenv').config();
const { supabase, isSupabaseConfigured } = require('../data/supabaseClient');
const localStore = require('../data/store');
const enterprise = require('../data/enterpriseMemberService');
const memberSecurityService = require('../services/memberSecurityService');

const RAW_PASSWORD = process.env.SEED_TEST_PASSWORD;
if (!RAW_PASSWORD) {
  console.error('SEED_TEST_PASSWORD 환경 변수를 설정한 뒤 실행해주세요.');
  process.exit(1);
}
const PASSWORD_HASH = memberSecurityService.hashSecret(RAW_PASSWORD);

const now = new Date();
const oneMonthLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

const TEST_USERS = [
  // 1. 유료 기업 회원
  {
    username: 'spc1',
    password: PASSWORD_HASH,
    name: '박OO',
    email: 'spc1_safe@spc-safety.co.kr',
    role: 'paid_member',
    status: 'approved',
    memberType: 'CORPORATE',
    membershipTier: 'PAID',
    phone: '010-3848-9417',
    companyName: '(주)에스피씨안전건설',
    businessRegNo: '124-81-78901',
    corpRegNo: '110111-2345678',
    ceoName: '박OO',
    businessAddress: '서울특별시 서초구 서초대로 301, 5층',
    jobTitle: '안전보건총괄이사',
    managerPhone: '02-588-9417',
    primaryDomain: 'CONSTRUCTION',
    canUseCorporateSeal: true,
    paidProfileCompleted: true
  },
  {
    username: 'spc2',
    password: PASSWORD_HASH,
    name: '정OO',
    email: 'spc2_infra@spc-infra.com',
    role: 'paid_member',
    status: 'approved',
    memberType: 'CORPORATE',
    membershipTier: 'PAID',
    phone: '010-3849-9417',
    companyName: '(주)에스피씨인프라엔지니어링',
    businessRegNo: '214-86-65432',
    corpRegNo: '110111-9876543',
    ceoName: '정OO',
    businessAddress: '경기도 성남시 분당구 판교역로 146, 8층',
    jobTitle: '공사안전부장',
    managerPhone: '031-789-9417',
    primaryDomain: 'RAILWAY',
    canUseCorporateSeal: true,
    paidProfileCompleted: true
  },

  // 2. 유료 개인 회원 (안전 기술사 / 지도사)
  {
    username: 'paiduser1',
    password: PASSWORD_HASH,
    name: '최OO',
    email: 'paid1_pe@safetech.or.kr',
    role: 'paid_member',
    status: 'approved',
    memberType: 'INDIVIDUAL',
    membershipTier: 'PAID',
    phone: '010-4821-9417',
    companyName: '최OO 건설안전기술사사무소',
    businessRegNo: '108-25-33441',
    ceoName: '최OO',
    businessAddress: '서울특별시 강남구 테헤란로 152',
    nationalCertName: '건설안전기술사',
    nationalCertNo: '21-1-0842',
    jobTitle: '대표기술사',
    primaryDomain: 'CONSTRUCTION',
    canUseCorporateSeal: false,
    paidProfileCompleted: true
  },
  {
    username: 'paiduser2',
    password: PASSWORD_HASH,
    name: '강OO',
    email: 'paid2_pe@safetyguide.kr',
    role: 'paid_member',
    status: 'approved',
    memberType: 'INDIVIDUAL',
    membershipTier: 'PAID',
    phone: '010-5932-9417',
    companyName: '한국재해예방안전기술원',
    businessRegNo: '609-12-88771',
    ceoName: '강OO',
    businessAddress: '부산광역시 해운대구 센텀중앙로 78',
    nationalCertName: '산업안전지도사 (건설안전)',
    nationalCertNo: '2023-지도-0158',
    jobTitle: '선임지도사',
    primaryDomain: 'UNIVERSAL',
    canUseCorporateSeal: false,
    paidProfileCompleted: true
  },

  // 3. 무료 회원
  {
    username: 'user1',
    password: PASSWORD_HASH,
    name: '김OO',
    email: 'user1@bepmc-test.com',
    role: 'member',
    status: 'approved',
    memberType: 'INDIVIDUAL',
    membershipTier: 'FREE',
    phone: '010-1234-9417',
    primaryDomain: 'DAILY_LIFE'
  },
  {
    username: 'user2',
    password: PASSWORD_HASH,
    name: '이OO',
    email: 'user2@bepmc-test.com',
    role: 'member',
    status: 'approved',
    memberType: 'INDIVIDUAL',
    membershipTier: 'FREE',
    phone: '010-5678-9417',
    primaryDomain: 'CONSTRUCTION'
  },

  // 4. 유료 전환 예정 회원 (1개월 맛보기 회원)
  {
    username: 'tryuser1',
    password: PASSWORD_HASH,
    name: '한OO',
    email: 'try1@daeyang-safe.co.kr',
    role: 'member',
    status: 'approved',
    memberType: 'INDIVIDUAL',
    membershipTier: 'TRIAL',
    phone: '010-9111-9417',
    companyName: '대양종합건설 안전관리팀',
    primaryDomain: 'CONSTRUCTION',
    trialStatus: 'ACTIVE',
    trialStartedAt: now.toISOString(),
    trialExpiresAt: oneMonthLater.toISOString(),
    trialQuotaTotal: 30,
    trialQuotaUsed: 0,
    hasUsedTrial: true
  },
  {
    username: 'tryuser2',
    password: PASSWORD_HASH,
    name: '서OO',
    email: 'try2@railtech-pilot.kr',
    role: 'member',
    status: 'approved',
    memberType: 'INDIVIDUAL',
    membershipTier: 'TRIAL',
    phone: '010-9222-9417',
    companyName: '코레일테크 유지보수사업단',
    primaryDomain: 'RAILWAY',
    trialStatus: 'ACTIVE',
    trialStartedAt: now.toISOString(),
    trialExpiresAt: oneMonthLater.toISOString(),
    trialQuotaTotal: 30,
    trialQuotaUsed: 0,
    hasUsedTrial: true
  }
];

async function seedUsers() {
  console.log('=== 기능 시험용 회원 8개 계정 등록 시작 ===');
  console.log('공통 패스워드:', RAW_PASSWORD);

  const db = localStore.getDb();
  db.users = db.users || [];
  db.userExtendedMeta = db.userExtendedMeta || {};

  for (const u of TEST_USERS) {
    console.log(`\n[처리 중] ${u.username} (${u.name}, ${u.membershipTier})`);

    // 1. Supabase Cloud 등록 또는 업데이트
    let supabaseId = null;
    if (isSupabaseConfigured()) {
      try {
        const { data: existing, error: selectErr } = await supabase
          .from('users')
          .select('id, username')
          .eq('username', u.username);

        if (existing && existing.length > 0) {
          supabaseId = existing[0].id;
          const { error: updateErr } = await supabase
            .from('users')
            .update({
              password: u.password,
              name: u.name,
              email: u.email,
              role: u.role,
              status: u.status
            })
            .eq('id', supabaseId);

          if (updateErr) {
            console.error(`  - Supabase 업데이트 오류:`, updateErr.message);
          } else {
            console.log(`  - Supabase 업데이트 완료 (ID: ${supabaseId})`);
          }
        } else {
          const { data: inserted, error: insertErr } = await supabase
            .from('users')
            .insert([{
              username: u.username,
              password: u.password,
              name: u.name,
              email: u.email,
              role: u.role,
              status: u.status
            }])
            .select()
            .single();

          if (insertErr) {
            console.error(`  - Supabase 신규 추가 오류:`, insertErr.message);
          } else if (inserted) {
            supabaseId = inserted.id;
            console.log(`  - Supabase 신규 등록 완료 (ID: ${supabaseId})`);
          }
        }
      } catch (err) {
        console.error(`  - Supabase 처리 예외:`, err.message);
      }
    }

    // 2. 로컬 DB 동기화
    let localUser = db.users.find(x => x.username.toLowerCase() === u.username.toLowerCase());
    if (localUser) {
      localUser.name = u.name;
      localUser.email = u.email;
      localUser.password = u.password;
      localUser.role = u.role;
      localUser.status = u.status;
      if (supabaseId) localUser.id = supabaseId;
    } else {
      const nextId = supabaseId || (db.users.length > 0 ? Math.max(...db.users.map(x => x.id)) + 1 : 1);
      localUser = {
        id: nextId,
        username: u.username,
        password: u.password,
        name: u.name,
        email: u.email,
        role: u.role,
        status: u.status,
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19)
      };
      db.users.push(localUser);
    }

    // 3. 확장 메타데이터 (userExtendedMeta) 동기화
    db.userExtendedMeta[u.username.toLowerCase()] = {
      memberType: u.memberType,
      membershipTier: u.membershipTier,
      phone: u.phone,
      email: u.email,
      emailVerified: true,
      companyName: u.companyName || '',
      businessRegNo: u.businessRegNo || '',
      corpRegNo: u.corpRegNo || '',
      ceoName: u.ceoName || '',
      businessAddress: u.businessAddress || '',
      jobTitle: u.jobTitle || '',
      managerPhone: u.managerPhone || '',
      nationalCertName: u.nationalCertName || '',
      nationalCertNo: u.nationalCertNo || '',
      primaryDomain: u.primaryDomain || 'UNIVERSAL',
      canUseCorporateSeal: Boolean(u.canUseCorporateSeal),
      paidProfileCompleted: Boolean(u.paidProfileCompleted),
      trialStatus: u.trialStatus || 'NOT_STARTED',
      trialStartedAt: u.trialStartedAt || null,
      trialExpiresAt: u.trialExpiresAt || null,
      trialQuotaTotal: u.trialQuotaTotal || 30,
      trialQuotaUsed: u.trialQuotaUsed || 0,
      hasUsedTrial: Boolean(u.hasUsedTrial)
    };
  }

  localStore.saveDb(db);
  console.log('\n=== 전체 8개 시험용 회원 등록 및 동기화 완료! ===');
}

seedUsers().catch(err => {
  console.error('Seed script error:', err);
  process.exit(1);
});
