import React, { useState } from "react";
import "./Support.css";

const FAQS = [
  { q:"Giờ mở cửa của nhà hàng?", a:"Nhà hàng mở cửa từ 10:00 – 22:00, tất cả các ngày trong tuần kể cả lễ Tết." },
  { q:"Có thể đặt tiệc riêng không?", a:"Chúng tôi có phòng VIP và khu vực riêng tư cho các buổi tiệc từ 10 người trở lên. Vui lòng liên hệ trước ít nhất 48 giờ." },
  { q:"Có chỗ đỗ xe không?", a:"Nhà hàng có bãi đỗ xe miễn phí cho khách hàng, có thể chứa tới 50 xe ô tô." },
  { q:"Có nhận đặt đồ ăn mang về không?", a:"Có, chúng tôi nhận đặt đồ mang về qua điện thoại hoặc ứng dụng giao hàng đối tác." },
  { q:"Chính sách hủy bàn như thế nào?", a:"Có thể hủy miễn phí trước 2 giờ so với giờ đặt. Sau thời điểm này có thể áp dụng phí hủy theo quy định." },
];

export default function Support() {
  const [form,   setForm]   = useState({ name:"", email:"", phone:"", message:"" });
  const [sent,   setSent]   = useState(false);
  const [open,   setOpen]   = useState(null);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = e => { e.preventDefault(); if(form.name && form.message) setSent(true); };

  return (
    <div className="sup-page animate-fade-up">
      {/* HERO */}
      <div className="sup-hero">
        <div className="container">
          <div className="section-label">Hỗ Trợ</div>
          <h1 className="section-title">Liên Hệ <span>Với Chúng Tôi</span></h1>
          <p style={{ color:"var(--text-muted)", marginTop:12, fontSize:15 }}>
            Đội ngũ chúng tôi luôn sẵn sàng hỗ trợ bạn 7 ngày/tuần
          </p>
        </div>
      </div>

      <div className="container">
        <div className="sup-layout">
          {/* LEFT — CONTACT FORM */}
          <div className="sup-form-card">
            <h3 className="sup-card-title">Gửi Tin Nhắn</h3>
            {sent ? (
              <div className="sup-sent">
                <div style={{ fontSize:52, marginBottom:14 }}>✉️</div>
                <h4 style={{ color:"var(--gold)", fontFamily:"var(--font-display)", fontSize:22, marginBottom:10 }}>
                  Đã gửi thành công!
                </h4>
                <p style={{ color:"var(--text-muted)", fontSize:14 }}>
                  Chúng tôi sẽ phản hồi trong vòng 24 giờ qua email hoặc điện thoại của bạn.
                </p>
                <button className="btn-gold" style={{ marginTop:20 }} onClick={() => { setSent(false); setForm({name:"",email:"",phone:"",message:""}); }}>
                  Gửi Thêm
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="res-grid-2">
                  <div className="form-group">
                    <label className="form-label">Họ tên *</label>
                    <input className="form-input" name="name" placeholder="Nguyễn Văn A"
                      value={form.name} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Số điện thoại</label>
                    <input className="form-input" name="phone" type="tel" placeholder="0901234567"
                      value={form.phone} onChange={handleChange} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input className="form-input" name="email" type="email" placeholder="email@example.com"
                    value={form.email} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Nội dung *</label>
                  <textarea className="form-input" name="message" rows={5}
                    placeholder="Nhập câu hỏi hoặc phản hồi của bạn..."
                    value={form.message} onChange={handleChange} style={{ resize:"none" }} />
                </div>
                <button type="submit" className="btn-gold" style={{ width:"100%" }}
                  disabled={!form.name || !form.message}>
                  Gửi Tin Nhắn →
                </button>
              </form>
            )}
          </div>

          {/* RIGHT */}
          <div className="sup-right">
            {/* Contact info */}
            <div className="sup-info-card">
              <h3 className="sup-card-title">Thông Tin Liên Hệ</h3>
              <div className="sup-info-list">
                {[
                  { icon:"📍", label:"Địa chỉ",   val:"123 Nguyễn Huệ, Quận 1, TP.HCM" },
                  { icon:"📞", label:"Điện thoại", val:"(028) 1234 5678" },
                  { icon:"✉️", label:"Email",      val:"hello@huongviviet.vn" },
                  { icon:"🕐", label:"Giờ mở cửa",val:"10:00 – 22:00 (T.2 – CN)" },
                ].map((i, idx) => (
                  <div key={idx} className="sup-info-item">
                    <span className="sup-info-icon">{i.icon}</span>
                    <div>
                      <div className="sup-info-label">{i.label}</div>
                      <div className="sup-info-val">{i.val}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* FAQ */}
            <div className="sup-faq-card">
              <h3 className="sup-card-title">Câu Hỏi Thường Gặp</h3>
              <div className="sup-faq-list">
                {FAQS.map((faq, i) => (
                  <div key={i} className={`sup-faq-item ${open === i ? "open" : ""}`}>
                    <button className="sup-faq-q" onClick={() => setOpen(open === i ? null : i)}>
                      <span>{faq.q}</span>
                      <span className="sup-faq-arrow">{open === i ? "▲" : "▼"}</span>
                    </button>
                    {open === i && <div className="sup-faq-a">{faq.a}</div>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
