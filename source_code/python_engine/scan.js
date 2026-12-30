async ({ ds, maxPages }) => {
  const HEADERS = { 'x-ig-app-id': '936619743392459', 'x-requested-with': 'XMLHttpRequest', 'accept': '*/*' };
  const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
  const report = (pct, curr, tot, phase, msg) => {
    if (window.report_scan_progress) {
      window.report_scan_progress({
        percent: Math.min(100, Math.max(0, Math.round(pct))),
        current: curr, total: tot, phase, message: msg
      });
    }
  };
  const slim = (u) => ({
    id: String(u.pk || u.id),
    username: u.username,
    full_name: u.full_name || '',
    profile_pic_url: u.profile_pic_url || '',
    is_verified: !!u.is_verified,
    is_private: !!u.is_private
  });

  ds = ds || document.cookie.match(/ds_user_id=([0-9]+)/)?.[1];
  if (!ds) return { error: '⚠️ ไม่พบ Session บัญชีผู้ใช้ (กรุณาเปิดหน้าต่าง Instagram แล้วตรวจสอบว่าเข้าสู่ระบบเรียบร้อย)' };

  report(2, 0, 0, 'init', 'กำลังเตรียมการสแกน (2%)...');

  let followingTarget = 0, followersTarget = 0;
  try {
    const r = await fetch(`/api/v1/users/${ds}/info/`, { credentials: 'include', headers: HEADERS });
    if (r.ok) {
      const text = await r.text();
      if (text && !text.trim().startsWith('<')) {
        const u = JSON.parse(text)?.user;
        followingTarget = u?.following_count || 0;
        followersTarget = u?.follower_count || 0;
      }
    }
  } catch (e) {}

  const totalTarget = followingTarget + followersTarget;
  let totalFetched = 0;
  report(5, 0, totalTarget, 'start', totalTarget > 0 ? `พบข้อมูลทั้งหมด ${totalTarget} คน (เริ่มสแกน 5%)...` : 'เริ่มดึงรายชื่อ (5%)...');

  const grab = async (ep) => {
    const all = [];
    let mx = null;
    const label = ep === 'following' ? 'Following' : 'Followers';
    const q = ep === 'followers' ? 'count=20&search_surface=follow_list_page' : 'count=20';
    for (let i = 0; i < maxPages; i++) {
      const url = `/api/v1/friendships/${ds}/${ep}/?${q}` + (mx ? `&max_id=${encodeURIComponent(mx)}` : '');
      let r, text;
      try {
        r = await fetch(url, { credentials: 'include', headers: HEADERS });
        text = await r.text();
      } catch (netErr) {
        return { error: '⚠️ การเชื่อมต่อไปยัง Instagram ขัดข้อง: ' + (netErr?.message || netErr) };
      }

      if (r.status === 400 || r.status === 429) {
        try {
          const e = JSON.parse(text);
          if (e.message === 'feedback_required' || e.is_spam || e.feedback_title) {
            return { error: '🛡️ Instagram จำกัดความถี่ชั่วคราว (Action Block)\n\n• แนะนำพักการสแกน 1–2 ชั่วโมง หรือเปิด Instagram เพื่อกดยืนยันปุ่มแจ้งเตือน' };
          }
        } catch (e) {}
        return { error: '⚠️ Instagram แจ้งจำกัดความถี่ (HTTP ' + r.status + ') กรุณารอสักครู่' };
      }

      if (!text || text.trim().startsWith('<') || r.redirected) {
        return { error: '🛡️ บัญชีติดข้อจำกัดความถี่จาก Instagram (Cooldown)\n\n• แนะนำพัก 1–2 ชั่วโมง แล้วเปิดหน้า Instagram เพื่อตรวจสถานะ\n• ระบบหยุดอัตโนมัติเพื่อความปลอดภัยของบัญชี' };
      }

      let j;
      try { j = JSON.parse(text); }
      catch (e) { return { error: '⚠️ ไม่สามารถอ่านข้อมูล JSON จาก Instagram ได้ กรุณารีเฟรชเซสชัน' }; }

      if (!r.ok || !Array.isArray(j?.users) || j.status === 'fail') {
        return { error: 'ข้อมูลไม่ครบ จึงเก็บผลสแกนเดิมไว้' };
      }
      if (j.users.length) {
        for (const u of j.users) all.push(slim(u));
        totalFetched += j.users.length;
      }

      const pct = totalTarget > 0
        ? Math.min(94, 5 + (totalFetched / totalTarget) * 90)
        : 5 + Math.min(0.9, all.length / (all.length + 30)) * 85;
      report(pct, totalFetched, totalTarget, ep,
        totalTarget > 0
          ? `กำลังดึง ${label} (${all.length} คน) — รวม ${totalFetched}/${totalTarget} (${Math.round(pct)}%)`
          : `กำลังดึง ${label} (${all.length} คน) — ${Math.round(pct)}%`);

      if (!j.next_max_id) return all;
      if (i + 1 >= maxPages) break;
      mx = j.next_max_id;
      await sleep(350 + Math.random() * 250);
    }
    return { error: 'สแกนไม่ครบทุกหน้า จึงเก็บผลสแกนเดิมไว้' };
  };

  const following = await grab('following');
  if (following.error) return following;
  await sleep(400 + Math.random() * 200);
  const followers = await grab('followers');
  if (followers.error) return followers;

  report(95, totalFetched, totalTarget, 'compare', 'กำลังวิเคราะห์บัญชีที่ไม่ติดตามกลับ (95%)...');
  return { my_id: ds, following, followers };
}
