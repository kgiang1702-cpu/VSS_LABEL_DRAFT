/**
 * VSS LABEL — Transactional Email Module (Demo + Ready Webhook Relay)
 * Generates branded HTML emails matching VSS 2026 identity (#FFFEF2 / #7A1121 / #231F20).
 */
window.VSSEmail = (() => {
  const LOG_KEY = "vss_email_log_v1";

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function money(n) {
    return new Intl.NumberFormat("vi-VN").format(Number(n) || 0) + "đ";
  }

  function loadLog() {
    try {
      const raw = localStorage.getItem(LOG_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveLog(list) {
    try {
      localStorage.setItem(LOG_KEY, JSON.stringify(list.slice(0, 50)));
    } catch { /* ignore storage quota */ }
  }

  function buildWelcomeEmail(member) {
    const cfg = window.VSS_CONFIG;
    const subject = `Chào mừng ${member.fullName} đến với VSS LABEL`;
    const bodyHtml = `
      <div class="email-header-band">VSS® LABEL · WELCOME</div>
      <div class="email-body">
        <p>Xin chào <strong>${esc(member.fullName)}</strong>,</p>
        <p>Tài khoản thành viên VSS LABEL của bạn đã được đăng ký thành công.</p>
        <p style="background:#f7f4ea;border:1px solid #e9e1d6;padding:12px 14px;border-radius:6px;">
          <strong>Thông tin tài khoản:</strong><br>
          Email: ${esc(member.email)}<br>
          Số điện thoại: ${esc(member.phone)}<br>
          Ngày sinh: ${esc(member.dob)} · Giới tính: ${esc(member.gender)}
        </p>
        <p>Mã ưu đãi chào mừng dành cho đơn hàng đầu tiên: <strong>WELCOME</strong> (giảm 30.000đ).</p>
        <p style="color:#6f6266;font-size:12px;margin-top:18px;">
          Hotline: ${esc(cfg.hotline)} · Email: ${esc(cfg.email)}
        </p>
      </div>
    `;
    return {
      id: "MAIL-" + Date.now(),
      type: "welcome",
      to: member.email,
      toName: member.fullName,
      subject,
      createdAt: new Date().toLocaleString("vi-VN"),
      bodyHtml,
      relayStatus: "demo"
    };
  }

  function buildOrderEmail(order) {
    const cfg = window.VSS_CONFIG;
    const subject = `Xác nhận đơn hàng ${order.code} — VSS LABEL`;
    const rowsHtml = order.items.map(it => `
      <tr>
        <td style="padding:8px 10px 8px 0;border-bottom:1px solid #e9e1d6;width:60px;vertical-align:top;">
          ${it.img ? `<img src="${esc(it.img)}" alt="${esc(it.name)}" style="width:50px;height:66px;object-fit:cover;object-position:center 18%;border:1px solid #e9e1d6;border-radius:3px;display:block;">` : ""}
        </td>
        <td style="padding:8px 8px 8px 0;border-bottom:1px solid #e9e1d6;vertical-align:top;">
          <strong>${esc(it.name)}</strong><br>
          <span style="color:#6f6266;font-size:12px;">${esc(it.colorName || it.color || "")} / Size ${esc(it.size)} × ${it.qty}</span>
        </td>
        <td style="padding:8px 0;border-bottom:1px solid #e9e1d6;text-align:right;white-space:nowrap;vertical-align:top;">
          ${money(it.price * it.qty)}
        </td>
      </tr>
    `).join("");

    const invoiceBlock = order.invoice?.requested
      ? `<p style="background:#f7f4ea;padding:10px 12px;border-radius:6px;font-size:12px;">
          <strong>Yêu cầu xuất Hóa đơn điện tử:</strong><br>
          Đơn vị: ${esc(order.invoice.company)} · MST: ${esc(order.invoice.taxCode)}<br>
          Email nhận HĐ: ${esc(order.invoice.email)}
         </p>`
      : "";

    const bodyHtml = `
      <div class="email-header-band">VSS® LABEL · ORDER ${esc(order.code)}</div>
      <div class="email-body">
        <p>Xin chào <strong>${esc(order.customer.fullName)}</strong>,</p>
        <p>VSS LABEL đã nhận được đơn hàng thử nghiệm <strong>${esc(order.code)}</strong> của bạn (${esc(order.createdAt)}). <em>Lưu ý: Hệ thống demo không trừ tiền thật.</em></p>
        <table style="width:100%;border-collapse:collapse;margin:14px 0;">
          ${rowsHtml}
        </table>
        <div style="font-size:13px;line-height:1.8;text-align:right;">
          Tạm tính: <strong>${money(order.subtotal)}</strong><br>
          Phí vận chuyển: <strong>${order.shipping === 0 ? "Miễn phí" : money(order.shipping)}</strong><br>
          ${order.discount > 0 ? `Voucher (${esc(order.voucherCode)}): <strong>-${money(order.discount)}</strong><br>` : ""}
          <span style="font-size:15px;color:#7A1121;">Tổng thanh toán: <strong>${money(order.total)}</strong></span>
        </div>
        <p style="background:#f7f4ea;border:1px solid #e9e1d6;padding:12px 14px;border-radius:6px;margin-top:14px;font-size:12px;">
          <strong>Thông tin giao hàng:</strong><br>
          ${esc(order.customer.fullName)} — ${esc(order.customer.phone)}<br>
          ${esc(order.customer.address)}, ${esc(order.customer.wardDistrictProvince)}<br>
          Thanh toán: <strong>${esc(order.paymentLabel)}</strong><br>
          Xác nhận gọi điện: ${order.confirmCall ? "Có" : "Không"}
        </p>
        ${invoiceBlock}
        <p style="color:#6f6266;font-size:12px;margin-top:18px;">
          Mọi thắc mắc xin liên hệ ${esc(cfg.hotline)} · ${esc(cfg.email)}.<br>
          <em>*Email xác nhận thử nghiệm — sẽ gửi thật tới hộp thư khách khi kết nối Cloudflare Worker / Resend endpoint tại js/config.js.</em>
        </p>
      </div>
    `;
    return {
      id: "MAIL-" + Date.now(),
      type: "order",
      to: order.customer.email,
      toName: order.customer.fullName,
      subject,
      createdAt: order.createdAt,
      bodyHtml,
      relayStatus: "demo"
    };
  }

  async function dispatch(mailObj) {
    const url = window.VSS_CONFIG?.emailWebhookUrl?.trim();
    if (url) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: mailObj.to,
            toName: mailObj.toName,
            subject: mailObj.subject,
            html: mailObj.bodyHtml,
            type: mailObj.type
          })
        });
        mailObj.relayStatus = res.ok ? "sent" : "failed";
      } catch {
        mailObj.relayStatus = "failed";
      }
    } else {
      mailObj.relayStatus = "demo";
    }
    const log = loadLog();
    log.unshift(mailObj);
    saveLog(log);
    return mailObj;
  }

  function downloadHtml(mailObj) {
    const doc = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${esc(mailObj.subject)}</title><style>body{font-family:Arial,sans-serif;background:#f4f1ea;padding:24px;color:#231F20}.email-header-band{background:#7A1121;color:#FFFEF2;padding:18px;text-align:center;font-weight:700;letter-spacing:2px}.email-body{background:#FFFEF2;padding:24px;max-width:600px;margin:0 auto;border:1px solid #e9e1d6}</style></head><body>${mailObj.bodyHtml}</body></html>`;
    const blob = new Blob([doc], { type: "text/html;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${mailObj.id}.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return { esc, money, loadLog, buildWelcomeEmail, buildOrderEmail, dispatch, downloadHtml };
})();
