/* =====================================================================
   GREEN AI – FILE CẤU HÌNH
   Cô/thầy và các em chỉ cần chỉnh file này để đổi mô hình, nhãn, hướng dẫn.
   ===================================================================== */

window.GREEN_AI_CONFIG = {

  /* ---------- 1. ĐƯỜNG DẪN MÔ HÌNH TEACHABLE MACHINE ----------
     Cách A (mô hình để cùng thư mục web):  "./model/"
        -> thư mục model/ chứa 3 file: model.json, metadata.json, weights.bin
     Cách B (dùng link chia sẻ của Teachable Machine):
        "https://teachablemachine.withgoogle.com/models/XXXXXXXXX/"
     (nhớ có dấu / ở cuối)                                                  */
  MODEL_URL: "./model/",

  /* ---------- 2. NGƯỠNG VÀ ĐỘ NHẠY ---------- */
  CONFIDENCE_THRESHOLD: 0.85,  // độ tin cậy tối thiểu (0.85 = 85%) mới được ghi vào thống kê
  STABLE_FRAMES: 8,            // số lần dự đoán liên tiếp phải giống nhau (khoảng 1–1,5 giây)
  PREDICT_INTERVAL_MS: 150,    // thời gian giữa 2 lần dự đoán (ms)
  COOLDOWN_MS: 2000,           // thời gian nghỉ tối thiểu giữa 2 lần ghi nhận (ms)

  /* ---------- 3. CÁC NHÓM RÁC ----------
     Khóa (nhua, giay, huuco) là tên nội bộ.
     "aliases" là các từ để nhận ra tên lớp (class) em đặt trong Teachable Machine.
     Không phân biệt hoa/thường và dấu: "Rác nhựa", "rac nhua", "Plastic" đều được.  */
  CLASSES: {
    nhua: {
      name: "Rác nhựa",
      icon: "🧴",
      color: "#2f80ed",
      aliases: ["nhua", "plastic"],
      bin: "Thùng rác tái chế (nhựa)",
      tips: [
        "Đổ hết nước hoặc thức ăn còn lại trong chai, hộp.",
        "Tráng sơ cho sạch, để ráo rồi mới bỏ vào thùng.",
        "Vặn chặt nắp chai, ép dẹt để tiết kiệm chỗ chứa.",
        "Túi ni lông dính bẩn, dầu mỡ thì bỏ vào thùng rác còn lại.",
        "Ưu tiên dùng bình nước, hộp cơm cá nhân để giảm rác nhựa dùng một lần."
      ]
    },
    giay: {
      name: "Giấy",
      icon: "📄",
      color: "#f2994a",
      aliases: ["giay", "paper"],
      bin: "Thùng rác tái chế (giấy)",
      tips: [
        "Chỉ bỏ giấy sạch và khô: giấy vở cũ, tờ rơi, hộp giấy.",
        "Gấp gọn, xếp phẳng giấy bìa để tiết kiệm chỗ.",
        "Giấy ướt, dính dầu mỡ, khăn giấy đã dùng không bỏ vào thùng giấy tái chế.",
        "Tận dụng cả hai mặt giấy trước khi bỏ đi."
      ]
    },
    huuco: {
      name: "Rác hữu cơ",
      icon: "🍎",
      color: "#27ae60",
      aliases: ["huuco", "huu co", "organic"],
      bin: "Thùng rác hữu cơ",
      tips: [
        "Gồm vỏ trái cây, rau củ, thức ăn thừa, lá cây.",
        "Để ráo nước trước khi bỏ vào thùng rác hữu cơ.",
        "Không để lẫn nhựa, kim loại, ni lông vào rác hữu cơ.",
        "Rác hữu cơ có thể ủ thành phân bón cho vườn trường (nếu nhà trường có khu ủ phân)."
      ]
    }
  },

  /* Tên lớp "không có rác" (nền). Nên có lớp này trong Teachable Machine để AI
     không đoán bừa khi camera không thấy vật nào. Lớp này KHÔNG tính vào thống kê. */
  BACKGROUND_ALIASES: ["nen", "background", "khong co rac", "trong", "none"]
};
