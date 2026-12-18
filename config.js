/* =====================================================================
   FILE CẤU HÌNH KHẢO SÁT – chỉ cần sửa file này cho mỗi khảo sát mới.
   - Đổi tiêu đề, câu hỏi, danh sách sản phẩm, hình ảnh ở đây.
   - submitUrl: https://script.google.com/macros/s/AKfycbwuVyxmo8-mTEuVn-qwq3Gsxo0EZ0pu5Dh37Cgu8B4f7FMvb-BqhONjOJlbvqzv4RvXGA/exec
   - Ảnh đặt trong thư mục images/ và ghi đúng tên file.
   ===================================================================== */
window.SURVEY = {
  id: "ostar-swing-20th-concept",
  title: "Khảo sát vị ưa thích",
  subtitle: "O'Star & Swing · 20th Anniversary concept",
  intro:
    "Bạn sẽ xem lần lượt từng hương vị, chấm điểm mức độ yêu thích (thang 9) và cho biết đã từng ăn sản phẩm chưa. Cuối mỗi phần, chọn 5 vị bạn muốn mua thử nhất. Mất khoảng 5–7 phút.",
  submitUrl: "", // https://script.google.com/macros/s/AKfycbwuVyxmo8-mTEuVn-qwq3Gsxo0EZ0pu5Dh37Cgu8B4f7FMvb-BqhONjOJlbvqzv4RvXGA/exec
  thankYou: "Cảm ơn bạn đã tham gia khảo sát!",

  /* Thông tin người trả lời (không có trong bảng câu hỏi gốc – có thể xoá/sửa). */
  respondent: [
    { key: "name", label: "Họ và tên", type: "text", required: false },
    { key: "gender", label: "Giới tính", type: "single", required: true,
      options: ["Nam", "Nữ", "Khác"] },
    { key: "age", label: "Độ tuổi", type: "single", required: true,
      options: ["Dưới 18", "18–24", "25–34", "35–44", "45 trở lên"] }
  ],

  /* Câu hỏi lặp lại cho mỗi sản phẩm. {name} sẽ được thay bằng tên vị. */
  productQuestions: [
    { key: "like", type: "scale", min: 1, max: 9,
      label: "Mức độ yêu thích của bạn cho sản phẩm có hương vị \"{name}\" (thang điểm 9)",
      lowLabel: "1 = Cực kỳ không thích", highLabel: "9 = Cực kỳ thích" },
    { key: "tried", type: "single",
      label: "Bạn đã từng ăn sản phẩm bánh này chưa?",
      options: ["Đã từng ăn và không muốn ăn nữa", "Chưa từng ăn", "Thỉnh thoảng có mua", "Mua thường xuyên"] }
  ],

  sections: [
    {
      id: "ostar",
      title: "Khảo sát vị ưa thích (1) · O'Star",
      products: [
        { code: "O01", name: "Khoai tây chiên vị nguyên bản", short: "Vị khoai tây tự nhiên", img: "ostar-01-flavor.jpg", pack: "ostar-01-pack.jpg" },
        { code: "O02", name: "Tảo biển/Rong biển", short: "Vị tảo biển", img: "ostar-02-flavor.jpg", pack: "ostar-02-pack.jpg" },
        { code: "O03", name: "Kimchi", short: "Vị kim chi", img: "ostar-03-flavor.jpg", pack: "ostar-03-pack.jpg" },
        { code: "O04", name: "Phô mai trứng muối", short: "Vị phô mai trứng muối", img: "ostar-04-flavor.jpg", pack: "ostar-04-pack.jpg" },
        { code: "O05", name: "Cua sốt Singapore", short: "Vị cua sốt Singapore", img: "ostar-05-flavor.jpg", pack: "ostar-05-pack.jpg" },
        { code: "O06", name: "Sốt Mayo Hàn Quốc", short: "Vị xốt Mayo kiểu Hàn Quốc", img: "ostar-06-flavor.jpg", pack: "ostar-06-pack.jpg" },
        { code: "O07", name: "Bơ mật ong", short: "Vị bơ mật ong", img: "ostar-07-flavor.jpg", pack: "ostar-07-pack.jpg" },
        { code: "O08", name: "Sườn nướng tảng", short: "Vị sườn nướng tảng", img: "ostar-08-flavor.jpg", pack: "ostar-08-pack.jpg" },
        { code: "O09", name: "Tảo đậm", short: "Vị tảo đậm", img: "ostar-09-flavor.jpg", pack: "ostar-09-pack.jpg" },
        { code: "O10", name: "Tôm hùm cháy tỏi", short: "Vị tôm hùm cháy tỏi", img: "ostar-10-flavor.jpg", pack: "ostar-10-pack.jpg" },
        { code: "O11", name: "Kem chua hành", short: "Vị kem chua hành", img: "ostar-11-flavor.jpg", pack: "ostar-11-pack.jpg" },
        { code: "O12", name: "Xoài lắc muối ớt", short: "Vị xoài lắc muối ớt", img: "ostar-12-flavor.jpg", pack: "ostar-12-pack.jpg" },
        { code: "O13", name: "Phô mai kiểu Pháp", short: "Vị phô mai kiểu Pháp", img: "ostar-13-flavor.jpg", pack: "ostar-13-pack.jpg" },
        { code: "O14", name: "Cơm tấm sườn trứng", short: "Vị cơm tấm sườn trứng", img: "ostar-14-flavor.jpg", pack: "ostar-14-pack.jpg" },
        { code: "O15", name: "Thịt trâu gác bếp", short: "Vị thịt trâu gác bếp", img: "ostar-15-flavor.jpg", pack: "ostar-15-pack.jpg" },
        { code: "O16", name: "Mực nướng cay", short: "Vị mực nướng cay", img: "ostar-16-flavor.jpg", pack: "ostar-16-pack.jpg" }
      ],
      rank: {
        top: 5,
        label: "Sau khi xem tất cả 16 hương vị của O'Star, hãy chọn và xếp hạng 5 vị mà bạn MUỐN MUA THỬ NHẤT",
        hint: "Chạm lần lượt theo thứ tự: vị muốn mua nhất là số 1. Chạm lại để bỏ chọn."
      }
    },
    {
      id: "swing",
      title: "Khảo sát vị ưa thích (2) · Swing",
      products: [
        { code: "S01", name: "Bò bít tết New York", short: "Vị bò bít tết New York", img: "swing-01-flavor.jpg", pack: "swing-01-pack.jpg" },
        { code: "S02", name: "Gà Teriyaki Osaka", short: "Vị gà Teriyaki Osaka", img: "swing-02-flavor.jpg", pack: "swing-02-pack.jpg" },
        { code: "S03", name: "Phô mai 2 lớp - Double cheese", short: "Vị Double cheese", img: "swing-03-flavor.jpg", pack: "swing-03-pack.jpg" },
        { code: "S04", name: "Tảo nướng", short: "Vị tảo nướng", img: "swing-04-flavor.jpg", pack: "swing-04-pack.jpg" },
        { code: "S05", name: "Mật ong bơ tỏi", short: "Vị mật ong bơ tỏi", img: "swing-05-flavor.jpg", pack: "swing-05-pack.jpg" },
        { code: "S06", name: "Pizza", short: "Vị pizza", img: "swing-06-flavor.jpg", pack: "swing-06-pack.jpg" },
        { code: "S07", name: "Phô mai cay", short: "Vị phô mai cay", img: "swing-07-flavor.jpg", pack: "swing-07-pack.jpg" },
        { code: "S08", name: "Lẩu thái Tomyum", short: "Vị lẩu thái Tomyum", img: "swing-08-flavor.jpg", pack: "swing-08-pack.jpg" },
        { code: "S09", name: "Tacos bò bằm", short: "Vị Tacos bò bằm", img: "swing-09-flavor.jpg", pack: "swing-09-pack.jpg" },
        { code: "S10", name: "Khô bò xé sợi", short: "Vị khô bò xé sợi", img: "swing-10-flavor.jpg", pack: "swing-10-pack.jpg" }
      ],
      rank: {
        top: 5,
        label: "Sau khi xem tất cả 10 hương vị của Swing, hãy chọn và xếp hạng 5 vị mà bạn MUỐN MUA THỬ NHẤT",
        hint: "Chạm lần lượt theo thứ tự: vị muốn mua nhất là số 1. Chạm lại để bỏ chọn."
      }
    }
  ]
};
