export const SITE_DOMAIN = "https://floragate.web.id";
export const WHATSAPP_NUMBER = "628158842097"; // Nomor WhatsApp untuk wa.me, diawali kode negara tanpa + atau 0
export const WHATSAPP_LABEL = "08158842097"; // Tampilan nomor WhatsApp di website
export const INSTAGRAM_USERNAME = "floragate.florist"; // Username instagram tanpa @
export const INSTAGRAM_URL = `https://instagram.com/${INSTAGRAM_USERNAME}`;
export const INSTAGRAM_HANDLE = `@${INSTAGRAM_USERNAME}`;

export const BUSINESS_LEGALITY = {
  tradeName: "Floragate",
  ownerName: "Muhammad Ghozy Argana",
  nib: "0212260157666",
  scale: "Usaha Mikro",
  kbli: "47761",
  businessField: "Perdagangan Eceran Bunga Potong/Florist",
  riskLevel: "Rendah",
  status: "Terbit",
  issuedDate: "2 Desember 2026",
  serviceArea: "Malang dan sekitarnya (Kota Malang, Kabupaten Malang, dan Kota Batu)",
} as const;

export const TRANSACTION_DOCUMENTS = [
  {
    name: "Invoice",
    description:
      "Dokumen tagihan pembayaran yang diterbitkan Floragate setelah detail pesanan dikonfirmasi. Tersedia dalam bentuk soft file (dikirim melalui email/WhatsApp) maupun cetak fisik.",
  },
  {
    name: "Kuitansi",
    description:
      "Bukti penerimaan pembayaran yang diterbitkan setelah pembayaran diterima dan diverifikasi. Tersedia dalam bentuk soft file (dikirim melalui email/WhatsApp) maupun cetak fisik.",
  },
] as const;

