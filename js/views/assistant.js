/* =========================================================
   GIAI ĐOẠN 7 — TRỢ LÝ AURA (views/assistant.js)
   Trả lời thông minh bằng tiếng Việt từ dữ liệu thực của Khanh
   + hỗ trợ tùy chọn kết nối API LLM (tự dự phòng khi offline).
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Assistant = (function () {
  const esc = window.Aura.esc;
  const QUICK_PROMPTS = [
    'Hôm nay mình nên mặc gì?',
    'Cho mình bài tập 15 phút tại nhà',
    'Tư vấn kiểu tóc hợp với mình',
    'Nấu món gì từ ức gà & trứng?',
    'Hôm nay hơi mệt — chỉnh lại lịch giúp mình',
    'Lập thử thách sống khỏe 30 ngày',
    'Đôi giày nào hợp với đồ hôm nay?'
  ];

  function generateLocalReply(prompt) {
    const q = prompt.toLowerCase();
    const S = window.Aura.Storage;
    const D = window.Aura.Data;
    const profile = S.get('profile');
    const log = S.getDayLog();
    const styleCtx = S.get('styleContext');
    const outfit = D.getOutfitRecommendation(styleCtx, profile);
    const grooming = S.get('grooming');

    // Xét "giày" trước "đồ": "Đôi giày nào hợp với đồ hôm nay?" là câu hỏi về giày
    if (q.includes('giày') || q.includes('shoe')) {
      return `👟 Gợi ý chọn giày hợp phong cách của Khanh (Casual / Smart Casual / Formal):\n• Casual & Smart Casual: Sneaker da trắng tối giản — sạch sẽ, dễ phối và giúp chân trông dài hơn khi mặc quần Chino ống đứng.\n• Công sở / Ăn tối / Trời mưa: Loafer da lộn nâu Espresso hoặc giày da tối màu.\n• Với bộ hôm nay (${outfit.title}): Nên đi ${outfit.shoes}.`;
    }

    if (q.includes('mặc gì') || q.includes('outfit') || /(^|\s)đồ(?!\s*ăn)(?=[\s?!.,]|$)/.test(q)) {
      return `👕 Gợi ý trang phục hôm nay cho ${profile.name} (${styleCtx.weather} · ${styleCtx.occasion}):\n• Áo: ${outfit.top}\n• Quần: ${outfit.bottom}\n• Giày: ${outfit.shoes}\n\n📏 Mẹo tôn dáng (${profile.heightCm}cm / ${profile.weightKg}kg): ${outfit.fitAdvice}`;
    }

    if (q.includes('15') || q.includes('tập') || q.includes('workout')) {
      return `🏋️ Bài tập 15 phút tại nhà cho Khanh (dùng Tạ đơn + Dây kháng lực + Xà đơn):\nTập 3 vòng (40 giây tập / 20 giây nghỉ):\n1. Squat cầm tạ đơn trước ngực (đốt mỡ + chân khỏe)\n2. Đẩy tạ đơn nằm sàn (ngực & bảo vệ vai)\n3. Kéo dây kháng lực mở vai (chỉnh tư thế lưng)\n4. Kéo xà trợ lực dây hoặc treo xà 25s (lưng chữ V)\n5. Dead Bug chậm (siết cơ lõi core)\n\nMẹo: Vào tab Thể chất → Bài tập để bật đồng hồ đếm ngược ngay nhé!`;
    }

    if (q.includes('tóc') || q.includes('hair')) {
      const recs = D.getHairstyleRecommendations(grooming);
      return `💈 Gợi ý kiểu tóc cho dáng mặt ${grooming.faceShape} (chất tóc ${grooming.hairTexture}):\n1. ${recs[0].name} — ${recs[0].why}\n2. ${recs[1].name} — ${recs[1].why}\n\nMẹo thời tiết ẩm Việt Nam: Sấy nhẹ dựng phần mái và dùng sáp mờ (matte clay) thay vì gel bóng để tóc giữ phồng tự nhiên.`;
    }

    if (q.includes('nấu') || q.includes('ăn') || q.includes('gà') || q.includes('trứng')) {
      return `🥗 Gợi ý món Việt giàu đạm cho Khanh (~450–520 kcal · ~35g+ đạm):\n• Ức gà áp chảo sả ớt + Cơm gạo lứt + Cải thìa / bông cải luộc\n• 3 quả trứng ốp la ít dầu + Bánh mì nguyên cám + Dưa leo cà chua\n• Phở gà ta (gọi nhiều ức gà, nửa bánh phở, bỏ da)\n• Buổi tối nhẹ bụng: Gỏi cuốn tôm thịt nạc hoặc Canh chua cá lóc.`;
    }

    if (q.includes('mệt') || q.includes('chỉnh') || q.includes('tired')) {
      S.updateDayLog({ feeling: 'tired' });
      return `🌿 Mình đã chuyển trạng thái hôm nay sang "Hơi mệt" và làm nhẹ Kế hoạch ngày cho Khanh:\n• Đổi buổi tập nặng sang 15 phút giãn cơ mở hông, vai + kéo dây kháng lực nhẹ.\n• Đi bộ thong thả 10 phút ngoài trời hít thở sâu.\n• Uống thêm 500ml nước (hiện tại ${log.water || 0}L) và cố gắng ngủ sớm lúc 22:45 tối nay nhé.`;
    }

    if (q.includes('30') || q.includes('thử thách') || q.includes('challenge')) {
      return `🔥 Thử thách Aura 30 ngày cho Khanh (${profile.weightKg}kg → gọn khỏe & săn chắc):\n• Tuần 1 (Nền tảng): Uống đủ 3L nước/ngày + 7.500 bước + 3 buổi tập tạ/dây tại nhà.\n• Tuần 2 (Tư thế & Ăn uống): Thêm 5 phút treo xà + giãn vai mỗi ngày + bữa ăn ưu tiên đạm Việt.\n• Tuần 3 (Tăng sức bền): Nâng đi bộ ngoài trời lên 8.500–9.500 bước + 4 buổi tập.\n• Tuần 4 (Hoàn thiện): Khóa lịch ngủ 7.5 giờ + cắt tóc gọn + lưu 4 bộ đồ ruột.\n\nMục tiêu 30 ngày: Giảm 2–3.5kg mỡ thừa, vai lưng thẳng hơn rõ rệt và tinh thần cực sảng khoái!`;
    }

    return `🌿 Tổng quan hôm nay của ${profile.name}:\n• Tiến độ: ${S.getDailyProgressPercent()}% · Nước: ${log.water || 0}/${profile.waterTargetL}L · Bước chân: ${(log.steps || 0).toLocaleString('vi-VN')} · Giấc ngủ: ${log.sleep || 0}g\n• Khanh có thể hỏi mình: hôm nay mặc gì, bài tập 15 phút tại nhà, tư vấn kiểu tóc, nấu món gì tốt sức khỏe, chọn giày, hoặc nhờ chỉnh lịch khi mệt nhé!`;
  }

  async function askAura(prompt) {
    const S = window.Aura.Storage;
    const ai = S.get('aiSettings');
    if (ai && ai.apiEndpoint && ai.apiKey) {
      try {
        const profile = S.get('profile');
        const log = S.getDayLog();
        const res = await fetch(ai.apiEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${ai.apiKey}`
          },
          body: JSON.stringify({
            model: ai.model || 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content: `Bạn là Aura, trợ lý sống khỏe, thể hình & phong cách ấm áp bằng tiếng Việt cho ${profile.name}. Hồ sơ: ${JSON.stringify(profile)}. Nhật ký hôm nay: ${JSON.stringify(log)}.`
              },
              { role: 'user', content: prompt }
            ]
          })
        });
        if (res.ok) {
          const json = await res.json();
          const content = json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content;
          if (content) return content;
        }
      } catch (_err) {}
    }
    return generateLocalReply(prompt);
  }

  function open() {
    const S = window.Aura.Storage;
    const ai = S.get('aiSettings');
    const modeLabel = (ai && ai.apiEndpoint && ai.apiKey) ? 'Đã kết nối AI API (có dự phòng offline)' : 'Chế độ thông minh Offline';

    function renderBubbles(history) {
      return history.map((m) => `<div class="chat-bubble ${m.role === 'user' ? 'user' : 'bot'}">${esc(m.text)}</div>`).join('');
    }

    const html = `
      <div class="stack-md">
        <div class="row-between">
          <div>
            <div class="section-eyebrow">${modeLabel}</div>
            <h2 class="section-title">✨ Trợ lý Aura</h2>
          </div>
          <button class="btn-icon" data-close-modal="1" aria-label="Đóng">✕</button>
        </div>

        <div class="row-wrap" style="gap:6px;">
          ${QUICK_PROMPTS.map((q) => `
            <button class="chip" style="font-size:12px; padding:5px 10px;" data-quick-ask="${q}">${q}</button>
          `).join('')}
        </div>

        <div class="chat-log" id="aura-chat-log">
          ${renderBubbles(S.get('chatHistory'))}
        </div>

        <form id="aura-chat-form" class="row">
          <input class="input" name="msg" placeholder="Hỏi Aura bất cứ điều gì (phối đồ, tập luyện, món ăn, lịch trình)..." required autocomplete="off">
          <button class="btn btn-primary" type="submit">Gửi</button>
        </form>
      </div>
    `;

    window.Aura.App.openModal(html, (sheet) => {
      const logEl = sheet.querySelector('#aura-chat-log');
      if (logEl) logEl.scrollTop = logEl.scrollHeight;

      function syncChatDOM() {
        if (!logEl) return;
        logEl.innerHTML = renderBubbles(S.get('chatHistory'));
        logEl.scrollTop = logEl.scrollHeight;
      }

      async function handleSend(text) {
        const clean = text.trim();
        if (!clean) return;
        S.update('chatHistory', (h) => [...h, { role: 'user', text: clean }]);
        syncChatDOM();
        const reply = await askAura(clean);
        S.update('chatHistory', (h) => [...h, { role: 'bot', text: reply }]);
        syncChatDOM();
        window.Aura.App.render();
      }

      sheet.querySelectorAll('[data-quick-ask]').forEach((b) => {
        b.addEventListener('click', () => handleSend(b.dataset.quickAsk));
      });

      sheet.querySelector('#aura-chat-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const input = e.target.elements.msg;
        const val = input.value;
        input.value = '';
        handleSend(val);
      });
    });
  }

  return { open };
})();
