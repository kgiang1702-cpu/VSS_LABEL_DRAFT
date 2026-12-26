/**
 * VSS LABEL — Storefront Configuration (2026 Local Prototype)
 * Email Relay: Leave empty for built-in Demo Inbox + Branded HTML Email Preview.
 * When deploying live on Cloudflare Pages/Workers (like Sổ giá VSS), point
 * emailWebhookUrl to your Worker endpoint (e.g. Resend / Mailgun / Apps Script)
 * to send REAL transactional emails to customers with zero frontend secrets!
 */
window.VSS_CONFIG = {
  brandName: "VSS LABEL",
  legalName: "Công ty TNHH VSS LABEL",
  taxId: "0319638774",
  hotline: "0703 030331",
  email: "care@vsslabel.com",
  collabEmail: "collab@vsslabel.com",
  hours: "08:00 - 22:00",
  address: "",
  freeShipThreshold: 300000,
  announcementText: "MADE FOR YOU  |  VSS — SS26 JUST ARRIVED",
  bankInfo: {
    bank: "Techcombank",
    accountNo: "33131",
    accountName: "CONG TY TNHH VSS LABEL",
    notePrefix: "VSS"
  },
  // Demo vouchers for testing Checkout flow (with expiry dates for Member Profile popup)
  vouchers: {
    "VSS10": { type: "percent", value: 10, label: "Giảm 10% đơn hàng thử nghiệm", expiry: "31/03/2027" },
    "WELCOME": { type: "fixed", value: 30000, label: "Giảm 30.000đ cho thành viên mới", expiry: "30/06/2027" },
    "SS26": { type: "fixed", value: 50000, label: "Ưu đãi BST SS26 - 50.000đ", expiry: "30/04/2027" }
  },
  // Set this URL when connecting a live backend email relay (Cloudflare Worker / Resend / Apps Script)
  emailWebhookUrl: "",
  socials: {
    facebook: "https://www.facebook.com/share/g/19rJHgy5uH/?mibextid=wwXIfr",
    instagram: "https://www.instagram.com/vsslabel?cnvx=MTluNnYwb3JwcGRtaA==",
    tiktok: "https://vt.tiktok.com/ZSt8HNoga/?page=TikTokShop",
    shopee: "https://vn.shp.ee/1f84fxpa"
  }
};
