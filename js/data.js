/* =========================================================
   Aura — Kho dữ liệu & Gợi ý cá nhân hóa (Tiếng Việt)
   Tối ưu cho khí hậu, món ăn & vóc dáng tại Việt Nam.
   ========================================================= */

window.Aura = window.Aura || {};

window.Aura.Data = (function () {
  const FITNESS_GOALS = [
    { code: 'A', label: 'Giảm cân / Đốt mỡ' },
    { code: 'B', label: 'Tăng cơ săn chắc' },
    { code: 'C', label: 'Tăng sức bền tim mạch' },
    { code: 'D', label: 'Cải thiện độ dẻo dai & tư thế' },
    { code: 'E', label: 'Duy trì thể lực tổng thể' },
    { code: 'F', label: 'Xây dựng thói quen sống lành mạnh' },
    { code: 'G', label: 'Cải thiện giấc ngủ & năng lượng' }
  ];

  const EXERCISE_LOCATIONS = [
    { code: 'A', label: 'Tại nhà (Tạ đơn, Dây kháng lực, Xà đơn)' },
    { code: 'B', label: 'Phòng gym' },
    { code: 'C', label: 'Home gym chuyên dụng' },
    { code: 'D', label: 'Ngoài trời (Công viên / Đi bộ / Chạy)' },
    { code: 'E', label: 'Kết hợp linh hoạt' }
  ];

  const FASHION_STYLES = [
    { code: 'A', label: 'Casual (Thoải mái hằng ngày)' },
    { code: 'B', label: 'Smart casual (Lịch sự trẻ trung)' },
    { code: 'C', label: 'Formal & Chuyên nghiệp' },
    { code: 'H', label: 'Để Aura tự gợi ý phù hợp nhất' }
  ];

  const EXERCISES = [
    {
      id: 'ex_goblet_squat',
      name: 'Squat cầm tạ đơn trước ngực',
      enName: 'Dumbbell Goblet Squat',
      category: 'Tại nhà · Tạ đơn',
      equipment: 'Tạ đơn',
      muscles: 'Đùi trước, Mông, Cơ lõi (Core)',
      durationSec: 45,
      restSec: 30,
      sets: '3 hiệp × 12 lần',
      level: 'Sức mạnh êm khớp gối',
      steps: [
        'Giữ 1 quả tạ đơn dựng dọc sát trước ngực bằng cả hai tay.',
        'Đứng hai chân rộng bằng vai, mũi chân xoay nhẹ ra ngoài khoảng 15°.',
        'Hạ hông chậm và êm xuống đến khi đùi song song mặt sàn; giữ ngực mở thẳng, đầu gối mở theo hướng mũi chân.',
        'Đạp đều giữa bàn chân đứng dậy và siết nhẹ cơ mông ở đỉnh.'
      ],
      tip: 'Rất hiệu quả để đốt mỡ & tăng cơ chân mà vẫn an toàn cho khớp gối ở mức 95kg.'
    },
    {
      id: 'ex_db_floor_press',
      name: 'Đẩy tạ đơn nằm sàn & Kéo tạ gập người',
      enName: 'Dumbbell Floor Press & Row Superset',
      category: 'Tại nhà · Tạ đơn',
      equipment: 'Tạ đơn',
      muscles: 'Ngực, Lưng giữa, Tay sau',
      durationSec: 50,
      restSec: 35,
      sets: '3 hiệp × 10–12 lần',
      level: 'Sức mạnh thân trên',
      steps: [
        'Nằm trên thảm, co gối; đẩy hai tạ đơn lên thẳng từ vị trí khuỷu tay chạm sàn góc 45°.',
        'Đứng dậy, gập hông 45° giữ lưng thẳng, kéo tạ đơn về sát hông dưới.',
        'Hạ tạ có kiểm soát trong 2 giây để kích thích cơ bắp tối đa.'
      ],
      tip: 'Đẩy tạ nằm sàn giúp bảo vệ khớp vai rất tốt khi tập tại nhà không có ghế bench.'
    },
    {
      id: 'ex_band_pullapart',
      name: 'Kéo dây kháng lực mở vai & chỉnh tư thế',
      enName: 'Resistance Band Pull-Aparts & Face Pulls',
      category: 'Tại nhà · Dây kháng lực',
      equipment: 'Dây kháng lực',
      muscles: 'Vai sau, Lưng trên, Tư thế cột sống',
      durationSec: 40,
      restSec: 20,
      sets: '3 hiệp × 15 lần',
      level: 'Tư thế & Dẻo dai',
      steps: [
        'Cầm dây kháng lực ngang tầm vai, hai tay duỗi thẳng trước ngực.',
        'Kéo dây tách sang hai bên ngang ngực bằng cách ép chặt hai bả vai lại với nhau.',
        'Giữ 1 giây ở điểm căng nhất rồi thả chậm về vị trí cũ, không nhún vai.'
      ],
      tip: 'Cực kỳ tốt để khắc phục gù lưng dân văn phòng và giúp khung vai trông rộng, phẳng hơn.'
    },
    {
      id: 'ex_pullup_assisted',
      name: 'Kéo xà đơn hỗ trợ dây kháng lực / Treo xà',
      enName: 'Band-Assisted Pull-Ups / Dead Hang',
      category: 'Tại nhà · Xà đơn',
      equipment: 'Xà đơn',
      muscles: 'Lưng xô, Tay trước, Lực nắm, Giãn cột sống',
      durationSec: 40,
      restSec: 45,
      sets: '3 hiệp × 6–8 lần (hoặc treo 30s)',
      level: 'Lưng chữ V & Sức mạnh',
      steps: [
        'Móc dây kháng lực bản dày vào thanh xà đơn rồi đặt 1 đầu gối hoặc bàn chân vào dây để trợ lực.',
        'Nắm xà rộng hơn vai một chút; kéo ngực lên hướng về phía thanh xà.',
        'Kết thúc hiệp cuối bằng 25–30 giây treo xà thả lỏng (Dead Hang) để giải nén cột sống.'
      ],
      tip: 'Dùng dây trợ lực giúp giữ form kéo xà chuẩn xác và an toàn cho khớp vai.'
    },
    {
      id: 'ex_db_rdl',
      name: 'Deadlift tạ đơn cho đùi sau & lưng dưới',
      enName: 'Dumbbell Romanian Deadlift',
      category: 'Tại nhà · Tạ đơn',
      equipment: 'Tạ đơn',
      muscles: 'Đùi sau, Mông, Lưng dưới',
      durationSec: 45,
      restSec: 30,
      sets: '3 hiệp × 12 lần',
      level: 'Chuỗi cơ sau',
      steps: [
        'Cầm hai tạ đơn trước đùi, đầu gối chùng nhẹ và siết chắc cơ bụng.',
        'Đẩy hông ra sau, trượt tạ sát dọc ống chân đến khi cảm nhận đùi sau căng rõ.',
        'Dừng 1 nhịp rồi đẩy hông về trước đứng thẳng người.'
      ],
      tip: 'Luôn giữ lưng thẳng tự nhiên, mắt nhìn chéo xuống phía trước khoảng 1.5m.'
    },
    {
      id: 'ex_outdoor_walk',
      name: 'Đi bộ nhanh Zone-2 ngoài trời (Sáng / Chiều)',
      enName: 'Outdoor Brisk Zone-2 Walk',
      category: 'Ngoài trời',
      equipment: 'Ngoài trời',
      muscles: 'Tim mạch, Sức bền, Đốt mỡ bền vững',
      durationSec: 900,
      restSec: 0,
      sets: '15–30 phút liên tục',
      level: 'Cardio êm khớp',
      steps: [
        'Đi bộ tốc độ khá nhanh (5.5–6.2 km/h) — nhịp thở sâu nhưng vẫn nói được câu ngắn.',
        'Đánh tay tự nhiên, giữ đầu và vai thẳng, tiếp đất êm từ gót đến mũi chân.',
        'Nên đi trước 7:30 sáng hoặc sau 17:30 chiều để tránh nắng gắt ở Việt Nam.'
      ],
      tip: 'Đi bộ Zone-2 là thói quen đốt mỡ và cải thiện giấc ngủ bền vững nhất.'
    },
    {
      id: 'ex_mobility_flow',
      name: 'Chuỗi giãn cơ mở hông, vai & cột sống',
      enName: 'Thoracic & Hip Mobility Posture Flow',
      category: 'Tại nhà · Không dụng cụ',
      equipment: 'Không dụng cụ / Thảm',
      muscles: 'Hông, Cột sống, Cổ chân, Vai',
      durationSec: 60,
      restSec: 15,
      sets: '2 vòng × 4 động tác',
      level: 'Phục hồi & Ngủ ngon',
      steps: [
        'Tư thế Mèo – Bò (Cat-Cow) uốn sóng cột sống 10 nhịp thở chậm.',
        'Bước tấn dài kết hợp xoay mở ngực (World’s Greatest Stretch) mỗi bên.',
        'Tư thế Em bé (Child’s Pose) vươn dài tay, thở bụng sâu 30 giây.',
        'Mở ngực ở khung cửa 25 giây mỗi bên.'
      ],
      tip: 'Rất lý tưởng cho những ngày mệt mỏi hoặc thực hiện nhẹ trước khi ngủ.'
    },
    {
      id: 'ex_core_deadbug',
      name: 'Dead Bug chậm & Giữ Plank ổn định cơ lõi',
      enName: 'Slow Dead Bug + Plank Hold',
      category: 'Tại nhà · Không dụng cụ',
      equipment: 'Không dụng cụ / Thảm',
      muscles: 'Cơ bụng sâu, Core, Bảo vệ lưng dưới',
      durationSec: 45,
      restSec: 25,
      sets: '3 hiệp',
      level: 'Ổn định cơ lõi',
      steps: [
        'Nằm ngửa, co gối 90°, hai tay giơ thẳng lên trần; ép nhẹ thắt lưng sát mặt thảm.',
        'Từ từ duỗi tay phải và chân trái sát sàn khi thở ra, rồi đổi bên.',
        'Kết thúc bằng 30 giây Plank khuỷu tay, siết nhẹ mông và bụng.'
      ],
      tip: 'Không gây mỏi cổ và tạo nền tảng core vững chắc khi tập tạ.'
    }
  ];

  const WEEKLY_TEMPLATE = [
    { dayIdx: 1, day: 'T2', title: 'Sức mạnh Thân trên (Tạ đơn + Xà đơn)', focus: 'Tăng cơ & Khung vai chữ V', duration: 35, intensity: 'Moderate-High', exercises: ['ex_db_floor_press', 'ex_pullup_assisted', 'ex_band_pullapart'] },
    { dayIdx: 2, day: 'T3', title: 'Đi bộ nhanh ngoài trời Zone-2 + Core', focus: 'Đốt mỡ & Sức bền', duration: 35, intensity: 'Moderate', exercises: ['ex_outdoor_walk', 'ex_core_deadbug'] },
    { dayIdx: 3, day: 'T4', title: 'Sức mạnh Thân dưới & Tư thế', focus: 'Chân khỏe & Đốt năng lượng', duration: 35, intensity: 'Moderate-High', exercises: ['ex_goblet_squat', 'ex_db_rdl', 'ex_mobility_flow'] },
    { dayIdx: 4, day: 'T5', title: 'Phục hồi chủ động: Giãn cơ + Dây kháng lực', focus: 'Dẻo dai & Ngủ ngon', duration: 25, intensity: 'Light', exercises: ['ex_band_pullapart', 'ex_mobility_flow'] },
    { dayIdx: 5, day: 'T6', title: 'Toàn thân Circuit (Tạ đơn + Dây + Xà)', focus: 'Giảm mỡ & Tăng cơ', duration: 40, intensity: 'Moderate-High', exercises: ['ex_goblet_squat', 'ex_db_floor_press', 'ex_pullup_assisted', 'ex_core_deadbug'] },
    { dayIdx: 6, day: 'T7', title: 'Đi bộ công viên / Biến tốc nhẹ ngoài trời', focus: 'Sức bền & Tâm trạng', duration: 40, intensity: 'Moderate', exercises: ['ex_outdoor_walk', 'ex_mobility_flow'] },
    { dayIdx: 0, day: 'CN', title: 'Nghỉ ngơi, Đi bộ thư giãn & Giãn cơ sâu', focus: 'Nghỉ ngơi & Phục hồi', duration: 20, intensity: 'Light', exercises: ['ex_mobility_flow'] }
  ];

  function getAdjustedWeeklyPlan(feeling = 'normal', freeTimeMins = 40) {
    return WEEKLY_TEMPLATE.map((item) => {
      let duration = Math.min(item.duration, freeTimeMins);
      let note = item.focus;
      let adjustedTitle = item.title;
      let exercises = item.exercises;

      if (feeling === 'tired') {
        duration = Math.max(15, Math.round(duration * 0.65));
        note = 'Đã giảm tải vì bạn đang mệt — ưu tiên nhịp nhẹ & giữ kỹ thuật';
        if (item.intensity === 'Moderate-High') {
          adjustedTitle = item.title + ' (Hiệp nhẹ)';
        }
      } else if (feeling === 'sore') {
        duration = Math.max(15, Math.round(duration * 0.6));
        note = 'Ưu tiên phục hồi — giãn cơ & đi bộ thả lỏng';
        if (item.intensity === 'Moderate-High') {
          adjustedTitle = 'Giãn cơ mở khớp + Kích hoạt dây kháng lực nhẹ';
          exercises = ['ex_mobility_flow', 'ex_band_pullapart'];
        }
      } else if (feeling === 'energized') {
        duration = Math.min(freeTimeMins + 5, item.duration + 5);
        note = 'Năng lượng cao — có thể thêm 1 hiệp hoặc đi bộ nhanh hơn';
      }

      return { ...item, duration, note, adjustedTitle, exercises };
    });
  }

  // Ảnh mẫu thật, lưu sẵn trong app (nguồn: img/CREDITS.md)
  const LOOKBOOK = {
    smart: [
      { img: 'img/look/smart-1.jpg', caption: 'Sơ mi xanh Sage + quần kem' },
      { img: 'img/look/smart-2.jpg', caption: 'Polo xanh Navy' },
      { img: 'img/look/smart-3.jpg', caption: 'Polo xanh + quần xám nhạt' }
    ],
    formal: [
      { img: 'img/look/formal-1.jpg', caption: 'Vest Navy + sơ mi trắng' },
      { img: 'img/look/formal-2.jpg', caption: 'Sơ mi xanh nhạt + quần be' },
      { img: 'img/look/formal-3.jpg', caption: 'Vest tối màu + cà vạt sọc' }
    ],
    casual: [
      { img: 'img/look/casual-1.jpg', caption: 'Áo thun trơn + jeans xanh' },
      { img: 'img/look/casual-2.jpg', caption: 'Áo thun trắng + jeans đậm' },
      { img: 'img/look/casual-3.jpg', caption: 'Áo thun trắng + jeans ống đứng' }
    ]
  };

  // Bước 4.1 — Gợi ý trang phục theo thời tiết Việt Nam & vóc dáng 174cm / 95kg
  function getOutfitRecommendation(ctx, profile) {
    const weather = ctx.weather || 'Nóng ẩm (32°C VN)';
    const occasion = ctx.occasion || 'Đi làm / Smart Casual';
    const requestedStyle = ctx.style === 'Để Aura gợi ý'
      ? (occasion.includes('Formal') || occasion.includes('Họp') ? 'Formal & Chuyên nghiệp' : occasion.includes('Cuối tuần') ? 'Casual' : 'Smart casual')
      : ctx.style;

    const isHot = weather.includes('Nóng') || weather.includes('ẩm');
    const isRain = weather.includes('Mưa');
    const isCool = weather.includes('Mát') || weather.includes('lạnh') || weather.includes('AC');

    let look = {
      title: 'Smart-Casual Xanh Sage Thoáng Mát',
      lookbook: LOOKBOOK.smart,
      styleTag: requestedStyle,
      top: 'Áo Polo Pique xanh Navy đứng form hoặc Sơ mi Linen-Cotton xanh Sage (mở 1 cúc cổ tạo đường chữ V gọn gàng)',
      bottom: 'Quần Chino ống đứng màu kem đá hoặc xám than (cạp vừa, gấu chạm nhẹ cổ chân)',
      shoes: isRain ? 'Giày Loafer da tối màu chống thấm hoặc Sneaker tối màu dễ lau' : 'Giày Sneaker da trắng tối giản hoặc Loafer nâu Espresso',
      accessory: 'Đồng hồ tối giản mặt sáng + thắt lưng đồng màu giày',
      palette: [
        { name: 'Xanh Sage', hex: '#5E8068' },
        { name: 'Kem ấm', hex: '#EFECE2' },
        { name: 'Xanh Navy', hex: '#263850' },
        { name: 'Nâu Espresso', hex: '#5A4032' }
      ],
      fitAdvice: `Tối ưu cho vóc dáng ${profile.heightCm || 174}cm / ${profile.weightKg || 95}kg: ưu tiên chất liệu dày dặn vừa phải, thoáng khí (pique, linen-cotton, oxford) để đứng form vai mà không ôm sát bụng. Chiều dài áo ngang giữa khóa quần giúp tỷ lệ chân trông dài hơn.`,
      weatherNote: isHot
        ? 'Mẹo thời tiết nóng Việt Nam: Chọn vải thấm hút mồ hôi tốt và mặc thêm áo lót Airism mỏng bên trong.'
        : isRain
          ? 'Mẹo trời mưa: Chọn quần tối màu ống gọn trên mắt cá và giày da dễ vệ sinh.'
          : 'Mẹo trời mát / phòng máy lạnh: Khoác thêm sơ mi overshirt xanh rêu hoặc cardigan mỏng không lót.'
    };

    if (requestedStyle.includes('Formal') || occasion.includes('Họp')) {
      look = {
        ...look,
        title: 'Chuyên Nghiệp & Hiện Đại',
        lookbook: LOOKBOOK.formal,
        top: isCool
          ? 'Áo sơ mi Oxford xanh nhạt thoáng khí + Áo Blazer xám than không độn cứng'
          : 'Áo sơ mi Poplin trắng hoặc xanh nhạt sắc nét (có thể xắn gọn ngang cẳng tay khi di chuyển)',
        bottom: 'Quần âu xám than hoặc xanh Navy dáng suông vừa (không gấp gấu thừa)',
        shoes: 'Giày Derby nâu đậm hoặc Loafer da Espresso',
        accessory: 'Thắt lưng da tối màu, đồng hồ dây da/kim loại gọn, nước hoa hương gỗ cam chanh nhẹ',
        palette: [
          { name: 'Trắng tinh tế', hex: '#F9F9F7' },
          { name: 'Xanh Slate', hex: '#8CA8BE' },
          { name: 'Xám than', hex: '#343A3E' },
          { name: 'Nâu óc chó', hex: '#4E3629' }
        ]
      };
    } else if (requestedStyle === 'Casual' || occasion.includes('Cuối tuần')) {
      look = {
        ...look,
        title: 'Tối Giản Năng Động Hằng Ngày',
        lookbook: LOOKBOOK.casual,
        top: isRain
          ? 'Áo thun Cotton dày xám than / xanh rêu + Áo khoác mỏng trượt nước'
          : 'Áo thun Cotton dày (220gsm+) xanh Sage hoặc trắng ngà dáng Boxy vừa vai (giữ phom vai rất đẹp)',
        bottom: 'Quần Jeans ống đứng xanh chàm hoặc quần Short Kaki trên gối 7-inch (nếu đi chơi cuối tuần nắng)',
        shoes: 'Giày Sneaker trắng tối giản sạch sẽ',
        accessory: 'Đồng hồ mặt gọn, kính mát gọng mờ, túi đeo chéo / tote vải bố',
        palette: [
          { name: 'Xanh Sage dịu', hex: '#6B8E76' },
          { name: 'Trắng ngà', hex: '#F4F1EA' },
          { name: 'Xanh chàm', hex: '#27364B' },
          { name: 'Màu cát', hex: '#C9B99F' }
        ]
      };
    }

    return look;
  }

  /**
   * Phối một bộ Áo + Quần + Giày + Phụ kiện. Tránh món mới mặc, và đổi món so với bộ trước nếu có thể.
   * Chỉ dùng lại món mới mặc khi loại đó không còn món nào khác. Loại chưa có món nào thì item = null.
   */
  function pickOutfit(wardrobe, previousIds = [], random = Math.random) {
    return ['top', 'bottom', 'shoes', 'accessory'].map((category) => {
      const all = wardrobe.filter((i) => i.category === category);
      const fresh = all.filter((i) => !i.wornRecently);
      const pool = fresh.length ? fresh : all;
      const different = pool.filter((i) => !previousIds.includes(i.id));
      const from = different.length ? different : pool;
      return { category, item: from[Math.floor(random() * from.length)] || null };
    });
  }

  // Bước 4.3 — Kiểu tóc theo dáng mặt & độ dài. Ảnh lưu sẵn trong app (nguồn: img/CREDITS.md)
  const HAIR_LENGTHS = ['Ngắn', 'Ngắn – Trung bình', 'Trung bình', 'Dài'];
  const ROUND = 'Tròn / Trái xoan';
  const OVAL = 'Trái xoan';
  const SQUARE = 'Vuông';
  const HEART = 'Trái tim / Kim cương';
  const HAIRSTYLES = [
    {
      id: 'textured-crop', name: 'Textured Crop', img: 'img/hair/textured-crop.jpg',
      faces: [ROUND, SQUARE, HEART], lengths: ['Ngắn', 'Ngắn – Trung bình'],
      why: 'Đỉnh có texture và hai bên gọn giúp mặt trông thon hơn, rất mát cho mùa hè.',
      barberNote: 'Taper fade gọn 2 bên, đỉnh để 4–5cm tỉa layer tạo độ phồng, mái cắt ngắn trên chân mày.',
      styling: 'Xịt nhẹ sea-salt spray, dùng tay vò tạo texture (chưa tới 2 phút).',
      query: 'asian men textured crop haircut'
    },
    {
      id: 'textured-quiff', name: 'Textured Quiff + Mid Taper', img: 'img/hair/textured-quiff.jpg',
      faces: [ROUND, OVAL, SQUARE], lengths: ['Ngắn – Trung bình', 'Trung bình'],
      why: 'Phần mái dựng tạo chiều cao, giúp gương mặt dài và góc cạnh hơn.',
      barberNote: 'Mid taper 2 bên, đỉnh để 6–7cm, mái dài hơn đỉnh một chút, tỉa texture bằng kéo để dễ dựng.',
      styling: 'Sấy mái hướng lên 45 giây, vuốt sáp mờ (matte clay) bằng hạt đậu.',
      query: 'asian men textured quiff mid taper haircut'
    },
    {
      id: 'ivy-league', name: 'Short Ivy League', img: 'img/hair/ivy-league.jpg',
      faces: [ROUND, OVAL, SQUARE], lengths: ['Ngắn', 'Ngắn – Trung bình'],
      why: 'Gọn gàng, lịch sự, hợp cả công sở lẫn thời tiết nóng.',
      barberNote: 'Cắt gọn 2 bên nhưng không quá trắng, đỉnh 3–4cm, mái trước dài hơn đỉnh một chút để vuốt nhẹ lên.',
      styling: 'Chút sáp mờ, vuốt mái lên và lệch nhẹ sang một bên.',
      query: 'asian men ivy league haircut'
    },
    {
      id: 'side-part', name: 'Side Part Fade', img: 'img/hair/side-part.jpg',
      faces: [ROUND, OVAL, SQUARE], lengths: ['Ngắn – Trung bình', 'Trung bình'],
      why: 'Đường ngôi lệch tạo điểm nhấn sắc nét, hợp Smart Casual lẫn Formal.',
      barberNote: 'Fade vừa 2 bên, đỉnh để 5–6cm chải lệch 7/3, đường ngôi theo nếp tóc tự nhiên (cạo rãnh ngôi hay không tùy bạn).',
      styling: 'Thoa sáp nhẹ khi tóc hơi ẩm, chải lệch 7/3.',
      query: 'asian men side part fade haircut'
    },
    {
      id: 'two-block', name: 'Two-Block / Comma Hair nhẹ', img: 'img/hair/two-block.jpg',
      faces: [ROUND, OVAL, HEART], lengths: ['Trung bình', 'Dài'],
      why: 'Mái mềm và hai bên gọn cân lại tỷ lệ gương mặt, trông trẻ trung.',
      barberNote: 'Two-Block thoáng gáy, 2 bên cắt gọn phía dưới, đỉnh và mái để 8–10cm tỉa tầng, rẽ ngôi 6/4 hoặc 7/3.',
      styling: 'Sấy phồng chân tóc, cuộn nhẹ mái, dùng kem tạo kiểu mờ.',
      query: 'korean two block comma hair men'
    },
    {
      id: 'side-swept', name: 'Side Swept cổ điển', img: 'img/hair/side-swept.jpg',
      faces: [ROUND, OVAL, SQUARE, HEART], lengths: ['Trung bình', 'Dài'],
      why: 'Giữ được độ dài, vuốt lệch ra sau làm lộ trán nên gương mặt thoáng và dài hơn.',
      barberNote: 'Giữ đỉnh 8–10cm, tỉa mỏng bớt cho nhẹ, 2 bên cắt bằng kéo gọn sát tai, gáy tém thấp.',
      styling: 'Sấy từ trước ra sau và lệch một bên, giữ nếp bằng sáp mờ.',
      query: 'asian men side swept medium hair'
    },
    {
      id: 'crew-taper', name: 'Short Crew Taper', img: 'img/hair/crew-taper.jpg',
      faces: [OVAL, SQUARE, HEART], lengths: ['Ngắn'],
      why: 'Ít phải chăm nhất, thoải mái khi tập ra mồ hôi.',
      barberNote: 'Taper thấp 2 bên và gáy, đỉnh để 2–3cm cắt đều, viền trán giữ tự nhiên.',
      styling: 'Lau khô là xong, thêm chút sáp mờ nếu cần.',
      query: 'asian men short crew cut taper'
    }
  ];

  // Kiểu hợp dáng mặt, đúng độ dài xếp trước. `lengthHint` báo khi cần cắt ngắn hơn hoặc nuôi dài thêm.
  function getHairstyleRecommendations(g) {
    const face = HAIRSTYLES.some((h) => h.faces.includes(g.faceShape)) ? g.faceShape : ROUND;
    const want = Math.max(0, HAIR_LENGTHS.indexOf(g.hairLength));
    const scored = HAIRSTYLES.filter((h) => h.faces.includes(face)).map((h) => {
      const gaps = h.lengths.map((l) => HAIR_LENGTHS.indexOf(l) - want);
      const gap = gaps.reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a));
      return { ...h, gap, lengthHint: gap < 0 ? 'Cần cắt ngắn hơn' : gap > 0 ? 'Cần nuôi dài thêm' : '' };
    }).sort((a, b) => Math.abs(a.gap) - Math.abs(b.gap));
    const exact = scored.filter((h) => h.gap === 0);
    return exact.length >= 2 ? exact : scored.slice(0, 2);
  }

  const imageSearchUrl = (q) => `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q)}`;
  const pinterestUrl = (q) => `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(q)}`;

  // Bước 5.1 — Thực đơn món Việt lành mạnh (giàu đạm, kiểm soát calo)
  const MEALS = [
    { id: 'm1', slot: 'Bữa sáng', name: 'Trứng ốp la (2–3 quả) + Bánh mì nguyên cám + Dưa leo', en: 'Nhanh gọn · Giàu đạm sáng', veg: true, allergens: ['trứng', 'gluten'], kcal: 420, protein: 26 },
    { id: 'm2', slot: 'Bữa sáng', name: 'Phở gà ta (nhiều ức gà, ít bánh phở, bỏ da)', en: 'Chuẩn vị Việt · 34g đạm', veg: false, allergens: [], kcal: 440, protein: 34 },
    { id: 'm3', slot: 'Bữa sáng', name: 'Yến mạch qua đêm + Sữa chua Hy Lạp + Chuối & Hạt chia', en: 'Không cần nấu · Giàu chất xơ', veg: true, allergens: ['sữa'], kcal: 390, protein: 22 },

    { id: 'm4', slot: 'Bữa trưa', name: 'Cơm gạo lứt + Ức gà áp chảo sả ớt + Bông cải xanh luộc', en: 'Đốt mỡ · Giữ cơ tối ưu', veg: false, allergens: [], kcal: 540, protein: 46 },
    { id: 'm5', slot: 'Bữa trưa', name: 'Bún thịt nướng nạc (nhiều rau sống, ít nước mắm đường)', en: 'Dễ ăn · Cân bằng dinh dưỡng', veg: false, allergens: ['đậu phộng'], kcal: 560, protein: 36 },
    { id: 'm6', slot: 'Bữa trưa', name: 'Cơm gạo lứt + Đậu hũ non sốt cà chua nấm + Cải thìa luộc', en: 'Món chay thanh đạm', veg: true, allergens: ['đậu nành'], kcal: 470, protein: 25 },

    { id: 'm7', slot: 'Bữa tối', name: 'Canh chua cá lóc + Rau luộc + 1/2 chén cơm gạo lứt', en: 'Nhẹ bụng · Dễ ngủ', veg: false, allergens: ['cá'], kcal: 460, protein: 38 },
    { id: 'm8', slot: 'Bữa tối', name: 'Gỏi cuốn tôm thịt nạc (4–5 cuốn) chấm tương nhạt', en: 'Thanh mát · Ít dầu mỡ', veg: false, allergens: ['tôm'], kcal: 410, protein: 30 },
    { id: 'm9', slot: 'Bữa tối', name: 'Salad đậu hũ nướng + Trứng luộc + Bơ & Mè rang', en: 'Món chay ít tinh bột', veg: true, allergens: ['đậu nành', 'trứng'], kcal: 430, protein: 27 },

    { id: 'm10', slot: 'Bữa phụ', name: 'Ổi / Thanh long + 1 hộp sữa chua không đường', en: 'Ít đường · Tốt tiêu hóa', veg: true, allergens: ['sữa'], kcal: 170, protein: 10 },
    { id: 'm11', slot: 'Bữa phụ', name: '2 Trứng luộc + 1 nắm nhỏ hạnh nhân (15g)', en: 'Tiện mang đi làm', veg: true, allergens: ['trứng', 'hạt'], kcal: 230, protein: 16 },
    { id: 'm12', slot: 'Bữa phụ', name: 'Sữa đậu nành không đường (300ml) + 1 quả chuối', en: 'Năng lượng trước khi tập', veg: true, allergens: ['đậu nành'], kcal: 210, protein: 12 }
  ];

  // Món quen thuộc để thêm nhanh. Calo & đạm là ước tính cho một khẩu phần thường gặp.
  const QUICK_FOODS = [
    { name: 'Phở bò (1 tô)', kcal: 450, protein: 28 },
    { name: 'Bún bò Huế (1 tô)', kcal: 550, protein: 30 },
    { name: 'Bún chả (1 phần)', kcal: 530, protein: 28 },
    { name: 'Cơm tấm sườn (1 dĩa)', kcal: 620, protein: 32 },
    { name: 'Cơm gà (1 dĩa)', kcal: 600, protein: 35 },
    { name: 'Bánh mì thịt (1 ổ)', kcal: 430, protein: 18 },
    { name: 'Cơm trắng (1 chén)', kcal: 200, protein: 4 },
    { name: 'Ức gà chín (100g)', kcal: 165, protein: 31 },
    { name: 'Trứng luộc (1 quả)', kcal: 75, protein: 6 },
    { name: 'Whey (1 muỗng)', kcal: 120, protein: 24 },
    { name: 'Chuối (1 quả)', kcal: 105, protein: 1 },
    { name: 'Cà phê sữa đá (1 ly)', kcal: 130, protein: 2 }
  ];

  const ENCOURAGEMENTS = [
    'Những lựa chọn nhỏ nhưng đều đặn mỗi ngày luôn mạnh hơn nỗ lực bộc phát. Chỉ cần 20 phút hôm nay cũng đã tạo khác biệt.',
    'Sự thay đổi diễn ra âm thầm: từng lít nước, từng buổi đi bộ và từng giấc ngủ sâu đều đang cộng dồn cho bạn.',
    'Bạn không cần một ngày hoàn hảo — chỉ cần làm tốt 10 phút tiếp theo trong sự bình tĩnh.',
    'Tư thế thẳng, hơi thở đều, trang phục gọn gàng. Khi bạn chăm sóc cơ thể, sự tự tin sẽ tự nhiên toát ra.',
    'Nghỉ ngơi cũng là một phần của rèn luyện. Lắng nghe năng lượng hôm nay để giữ nhịp sống bền bỉ lâu dài.'
  ];

  return {
    FITNESS_GOALS,
    EXERCISE_LOCATIONS,
    FASHION_STYLES,
    EXERCISES,
    WEEKLY_TEMPLATE,
    MEALS,
    QUICK_FOODS,
    ENCOURAGEMENTS,
    getAdjustedWeeklyPlan,
    getOutfitRecommendation,
    getHairstyleRecommendations,
    HAIR_LENGTHS,
    HAIRSTYLES,
    LOOKBOOK,
    pickOutfit,
    imageSearchUrl,
    pinterestUrl
  };
})();
