/* =========================================================
   Sổ mẹo — dữ liệu & logic (tips.js)
   Lưu mẹo thấy trên TikTok / Facebook, kiểm chứng, thử 7 ngày,
   rồi giữ thành thói quen hoặc bỏ. Không đụng tới giao diện.
   ========================================================= */

window.Aura = window.Aura || {};

window.Aura.Tips = (function () {
  const S = window.Aura.Storage;
  const TRIAL_DAYS = 7;
  const MAX_TRIALS = 2;
  const MAX_TIPS = 200;

  const CATS = [
    { id: 'sleep', label: 'Giấc ngủ', img: './img/tips/sleep.jpg', words: ['ngủ', 'giấc', 'mất ngủ', 'gối', 'sleep'] },
    { id: 'food', label: 'Ăn uống', img: './img/tips/food.jpg', words: ['ăn', 'uống', 'nước', 'món', 'bữa', 'trà', 'cà phê', 'đạm', 'calo', 'giảm cân', 'giấm', 'nấu', 'detox', 'vitamin'] },
    { id: 'move', label: 'Vận động', img: './img/tips/move.jpg', words: ['tập', 'đi bộ', 'bước', 'plank', 'squat', 'gym', 'giãn cơ', 'chạy', 'tư thế', 'lưng', 'cổ vai'] },
    { id: 'skin', label: 'Da & tóc', img: './img/tips/skin.jpg', words: ['da ', 'da mặt', 'mụn', 'tóc', 'chống nắng', 'serum', 'skincare', 'rửa mặt', 'thâm', 'nước hoa'] },
    { id: 'mind', label: 'Tinh thần', img: './img/tips/mind.jpg', words: ['stress', 'căng thẳng', 'lo âu', 'thở', 'thiền', 'biết ơn', 'cảm xúc', 'thư giãn', 'tắm lạnh'] },
    { id: 'work', label: 'Làm việc & học', img: './img/tips/work.jpg', words: ['tập trung', 'học', 'làm việc', 'ghi chú', 'năng suất', 'pomodoro', 'thói quen', 'trì hoãn', 'mắt', 'màn hình', 'giọng', 'email', 'dạy'] },
    { id: 'life', label: 'Đời sống', img: './img/tips/life.jpg', words: ['nhà', 'dọn', 'giặt', 'bếp', 'tiền', 'tiết kiệm', 'du lịch', 'điện thoại', 'xe'] }
  ];

  const VERDICTS = {
    good: { label: 'Có cơ sở', cls: '' },
    mixed: { label: 'Chưa chắc chắn', cls: 'badge-warm' },
    avoid: { label: 'Không nên', cls: 'badge-danger' },
    unchecked: { label: 'Chưa kiểm chứng', cls: 'badge-muted' }
  };

  // Mỗi mẹo đều có nguồn đã mở đọc ngày 24/12/2026. Sửa nội dung thì phải đọc lại nguồn.
  const LIBRARY = [
    {
      id: 'l_caffeine', cat: 'sleep', verdict: 'good',
      title: 'Uống ly cà phê cuối cách giờ ngủ khoảng 9 tiếng',
      why: 'Tổng hợp 24 nghiên cứu: caffeine làm tổng giờ ngủ giảm khoảng 45 phút và bớt ngủ sâu. Với một ly cà phê thường, mốc an toàn là 8,8 giờ trước khi ngủ.',
      how: 'Ngủ lúc 23:00 thì uống ly cuối trước 14:00. Chiều buồn ngủ thì đi bộ vài phút hoặc uống nước lọc.',
      caution: 'Mỗi người một khác: có thử nghiệm nhỏ thấy 100 mg vẫn ổn khi cách giờ ngủ 4 tiếng. Cà phê phin đậm thường nhiều caffeine hơn mức đó.',
      action: 'Không uống cà phê sau 14:00',
      ref: { name: 'Gardiner và cộng sự, Sleep Medicine Reviews 2023', url: 'https://pubmed.ncbi.nlm.nih.gov/36870101/' }
    },
    {
      id: 'l_bath', cat: 'sleep', verdict: 'good',
      title: 'Tắm nước ấm trước khi ngủ 1–2 tiếng',
      why: 'Tắm ấm xong, thân nhiệt hạ xuống và cơ thể dễ vào giấc hơn. Phân tích gộp 13 nghiên cứu thấy nước 40–42,5°C giúp ngủ ngon hơn.',
      how: 'Tắm ấm khoảng 10 phút, xong trước giờ ngủ ít nhất 1 tiếng.',
      caution: 'Tránh nước quá nóng khi vừa tập xong hoặc chóng mặt. Đang mang thai, có bệnh tim mạch hay rối loạn huyết áp thì hỏi bác sĩ trước.',
      action: 'Tắm nước ấm trước giờ ngủ 1–2 tiếng',
      ref: { name: 'Haghayegh và cộng sự, Sleep Medicine Reviews 2019', url: 'https://pubmed.ncbi.nlm.nih.gov/31102877/' }
    },
    {
      id: 'l_todo', cat: 'sleep', verdict: 'mixed',
      title: 'Viết việc cần làm ngày mai 5 phút trước khi ngủ',
      why: 'Trong phòng thí nghiệm, nhóm viết việc sắp làm ngủ nhanh hơn nhóm viết việc đã làm khoảng 9 phút. Viết càng cụ thể càng dễ ngủ.',
      how: 'Lấy giấy bút, ghi từng việc của vài ngày tới, càng cụ thể càng tốt. Viết xong thì gấp lại.',
      caution: 'Nghiên cứu nhỏ: 57 người trẻ khỏe mạnh, chưa thử với người mất ngủ.',
      action: 'Viết việc cần làm ngày mai trước khi ngủ (5 phút)',
      ref: { name: 'Scullin và cộng sự, J Exp Psychol Gen 2018', url: 'https://pubmed.ncbi.nlm.nih.gov/29058942/' }
    },
    {
      id: 'l_tape', cat: 'sleep', verdict: 'avoid',
      title: 'Dán băng keo miệng khi ngủ',
      why: 'Trào lưu này được quảng cáo là giúp bớt ngáy, ngủ sâu. Bài tổng quan 10 nghiên cứu thấy lợi ích rất ít, trong khi người bị nghẹt mũi có nguy cơ ngạt thở.',
      how: 'Ngáy to, hay thức giấc hoặc ban ngày buồn ngủ nhiều thì nên đi khám giấc ngủ.',
      caution: 'Đừng tự thử, nhất là khi nghẹt mũi hoặc nghi ngưng thở khi ngủ.',
      action: '',
      ref: { name: 'Tổng quan hệ thống, PLOS One 2025', url: 'https://pubmed.ncbi.nlm.nih.gov/40397877/' }
    },
    {
      id: 'l_foodorder', cat: 'food', verdict: 'mixed',
      title: 'Ăn rau và đạm trước, cơm sau',
      why: 'Cùng một bữa ăn, ăn rau và đạm trước giúp đường huyết sau ăn tăng ít hơn. Ở người tiền tiểu đường, mức tăng thấp hơn khoảng 39%.',
      how: 'Ăn gần hết phần rau và thịt, cá, trứng trước, khoảng 10 phút sau mới ăn cơm, bún.',
      caution: 'Các nghiên cứu nhỏ, đo trong một bữa và chủ yếu ở người có rối loạn đường huyết. Chưa chứng minh được là giúp giảm cân.',
      action: 'Ăn rau và đạm trước, tinh bột sau',
      ref: { name: 'Shukla và cộng sự, Diabetes Obes Metab 2019', url: 'https://pubmed.ncbi.nlm.nih.gov/30101510/' }
    },
    {
      id: 'l_detox', cat: 'food', verdict: 'avoid',
      title: 'Uống nước detox để thải độc, giảm cân',
      why: 'Viện sức khỏe NCCIH (Mỹ): chưa có bằng chứng thuyết phục rằng các chương trình detox thải được độc tố hay cải thiện sức khỏe. Cân giảm lúc đầu thường chỉ vì ăn quá ít.',
      how: 'Thích vị chanh, dưa leo trong nước thì cứ uống như nước thường, đừng dùng thay bữa ăn.',
      caution: 'Nhịn ăn để detox có thể gây đau đầu, ngất, yếu sức, mất nước.',
      action: '',
      ref: { name: 'NCCIH – Detoxes and Cleanses', url: 'https://www.nccih.nih.gov/health/detoxes-and-cleanses-what-you-need-to-know' }
    },
    {
      id: 'l_acv', cat: 'food', verdict: 'avoid',
      title: 'Uống giấm táo mỗi sáng để giảm cân',
      why: 'Nghiên cứu nổi tiếng về giấm táo giảm cân đã bị nhà xuất bản BMJ rút lại năm 2025 vì số liệu không đáng tin.',
      how: 'Dùng giấm để trộn gỏi, salad thì được. Muốn giảm cân thì dựa vào đạm, rau và vận động đều.',
      caution: 'Giấm có tính axit, uống thường xuyên dễ mòn men răng, kích ứng dạ dày và có thể ảnh hưởng tới thuốc tiểu đường, lợi tiểu.',
      action: '',
      ref: { name: 'BMJ Group rút bài, 2025', url: 'https://www.eurekalert.org/news-releases/1099052' }
    },
    {
      id: 'l_postmeal', cat: 'move', verdict: 'good',
      title: 'Đi bộ nhẹ vài phút sau bữa ăn',
      why: 'Phân tích gộp 7 thử nghiệm: ngắt quãng việc ngồi bằng vài phút đi bộ nhẹ giúp đường huyết sau ăn thấp hơn so với ngồi yên. Đi bộ hiệu quả hơn đứng.',
      how: 'Sau ăn 60–90 phút, đừng ngồi yên một chỗ: cứ 20–30 phút đứng dậy đi 2–5 phút, hoặc đi liền 10–15 phút.',
      caution: 'Các thử nghiệm đo tác dụng trong một ngày, chưa nói được về lâu dài.',
      action: 'Đi bộ 10 phút sau bữa trưa hoặc tối',
      ref: { name: 'Buffey và cộng sự, Sports Medicine 2022', url: 'https://doi.org/10.1007/s40279-022-01649-4' }
    },
    {
      id: 'l_steps', cat: 'move', verdict: 'good',
      title: '7.000 bước mỗi ngày đã rất tốt, không cần đủ 10.000',
      why: 'Tổng hợp 57 nghiên cứu: so với 2.000 bước, người đi 7.000 bước có nguy cơ tử vong thấp hơn 47%. Sau mốc này lợi ích tăng chậm lại.',
      how: 'Ngày bận thì nhắm 7.000 bước. Ngày rảnh cứ đi thêm.',
      caution: 'Đây là nghiên cứu quan sát nên chỉ cho thấy mối liên hệ.',
      action: 'Đi ít nhất 7.000 bước',
      ref: { name: 'Ding và cộng sự, Lancet Public Health 2025', url: 'https://pubmed.ncbi.nlm.nih.gov/40713949/' }
    },
    {
      id: 'l_strength', cat: 'move', verdict: 'good',
      title: 'Tập sức mạnh ít nhất 2 buổi mỗi tuần',
      why: 'WHO khuyên người lớn tập các nhóm cơ chính từ 2 ngày mỗi tuần, cùng với 150–300 phút vận động vừa.',
      how: 'Dùng tạ đơn, dây kháng lực hoặc xà đơn. Aura có sẵn buổi tập trong mục Thể chất.',
      caution: 'Đau khớp thì giảm tạ và chọn bài ít chấn động.',
      action: 'Theo đúng lịch tập sức mạnh (hoặc ngày nghỉ)',
      ref: { name: 'WHO – Physical activity', url: 'https://www.who.int/initiatives/behealthy/physical-activity' }
    },
    {
      id: 'l_spf', cat: 'skin', verdict: 'good',
      title: 'Bôi lại kem chống nắng mỗi 2 tiếng khi ở ngoài trời',
      why: 'Hội Da liễu Mỹ khuyên dùng loại phổ rộng SPF 30 trở lên và bôi lại mỗi 2 tiếng. Phần lớn mọi người chỉ bôi 25–50% lượng cần thiết.',
      how: 'Bôi trước khi ra ngoài 15 phút, nhớ tai và cổ. Bôi lại ngay sau khi bơi hoặc đổ nhiều mồ hôi.',
      caution: 'Trời nhiều mây vẫn cần bôi. Thêm nón và áo khoác thì tốt hơn.',
      action: 'Bôi kem chống nắng trước khi ra ngoài',
      ref: { name: 'American Academy of Dermatology', url: 'https://www.aad.org/public/everyday-care/sun-protection/shade-clothing-sunscreen/how-to-apply-sunscreen' }
    },
    {
      id: 'l_lemonskin', cat: 'skin', verdict: 'avoid',
      title: 'Đắp chanh hoặc baking soda lên mặt',
      why: 'Chanh quá axit, baking soda quá kiềm so với da nên dễ làm hỏng hàng rào bảo vệ da. Nước chanh gặp nắng còn có thể gây bỏng và để lại vết thâm.',
      how: 'Dùng sữa rửa mặt dịu nhẹ và kem chống nắng. Mụn hoặc thâm lâu ngày thì gặp bác sĩ da liễu.',
      caution: 'Lỡ dính nước chanh trên da thì rửa sạch trước khi ra nắng.',
      action: '',
      ref: { name: 'BS da liễu E. Houshmand, NewBeauty', url: 'https://www.newbeauty.com/view/baking-soda-face-wash-trend' }
    },
    {
      id: 'l_sigh', cat: 'mind', verdict: 'mixed',
      title: 'Thở dài có chủ ý 5 phút mỗi ngày',
      why: 'Trong thử nghiệm một tháng của Stanford, kiểu thở này cải thiện tâm trạng nhiều hơn thiền chánh niệm cùng thời lượng.',
      how: 'Hít vào bằng mũi, hít thêm một hơi ngắn cho đầy phổi, rồi thở ra thật chậm bằng miệng. Lặp lại khoảng 5 phút.',
      caution: 'Mới có một thử nghiệm khoảng 100 người. Thấy chóng mặt thì thở lại bình thường.',
      action: 'Thở dài có chủ ý 5 phút',
      ref: { name: 'Balban và cộng sự, Cell Reports Medicine 2023', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947' }
    },
    {
      id: 'l_cold', cat: 'mind', verdict: 'mixed',
      title: 'Kết thúc lúc tắm bằng nước lạnh',
      why: 'Tổng quan 11 nghiên cứu, chủ yếu là ngâm nước lạnh dưới 15°C: người tham gia bớt căng thẳng ở mốc 12 tiếng sau đó, các mốc khác thì không rõ. Rất ít bằng chứng cho lời đồn tăng miễn dịch hay cải thiện tâm trạng.',
      how: 'Tắm bình thường, 30 giây cuối chuyển sang nước lạnh. Nước máy ở Sài Gòn thường ấm hơn mức trong nghiên cứu nên tác dụng có thể ít hơn.',
      caution: 'Có bệnh tim, huyết áp cao hoặc hay ngất thì hỏi bác sĩ trước.',
      action: 'Tắm nước lạnh 30 giây cuối',
      ref: { name: 'Cain và cộng sự, PLOS One 2025', url: 'https://pubmed.ncbi.nlm.nih.gov/39879231/' }
    },
    {
      id: 'l_ifthen', cat: 'work', verdict: 'good',
      title: 'Lập kế hoạch kiểu “Nếu… thì…”',
      why: 'Phân tích gộp 94 nghiên cứu: nói rõ khi nào, ở đâu, làm gì giúp đạt mục tiêu tốt hơn hẳn so với chỉ quyết tâm suông.',
      how: 'Gắn việc mới vào một lúc có sẵn: “Nếu vừa dạy xong ca tối thì mình đi bộ 5 phút”.',
      caution: 'Chỉ hiệu quả với việc bạn thật sự muốn làm.',
      action: 'Viết một câu “Nếu… thì…” cho hôm nay',
      ref: { name: 'Gollwitzer & Sheeran, 2006', url: 'https://kops.uni-konstanz.de/entities/publication/2e749bfb-8533-437c-8203-7e788c910c5f' }
    },
    {
      id: 'l_66days', cat: 'work', verdict: 'good',
      title: 'Cho thói quen mới khoảng 2 tháng, đừng tin mốc 21 ngày',
      why: 'Nghiên cứu theo dõi 96 người: thường mất khoảng 66 ngày để việc mới thành tự động, có người 18 ngày, có người 254 ngày. Lỡ một ngày không ảnh hưởng đáng kể.',
      how: 'Lỡ một hôm thì hôm sau làm tiếp, không cần bắt đầu lại từ đầu.',
      caution: 'Việc càng khó thì càng lâu thành thói quen.',
      action: 'Làm tiếp thói quen đang xây, kể cả khi hôm qua lỡ',
      ref: { name: 'Lally và cộng sự (UCL), theo Science Blog', url: 'https://scienceblog.com/missing-a-single-day-didnt-significantly-set-back-the-forming-of-a-new-habit-in-a-ucl-study-which-found-new-daily-habits-took-an-average-of-66-days-to-become-automatic/' }
    },
    {
      id: 'l_202020', cat: 'work', verdict: 'mixed',
      title: 'Quy tắc 20-20-20 cho mắt',
      why: 'Nhìn màn hình thì ta chớp mắt ít đi nên mắt khô, mỏi. Hội Nhãn khoa Mỹ khuyên nghỉ mắt theo quy tắc này, dù số nghiên cứu còn ít.',
      how: 'Cứ 20 phút, nhìn xa khoảng 6 mét trong 20 giây và chớp mắt vài lần.',
      caution: 'Đau mắt, thấy chớp sáng hoặc đốm đen thì đi khám.',
      action: 'Nghỉ mắt 20-20-20 khi chấm bài',
      ref: { name: 'American Academy of Ophthalmology', url: 'https://aao.org/newsroom/news-releases/detail/protect-your-eyes-from-too-much-screen-time' }
    },
    {
      id: 'l_voice', cat: 'work', verdict: 'good',
      title: 'Cho giọng nghỉ giữa các ca dạy',
      why: 'Giáo viên là nhóm hay gặp vấn đề về giọng. Viện NIDCD (Mỹ) khuyên uống đủ nước, cho giọng nghỉ nhiều lần trong ngày và dùng micro khi cần.',
      how: 'Giữa hai ca dạy, im lặng vài phút. Để bình nước trên bàn, lớp đông hoặc ồn thì dùng micro.',
      caution: 'Khàn tiếng kéo dài vài tuần thì nên đi khám tai mũi họng.',
      action: 'Cho giọng nghỉ và uống nước giữa các ca dạy',
      ref: { name: 'NIDCD – Taking Care of Your Voice', url: 'https://www.nidcd.nih.gov/health/taking-care-your-voice' }
    },
    // ---- Đời sống: mẹo Khanh gửi 24/12/2026. once = việc làm khi cần, không cần thử 7 ngày ----
    {
      id: 'l_sticker', cat: 'life', verdict: 'good', once: true,
      title: 'Hơ ấm nhãn dán trên bát đĩa rồi gỡ',
      why: 'Hơi nóng làm mềm keo nên nhãn bong ra nguyên miếng.',
      how: 'Dùng máy sấy tóc cách khoảng 15 cm, đưa qua lại 15–30 giây rồi gỡ từ mép. Còn dính keo thì ngâm nước ấm.',
      caution: 'Đừng hơ trên bếp lửa: nhựa dễ chảy, thủy tinh nóng đột ngột dễ nứt.',
      action: 'Hơ ấm nhãn dán rồi gỡ',
      ref: { name: 'Apartment Therapy', url: 'https://www.apartmenttherapy.com/hairdryer-sticker-residue-trick-37482257' }
    },
    {
      id: 'l_melon', cat: 'life', verdict: 'mixed', once: true,
      title: 'Đặt tỏi lên dưa ăn dở để giữ tươi',
      why: 'Dưa giữ được là nhờ bọc kín và tủ lạnh. Chưa thấy nguồn đáng tin nào nói tỏi giúp thêm, mà dưa lại dễ ám mùi.',
      how: 'Cho dưa vào hộp sạch có nắp, cất tủ lạnh dưới 4–5°C ngay sau khi cắt. Ngon nhất là ăn trong hôm sau, để tối đa 4 ngày.',
      caution: 'Dưa đã cắt để ngoài quá 2 tiếng thì bỏ, trời nóng còn nhanh hỏng hơn.',
      action: 'Cất dưa đã cắt vào hộp kín, để tủ lạnh ngay',
      ref: { name: 'Bộ Y tế Canada', url: 'https://www.canada.ca/en/health-canada/services/food-safety-fruits-vegetables/melons.html' }
    },
    {
      id: 'l_coil', cat: 'life', verdict: 'avoid', once: true,
      title: 'Bẻ hương muỗi ngâm giấm và nước hoa để đuổi muỗi',
      why: 'Hương muỗi có tác dụng khi đốt, vì hoạt chất bay theo khói. Ngâm nước thì mất cơ chế đó, chỉ còn một bát nước có thuốc diệt côn trùng.',
      how: 'Nằm màn, bật quạt, đổ hết nước đọng quanh nhà. Cần thì dùng hương muỗi đúng cách ở chỗ thoáng.',
      caution: 'Bát nước này nguy hiểm nếu trẻ nhỏ hoặc thú cưng uống nhầm.',
      action: '',
      ref: { name: 'Orkin – How Do Mosquito Coils Work?', url: 'https://www.orkin.com/ask-orkin/do-mosquito-coils-work' }
    },
    {
      id: 'l_actowel', cat: 'life', verdict: 'avoid', once: true,
      title: 'Treo khăn ướt chắn gió điều hòa',
      why: 'Điều hòa cần gió lưu thông. Chắn gió làm dàn lạnh quá lạnh, có thể đóng băng, máy chạy tốn điện hơn mà phòng lâu mát.',
      how: 'Xoay cánh gió lên cao, giảm tốc độ quạt, hoặc mua tấm chắn gió điều hòa gắn cách miệng gió.',
      caution: 'Khăn ướt có thể nhỏ nước vào máy và ổ điện, để lâu dễ mốc.',
      action: '',
      ref: { name: 'Lennox – Frozen AC Unit', url: 'https://www.lennox.com/buyers-guide/guide-to-hvac/faqs/freezing' }
    },
    {
      id: 'l_towel', cat: 'life', verdict: 'mixed', once: true,
      title: 'Ngâm khăn mặt hôi với kem đánh răng và muối',
      why: 'Phần có ích là nước nóng và giặt lại. Kem đánh răng với muối không cần thiết, còn dễ để lại cặn trong khăn.',
      how: 'Giặt nước nóng với nước giặt và nửa chén baking soda, xả kỹ, phơi nắng khô hẳn. Giặt khăn sau 3–5 lần dùng.',
      caution: 'Xem nhãn khăn trước khi dùng nước nóng. Giặt rồi vẫn hôi thì thay khăn mới.',
      action: 'Giặt khăn mặt bằng nước nóng, phơi khô hẳn',
      ref: { name: 'NBC Washington, theo American Cleaning Institute', url: 'https://www.nbcwashington.com/news/local/getting-mildew-smell-out-of-towels/1897062/' }
    },
    {
      id: 'l_drain', cat: 'life', verdict: 'mixed', once: true,
      title: 'Lồng găng tay cao su vào ống thoát nước để chặn mùi',
      why: 'Nguyên lý đúng: găng tay xẹp lại thành van một chiều, nước xuống được còn mùi và côn trùng khó lên. Van silicone bán sẵn cũng hoạt động như vậy.',
      how: 'Dùng tạm thì được. Lâu dài nên mua van silicone đúng cỡ ống. Cống ít dùng thì thỉnh thoảng đổ một ca nước.',
      caution: 'Găng tay dễ mục, giữ tóc và gây nghẹt. Đừng dùng cho ống máy giặt hoặc chỗ xả mạnh.',
      action: 'Lắp van một chiều cho ống thoát nước',
      ref: { name: 'Construction Specifier – Trap-seal devices', url: 'https://constructionspecifier.com/understanding-trap-seal-protection-devices/print' }
    },
    {
      id: 'l_eggshell', cat: 'life', verdict: 'mixed', once: true,
      title: 'Lắc vỏ trứng với nước rửa chén để rửa bình, chai',
      why: 'Vỏ trứng vụn cọ được chỗ tay không với tới. Nhưng vỏ trứng sống có thể mang khuẩn Salmonella.',
      how: 'Dùng vỏ trứng đã luộc, hoặc một nắm gạo sống cho sạch hơn. Thêm nước rửa chén, nước ấm, lắc mạnh rồi tráng kỹ.',
      caution: 'Có thể làm xước nhựa, thủy tinh mỏng và đồ chống dính.',
      action: 'Rửa bình cổ hẹp bằng gạo và nước rửa chén',
      ref: { name: 'House Digest', url: 'https://www.housedigest.com/1365754/eggshells-wash-dishes' }
    },
    {
      id: 'l_pan', cat: 'life', verdict: 'avoid', once: true,
      title: 'Trộn rượu, baking soda, giấm để chảo hết dính',
      why: 'Baking soda và giấm trung hòa nhau, sủi bọt xong gần như chỉ còn nước muối loãng. Hỗn hợp này không tạo được lớp chống dính.',
      how: 'Chảo cháy: ngâm nước ấm với baking soda rồi cọ nhẹ. Chảo gang, thép: rửa sạch, lau khô, tráng dầu và đun nóng. Chảo chống dính đã tróc thì thay.',
      caution: 'Rượu dễ bắt lửa, đừng đổ vào chảo nóng hoặc gần bếp đang cháy.',
      action: '',
      ref: { name: 'Apartment Therapy, hỏi nhà hóa học Virginia Tech', url: 'https://www.apartmenttherapy.com/vinegar-baking-soda-cleaning-mixture-myth-36880375' }
    },
    {
      id: 'l_bodyodor', cat: 'skin', verdict: 'avoid', once: true,
      title: 'Trộn xà phòng, baking soda, giấm để khử mùi cơ thể',
      why: 'Baking soda và giấm trung hòa nhau nên không mạnh hơn xà phòng thường. Baking soda lại quá kiềm so với da, dễ gây rát và mẩn đỏ.',
      how: 'Tắm bằng xà phòng, lau khô kỹ nách và bàn chân, dùng lăn khử mùi, thay áo mỗi ngày.',
      caution: 'Mùi cơ thể thay đổi đột ngột hoặc rất nặng thì nên đi khám.',
      action: '',
      ref: { name: 'Yahoo, hỏi bác sĩ da liễu N. Vashi', url: 'https://www.yahoo.com/now/heres-why-natural-deodorant-gave-133000428.html' }
    },
    {
      id: 'l_gingerskin', cat: 'skin', verdict: 'avoid', once: true,
      title: 'Đắp gừng, kem đánh răng, giấm lên vết thâm nám',
      why: 'Ba thứ này đều dễ gây kích ứng, giấm và gừng đã có ca bỏng da. Da người châu Á bị viêm hoặc bỏng thường sinh thêm sắc tố, nên vết nám có thể đậm hơn.',
      how: 'Bôi kem chống nắng mỗi ngày, đội nón. Có thể thử sản phẩm chứa vitamin C hoặc retinoid. Nám lâu ngày thì gặp bác sĩ da liễu.',
      caution: 'Đốm đen lớn dần, đổi màu, méo viền hoặc chảy máu thì đi khám sớm. Lỡ đắp mà rát thì rửa ngay bằng nước sạch.',
      action: '',
      ref: { name: 'American Academy of Dermatology', url: 'https://aad.org/public/everyday-care/skin-care-secrets/routine/fade-dark-spots' }
    },
    {
      id: 'l_peanut', cat: 'life', verdict: 'good', once: true,
      title: 'Bóp lạc rang trong túi lưới cho tróc vỏ',
      why: 'Rang xong vỏ lụa giòn, hạt cọ vào nhau và vào lưới thì vỏ tróc rồi rơi ra ngoài. Cách này giống chà đậu trong khăn mà gọn hơn.',
      how: 'Để lạc nguội bớt cho vỏ giòn, cho vào túi lưới, bóp nhẹ trên thau hoặc thùng rác.',
      caution: 'Dùng túi lưới sạch. Lạc mốc hoặc có vị đắng lạ thì bỏ.',
      action: 'Bóp lạc rang trong túi lưới',
      ref: { name: 'Food52', url: 'https://food52.com/hotline/42797-questions-about-roasting-shelled-peanuts' }
    },
    {
      id: 'l_rice', cat: 'life', verdict: 'avoid', once: true,
      title: 'Bỏ đồ điện tử bị ướt vào thùng gạo',
      why: 'Apple khuyên không làm vậy: bụi và mảnh gạo có thể lọt vào làm hỏng máy. Phần đúng của mẹo là tắt nguồn ngay.',
      how: 'Tắt nguồn, rút sạc, lau khô, dốc nhẹ cho nước ra. Để nơi khô có gió hoặc trước quạt ít nhất một ngày rồi mới sạc.',
      caution: 'Đừng sạc hay sấy nóng khi còn ướt. Đồ đang cắm điện thì ngắt cầu dao trước khi chạm vào. Pin phồng hoặc nóng thì mang đi sửa.',
      action: '',
      ref: { name: 'CBS News, theo Apple', url: 'https://www.cbsnews.com/news/apple-iphone-rice' }
    },
    {
      id: 'l_potato', cat: 'life', verdict: 'avoid', once: true,
      title: 'Cắm cành hoa vào khoai tây có mật ong rồi trồng',
      why: 'Cục Công viên Singapore (NParks) đã kiểm tra và xếp loại Sai: củ khoai thối làm cành chết nhanh hơn, mật ong không giúp ra rễ.',
      how: 'Cắt vát cành 10–15 cm, bỏ bớt lá, chấm thuốc kích rễ, cắm vào đất tơi ẩm. Để chỗ sáng, tránh nắng gắt.',
      caution: 'Hoa mua ở tiệm khó ra rễ. Chỉ muốn chưng lâu thì thay nước và cắt gốc mỗi 1–2 ngày.',
      action: '',
      ref: { name: 'NParks Singapore', url: 'https://nparks.gov.sg/nparksbuzz/mar-issue-2022/gardening/debunking-online-gardening-hacks' }
    },
    {
      id: 'l_wall', cat: 'life', verdict: 'good', once: true,
      title: 'Lau vết bẩn trên tường bằng cồn, kem đánh răng, nước rửa chén',
      why: 'Cả ba đều tẩy được vết trên tường: nước rửa chén tẩy dầu, cồn tẩy mực, kem đánh răng chà nhẹ vết xước.',
      how: 'Bắt đầu với nước rửa chén pha loãng. Chưa sạch mới thêm chút cồn hoặc kem đánh răng trắng. Lau lại bằng khăn ẩm.',
      caution: 'Thử ở góc khuất trước vì có thể bay màu hoặc bóng loang, nhất là sơn mờ. Dùng cồn thì mở cửa, tránh xa lửa.',
      action: 'Lau vết bẩn trên tường, thử góc khuất trước',
      ref: { name: 'The Spruce, đăng trên AOL', url: 'https://www.aol.com/articles/8-easy-ways-scuffs-marks-220900027.html' }
    },
    {
      id: 'l_garlic', cat: 'life', verdict: 'mixed', once: true,
      title: 'Bảo quản tỏi với trà khô và muối',
      why: 'Trà khô và muối hút ẩm nên hợp lý phần nào, nhưng chưa thấy nguồn đáng tin nào thử cách này. Điều quan trọng là khô, mát và thoáng gió.',
      how: 'Để tỏi nguyên củ, chưa bóc, trong rổ hoặc túi lưới ở chỗ mát, tối, có gió.',
      caution: 'Đừng bỏ hũ kín vì tỏi dễ mốc. Tỏi mốc thì bỏ. Tỏi ngâm dầu phải để tủ lạnh và dùng sớm vì nguy cơ ngộ độc botulinum.',
      action: 'Để tỏi trong túi lưới ở chỗ khô thoáng',
      ref: { name: 'Đại học Cornell', url: 'https://smallfarms.cornell.edu/2020/07/secrets-of-storing-garlic' }
    },
    {
      id: 'l_pad', cat: 'life', verdict: 'mixed', once: true,
      title: 'Dán băng vệ sinh xịt nước hoa trong tủ quần áo',
      why: 'Cách này chỉ làm tủ thơm một thời gian. Mùi hôi tủ thường do ẩm, nước hoa che mùi chứ không xử lý được ẩm.',
      how: 'Lấy đồ ra, lau tủ, mở cửa cho khô. Đặt hộp hút ẩm hoặc túi than hoạt tính, chỉ cất đồ đã khô hẳn.',
      caution: 'Đừng để nước hoa dính vào quần áo vì dễ ố. Tủ có đốm mốc thì phải lau mốc trước.',
      action: 'Đặt hộp hút ẩm trong tủ quần áo',
      ref: { name: 'Bustle', url: 'https://www.bustle.com/life/how-to-make-your-closet-smell-good-22765948' }
    },
    {
      id: 'l_banana', cat: 'life', verdict: 'good', once: true,
      title: 'Bọc màng bọc thực phẩm quanh cuống chuối',
      why: 'Chuối tỏa khí ethylene khiến nó mau chín, nhiều nhất ở cuống. Food52 thử 4 ngày: chuối bọc cuống chín chậm hơn, tách từng quả rồi bọc thì chậm hơn chút nữa.',
      how: 'Tách rời từng quả, bọc kín cuống, để xa táo, bơ, xoài chín. Chín vừa ý thì cất tủ lạnh, vỏ thâm nhưng ruột vẫn ngon.',
      caution: 'Rửa vỏ thì sạch hơn nhưng không làm chuối ngừng chín. Rửa xong nhớ lau khô.',
      action: 'Tách chuối, bọc cuống từng quả',
      ref: { name: 'Food52', url: 'https://food52.com/blog/14734' }
    }
  ];

  // Dấu hiệu đỏ thường gặp trên mạng. stop = không cho thử; warn = nên kiểm chứng trước.
  const RED_FLAGS = [
    { level: 'stop', re: /(ngưng|ngừng|bỏ|khỏi cần|không cần|thay)( uống| dùng)? thuốc(?! lá)/, msg: 'Mẹo khuyên bỏ hoặc thay thuốc. Việc này phải hỏi bác sĩ.' },
    { level: 'stop', re: /(chữa|trị|khỏi|hết)( khỏi| hẳn| dứt điểm| tận gốc| bệnh)* (ung thư|tiểu đường|đái tháo đường|huyết áp|tim mạch|trầm cảm|gan|thận|viêm)/, msg: 'Mẹo nói chữa được bệnh. Có bệnh thì nên gặp bác sĩ.' },
    { level: 'stop', re: /nhịn (ăn|uống|nước)( hoàn toàn)?( trong| suốt| liền)? ?\d+ ?ngày|nhịn (uống )?nước/, msg: 'Nhịn ăn nhiều ngày hoặc nhịn nước có thể nguy hiểm.' },
    { level: 'stop', re: /(dán|băng|bịt)( băng)?( keo)?( dính)?( kín)? miệng/, msg: 'Dán miệng khi ngủ có nguy cơ ngạt thở.' },
    { level: 'stop', re: /kem trộn|thuốc giảm cân|(tiêm|chích) peptide|corticoid|steroid|oxy già|thủy ngân/, msg: 'Có chất dễ gây hại khi tự dùng.' },
    { level: 'warn', re: /detox|thải độc|thanh lọc/, msg: '“Detox / thải độc” chưa có bằng chứng thuyết phục.' },
    { level: 'warn', re: /giảm \d+ ?(kg|kí|ký|cân)/, msg: 'Nói chắc giảm được bao nhiêu cân thường là quảng cáo.' },
    { level: 'warn', re: /giấm.{0,20}(giảm cân|uống|đốt mỡ)|(giảm cân|uống|đốt mỡ).{0,20}giấm/, msg: 'Uống giấm táo giảm cân chưa có bằng chứng đáng tin, nghiên cứu nổi tiếng nhất đã bị rút lại.' },
    { level: 'warn', re: /(chanh|baking soda|kem đánh răng|muối nở).*(mặt|da |mụn|thâm)|(mặt|mụn|thâm).*(chanh|baking soda|kem đánh răng|muối nở)/, msg: 'Chanh, baking soda, kem đánh răng dễ gây kích ứng da.' },
    { level: 'warn', re: /thần dược|100%|bí mật|bác sĩ (giấu|không nói)|cam kết|tận gốc|dứt điểm/, msg: 'Lời lẽ kiểu quảng cáo, nên nghi ngờ.' }
  ];

  const clean = (v, max) => String(v === null || v === undefined ? '' : v).normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, max);
  // Bỏ dấu để gõ "chuoi" vẫn ra "chuối"
  const fold = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
  const cat = (id) => CATS.find((c) => c.id === id) || CATS[CATS.length - 1];
  const verdict = (id) => (Object.hasOwn(VERDICTS, id) ? VERDICTS[id] : VERDICTS.unchecked);
  const libItem = (id) => LIBRARY.find((l) => l.id === id) || null;

  function safeUrl(u) {
    try {
      const url = new URL(String(u));
      return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
    } catch (_e) {
      return '';
    }
  }

  const hostIs = (host, d) => host === d || host.endsWith(`.${d}`);
  function sourceOf(url) {
    const safe = safeUrl(url);
    if (!safe) return '';
    const h = new URL(safe).hostname.toLowerCase();
    if (hostIs(h, 'tiktok.com')) return 'TikTok';
    if (hostIs(h, 'facebook.com') || hostIs(h, 'fb.watch') || hostIs(h, 'fb.com')) return 'Facebook';
    if (hostIs(h, 'youtube.com') || hostIs(h, 'youtu.be')) return 'YouTube';
    if (hostIs(h, 'instagram.com')) return 'Instagram';
    if (hostIs(h, 'threads.net') || hostIs(h, 'threads.com')) return 'Threads';
    return h.replace(/^www\./, '');
  }

  // Tách link và nội dung từ đoạn vừa dán
  function parsePaste(text) {
    const raw = String(text || '').normalize('NFC');
    const m = raw.match(/https?:\/\/[^\s<>"']+/i);
    const url = m ? safeUrl(m[0].replace(/[).,;!?…]+$/, '')) : '';
    const rest = (m ? raw.replace(m[0], ' ') : raw).split('\n').map((l) => l.replace(/#[^\s#]+/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    return { url, source: sourceOf(url), title: clean(rest[0], 120), text: rest.join('\n').slice(0, 1500) };
  }

  function guessCat(text) {
    const t = ` ${clean(text, 2000).toLowerCase()} `;
    let best = CATS[CATS.length - 1];
    let top = 0;
    CATS.forEach((c) => {
      const score = c.words.filter((w) => t.includes(` ${w.trim()} `) || (w.includes(' ') && t.includes(w))).length;
      if (score > top) { top = score; best = c; }
    });
    return best.id;
  }

  function redFlags(text) {
    const t = `${clean(text, 3000).toLowerCase()} `;
    return RED_FLAGS.filter((f) => f.re.test(t)).map(({ level, msg }) => ({ level, msg }));
  }

  // Bỏ phần theo dõi trong link để nhận ra mẹo đã lưu
  function urlKey(u) {
    const safe = safeUrl(u);
    if (!safe) return '';
    const url = new URL(safe);
    const keep = ['v', 'story_fbid', 'fbid', 'id'].map((k) => (url.searchParams.get(k) ? `${k}=${url.searchParams.get(k)}` : '')).filter(Boolean);
    return `${url.hostname.replace(/^(www|m|vm|vt)\./, '')}${url.pathname.replace(/\/$/, '')}?${keep.join('&')}`;
  }

  // Mẹo từ thư viện chỉ lưu mã, nội dung luôn lấy bản mới nhất
  function hydrate(t) {
    const lib = t.lib ? libItem(t.lib) : null;
    return lib ? { ...lib, ...t, title: lib.title, cat: lib.cat, verdict: lib.verdict, why: lib.why, how: lib.how, caution: lib.caution, action: lib.action, ref: lib.ref } : t;
  }

  const all = () => S.get('tips').map(hydrate);
  const find = (id) => all().find((t) => t.id === id) || null;
  const findByLib = (libId) => all().find((t) => t.lib === libId) || null;
  const findByUrl = (url) => (urlKey(url) ? all().find((t) => urlKey(t.url) === urlKey(url)) || null : null);

  function patch(id, change) {
    return S.set('tips', S.get('tips').map((t) => (t.id === id ? { ...t, ...change } : t)));
  }

  function insert(tip) {
    const list = S.get('tips');
    if (list.length >= MAX_TIPS) return { error: `Sổ đã đủ ${MAX_TIPS} mẹo — xóa bớt mẹo cũ nhé` };
    const row = { id: `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`, status: 'saved', created: S.getTodayKey(), ...tip };
    if (!S.set('tips', [row, ...list])) return { error: 'Chưa lưu được' };
    return { tip: hydrate(row) };
  }

  function add({ title, url, text, cat: c }) {
    const t = clean(title, 160);
    if (!t) return { error: 'Ghi ngắn gọn mẹo này nói gì nhé' };
    const dup = findByUrl(url);
    if (dup) return { tip: dup, duplicate: true };
    return insert({
      title: t, url: safeUrl(url), source: sourceOf(url), text: String(text || '').slice(0, 1500),
      cat: CATS.some((x) => x.id === c) ? c : guessCat(`${t} ${text || ''}`), verdict: 'unchecked', why: '', how: '', caution: '', action: ''
    });
  }

  const addFromLibrary = (libId) => {
    const had = findByLib(libId);
    if (had) return { tip: had, duplicate: true };
    return libItem(libId) ? insert({ lib: libId }) : { error: 'Không tìm thấy mẹo' };
  };

  const remove = (id) => S.set('tips', S.get('tips').filter((t) => t.id !== id));

  // ---- Thử 7 ngày ----
  const dayNumber = (key) => { const [y, m, d] = key.split('-').map(Number); return Date.UTC(y, m - 1, d) / 86400000; };

  function trialInfo(tip) {
    if (!tip || tip.status !== 'trying' || !tip.trial) return null;
    const start = dayNumber(tip.trial.start);
    const day = dayNumber(S.getTodayKey()) - start + 1;
    const done = tip.trial.done || [];
    const marks = Array.from({ length: TRIAL_DAYS }, (_, i) => done.some((k) => dayNumber(k) === start + i));
    return { day, marks, count: marks.filter(Boolean).length, doneToday: done.includes(S.getTodayKey()), over: day > TRIAL_DAYS || (day === TRIAL_DAYS && done.includes(S.getTodayKey())) };
  }

  const trials = () => all().filter((t) => t.status === 'trying');

  // null = được thử; chuỗi = lý do không được
  function trialBlock(tip) {
    if (tip.verdict === 'avoid') return 'Mẹo này được đánh giá là không nên làm.';
    if (tip.once) return 'Việc này làm khi cần, không cần thử 7 ngày.';
    const stop = tip.lib ? null : redFlags(`${tip.title} ${tip.text || ''}`).find((f) => f.level === 'stop');
    return stop ? stop.msg : null;
  }

  function startTrial(id) {
    const tip = find(id);
    if (!tip) return { error: 'Không tìm thấy mẹo' };
    const block = trialBlock(tip);
    if (block) return { error: block };
    if (tip.status !== 'trying' && trials().length >= MAX_TRIALS) return { error: `Đang thử ${MAX_TRIALS} mẹo rồi. Xong bớt một mẹo hãy thêm, để biết mẹo nào thật sự có ích.` };
    return patch(id, { status: 'trying', trial: { start: S.getTodayKey(), done: [] } }) ? { ok: true } : { error: 'Chưa lưu được' };
  }

  function toggleToday(id) {
    const tip = find(id);
    const info = trialInfo(tip);
    if (!info || info.day > TRIAL_DAYS) return false;
    const today = S.getTodayKey();
    const done = tip.trial.done || [];
    return patch(id, { trial: { ...tip.trial, done: done.includes(today) ? done.filter((k) => k !== today) : [...done, today] } });
  }

  // Giữ: đưa thẳng vào Thói quen hằng ngày. Bỏ: vẫn nằm trong sổ để nhớ là đã thử.
  function finish(id, keep) {
    const tip = find(id);
    if (!tip) return { error: 'Không tìm thấy mẹo' };
    if (keep) {
      const habits = S.get('habits');
      const hid = `tip_${tip.id}`;
      if (!habits.some((h) => h.id === hid)) {
        if (habits.length >= 20) return { error: 'Đã đủ 20 thói quen — bớt một việc rồi thêm nhé' };
        if (!S.set('habits', [...habits, { id: hid, title: clean(tip.action || tip.title, 80), category: cat(tip.cat).label, icon: '' }])) return { error: 'Chưa lưu được' };
      }
    }
    return patch(id, { status: keep ? 'kept' : 'dropped' }) ? { ok: true } : { error: 'Chưa lưu được' };
  }

  // ---- Nhờ Gemini kiểm chứng (sao chép – dán, không cần khóa API) ----
  function geminiPrompt(tip) {
    return [
      'Bạn là người kiểm chứng mẹo sức khỏe và đời sống. Hãy kiểm tra mẹo mình thấy trên mạng dưới đây, tìm trên web các nguồn đáng tin (tổng quan nghiên cứu, WHO, hội y khoa, cơ quan nhà nước).',
      '',
      `MẸO: ${tip.title}`,
      tip.text && tip.text !== tip.title ? `NỘI DUNG KÈM THEO: ${tip.text}` : '',
      tip.url ? `LINK: ${tip.url}` : '',
      '',
      'Nếu không mở được link hoặc video, cứ đánh giá theo phần chữ, đừng đoán nội dung video. Không chắc thì chọn CHƯA CHẮC CHẮN.',
      'Trả lời bằng tiếng Việt, đúng 7 dòng sau, không thêm gì khác:',
      'KẾT LUẬN: (chọn một: CÓ CƠ SỞ / CHƯA CHẮC CHẮN / KHÔNG NÊN)',
      'VIỆC LÀM: (việc cụ thể làm mỗi ngày, dưới 12 chữ)',
      'VÌ SAO: (1–2 câu, nêu mức bằng chứng)',
      'CÁCH LÀM: (1–2 câu)',
      'THẬN TRỌNG: (ai không nên làm, rủi ro)',
      `NHÓM: (chọn một: ${CATS.map((c) => c.label).join(' / ')})`,
      'NGUỒN: (một link đáng tin nhất)'
    ].filter((l, i, a) => l || a[i - 1]).join('\n');
  }

  const LABELS = { 'KẾT LUẬN': 'verdict', 'VIỆC LÀM': 'action', 'VÌ SAO': 'why', 'CÁCH LÀM': 'how', 'THẬN TRỌNG': 'caution', 'NHÓM': 'cat', 'NGUỒN': 'ref' };

  function parseAnswer(text) {
    const out = {};
    let key = null;
    String(text || '').normalize('NFC').split('\n').forEach((line) => {
      const l = line.replace(/[*_`#>]+/g, '').replace(/^\s*(?:[-•]|\d+[.)])\s*/, '').trim();
      const label = Object.keys(LABELS).find((k) => l.toUpperCase().startsWith(k) && /^\s*[:：]/.test(l.slice(k.length)));
      if (label) {
        key = LABELS[label];
        out[key] = l.slice(label.length).replace(/^\s*[:：]\s*/, '');
      } else if (key && l) {
        out[key] = `${out[key]} ${l}`.trim();
      }
    });
    const v = (out.verdict || '').toUpperCase();
    // Xét "KHÔNG NÊN" và "CHƯA" trước vì câu dài có thể nhắc cả "có cơ sở"
    const result = v.includes('KHÔNG NÊN') ? 'avoid' : v.includes('CHƯA') ? 'mixed' : v.includes('CÓ CƠ SỞ') ? 'good' : null;
    // Câu trả lời còn nguyên phần gợi ý "chọn một" nghĩa là dán nhầm câu hỏi
    if (!result || !out.why || v.includes('CHỌN MỘT')) return null;
    const c = CATS.find((x) => (out.cat || '').toLowerCase().includes(x.label.toLowerCase()));
    const link = (out.ref || '').match(/https?:\/\/[^\s)\]]+/);
    const url = link ? safeUrl(link[0].replace(/[.,;]+$/, '')) : '';
    return {
      verdict: result,
      action: clean(out.action, 80),
      why: clean(out.why, 600),
      how: clean(out.how, 600),
      caution: clean(out.caution, 600),
      ...(c ? { cat: c.id } : {}),
      ref: url ? { name: `Gemini dẫn: ${new URL(url).hostname.replace(/^www\./, '')}`, url } : null,
      by: 'gemini'
    };
  }

  const applyAnswer = (id, parsed) => patch(id, { ...parsed, checked: S.getTodayKey() });

  // Mỗi ngày một mẹo trong thư viện, ưu tiên mẹo chưa lưu vào sổ
  function tipOfDay() {
    const saved = new Set(S.get('tips').map((t) => t.lib).filter(Boolean));
    const pool = LIBRARY.filter((l) => !saved.has(l.id));
    const list = pool.length ? pool : LIBRARY;
    return list[dayNumber(S.getTodayKey()) % list.length];
  }

  return {
    fold, TRIAL_DAYS, CATS, VERDICTS, LIBRARY, cat, verdict, libItem, safeUrl, sourceOf, parsePaste, guessCat, redFlags,
    all, find, findByLib, findByUrl, add, addFromLibrary, remove, patch, trials, trialInfo, trialBlock, startTrial, toggleToday,
    finish, geminiPrompt, parseAnswer, applyAnswer, tipOfDay
  };
})();
