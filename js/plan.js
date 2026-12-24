/* =========================================================
   Bước 2.2 — Sinh kế hoạch ngày tự động (plan.js)
   Tạo lịch trình Sáng / Trưa & Chiều / Tối / Trước khi ngủ
   dựa trên hồ sơ, giấc ngủ hôm trước và cảm nhận hôm nay.
   ========================================================= */

window.Aura = window.Aura || {};

window.Aura.Plan = (function () {
  function generateDailyPlan(profile, yesterdayLog, todayLog) {
    const ySleep = (yesterdayLog && yesterdayLog.sleep) || 0; // 0 = chưa ghi nhận
    const feeling = (todayLog && todayLog.feeling) || 'normal';
    const lowSleep = ySleep > 0 && ySleep < 6.5;
    const lowEnergy = feeling === 'tired' || feeling === 'sore' || lowSleep;

    const dow = new Date().getDay();
    const weekly = window.Aura.Data.getAdjustedWeeklyPlan(lowEnergy ? 'tired' : feeling, profile.freeTimeMins || 40);
    const todaySession = weekly.find((w) => w.dayIdx === dow) || weekly[0];

    const feelingLabel = feeling === 'tired' ? 'Mệt mỏi' : feeling === 'sore' ? 'Đau mỏi cơ' : 'Cân bằng';

    const adaptationNote = lowSleep
      ? `Hôm qua bạn ngủ ${ySleep} giờ (< 6.5 giờ) — Aura đã giảm nhẹ cường độ hôm nay và ưu tiên phục hồi + uống đủ nước.`
      : feeling === 'tired' || feeling === 'sore'
        ? `Bạn chọn trạng thái "${feelingLabel}" — Aura đã chuyển lịch hôm nay sang giãn cơ và vận động nhẹ nhàng.`
        : !ySleep
          ? 'Chưa có dữ liệu giấc ngủ hôm qua — kế hoạch hôm nay dựa trên cảm nhận bạn chọn. Ghi giấc ngủ để Aura điều chỉnh sát hơn.'
          : `Giấc ngủ hôm qua ổn định (${ySleep} giờ) — kích hoạt đầy đủ lộ trình giảm mỡ, tăng cơ & giữ phong độ.`;

    const sections = [
      {
        period: 'Buổi sáng',
        icon: '🌅',
        time: '06:30 – 11:30',
        items: [
          {
            id: 'p_m1',
            title: 'Uống 500ml nước lọc + 5 phút giãn vai & mở lưng',
            meta: 'Đánh thức trao đổi chất & giảm cứng cổ vai gáy'
          },
          {
            id: 'p_m2',
            title: 'Skincare buổi sáng (rửa mặt + chống nắng SPF 50+) & chỉnh tóc gọn',
            meta: 'Bảo vệ da trước nắng và độ ẩm tại Việt Nam'
          },
          {
            id: 'p_m3',
            title: 'Bữa sáng giàu đạm (Trứng + bánh mì nguyên cám hoặc Phở ức gà ít bánh)',
            meta: 'Mục tiêu ~25–35g đạm giúp tỉnh táo bền bỉ cả sáng'
          }
        ]
      },
      {
        period: 'Trưa & Chiều',
        icon: '☀️',
        time: '12:00 – 17:00',
        items: [
          {
            id: 'p_a1',
            title: 'Bữa trưa Việt cân bằng (đạm nạc + rau xanh + tinh bột vừa đủ)',
            meta: 'Duy trì lượng nước đạt ít nhất 1.8L trước 15:00'
          },
          {
            id: 'p_a2',
            title: lowEnergy
              ? 'Đi bộ nhẹ 10 phút ngoài trời + 2 phút hít thở hộp (Box Breathing)'
              : 'Đi bộ nhanh 15 phút sau ăn trưa (hỗ trợ tiêu hóa & tích bước chân)',
            meta: `Mục tiêu ngày: ${(profile.stepsTarget || 8500).toLocaleString('vi-VN')} bước`
          }
        ]
      },
      {
        period: 'Buổi tối',
        icon: '🌇',
        time: '17:30 – 21:00',
        items: [
          {
            id: 'p_e1',
            title: `${todaySession.adjustedTitle} (${todaySession.duration} phút)`,
            meta: todaySession.note
          },
          {
            id: 'p_e2',
            title: 'Bữa tối nhẹ giàu đạm (Canh chua cá lóc / Gỏi cuốn / Ức gà)',
            meta: 'Tránh ăn nặng trong vòng 2.5 giờ trước khi đi ngủ'
          },
          {
            id: 'p_e3',
            title: 'Tắm thư giãn sau tập + chu trình chăm sóc da buổi tối',
            meta: 'Làm sạch mồ hôi và giúp cơ thể thả lỏng'
          }
        ]
      },
      {
        period: 'Trước khi ngủ',
        icon: '🌙',
        time: '21:30 – 23:00',
        items: [
          {
            id: 'p_n1',
            title: 'Cập nhật nhật ký sức khỏe + viết 1 điều biết ơn hôm nay',
            meta: 'Giữ vững chuỗi thói quen & giảm căng thẳng cuối ngày'
          },
          {
            id: 'p_n2',
            title: 'Chuẩn bị sẵn đồ mặc ngày mai + rời màn hình trước ngủ 45 phút',
            meta: `Mục tiêu ngủ sâu ${profile.sleepTargetH || 7.5} giờ`
          }
        ]
      }
    ];

    const dateLabel = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' });

    return {
      dateLabel: dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1),
      adaptationNote,
      lowEnergy,
      todaySession,
      sections
    };
  }

  // Buổi đang diễn ra: 0 sáng · 1 trưa chiều · 2 tối · 3 trước khi ngủ (sau nửa đêm vẫn tính là trước khi ngủ)
  function currentPeriod(d = new Date()) {
    const h = d.getHours() + d.getMinutes() / 60;
    if (h < 4 || h >= 21.5) return 3;
    return h < 12 ? 0 : h < 17.5 ? 1 : 2;
  }

  return { generateDailyPlan, currentPeriod };
})();
