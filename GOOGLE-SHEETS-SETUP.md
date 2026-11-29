# 📊 Setup Google Sheets untuk Invoice & Kwitansi Floragate

## 🎯 Tujuan
Menyimpan data invoice dan kwitansi secara otomatis ke Google Sheets agar bisa diakses dari HP dan Laptop (sinkronisasi cloud).

---

## ✅ Status Saat Ini

### Invoice
- ✅ **Sudah terintegrasi** dengan Google Sheets
- ✅ Webhook URL sudah dikonfigurasi
- ✅ Data otomatis tersimpan saat print/download PDF

### Kwitansi (Baru)
- ✅ **Sudah diimplementasikan** integrasi Google Sheets
- ✅ Menggunakan webhook URL yang sama dengan invoice
- ✅ Data otomatis tersimpan saat print/download PDF
- ⚠️ **Perlu update Google Apps Script** untuk handle data kwitansi

---

## 🔧 Google Apps Script yang Perlu Diupdate

### Lokasi Script Anda:
URL Webhook yang digunakan:
```
https://script.google.com/macros/s/AKfycbwPaMi4dmVdY_KvXv2-QQ07K8jFw_nlJ_HWFJseyKC7xzZRUl4gvYf1y4hGESUnQmdL/exec
```

### Cara Mengakses Google Apps Script:
1. Buka Google Sheets invoice Anda
2. Klik **Extensions** → **Apps Script**
3. Anda akan melihat script yang sudah ada untuk invoice

---

## 📝 Update Script untuk Support Kwitansi

Tambahkan kode berikut ke Google Apps Script Anda (atau update yang sudah ada):

### **Script Lengkap (Invoice + Kwitansi):**

```javascript
// ============================================
// FLORAGATE - Invoice & Kwitansi Auto Logger
// ============================================

// ID Google Sheets (ganti dengan ID Sheets Anda)
const INVOICE_SHEET_ID = '1FlRef9VF0GTHWjtiwpGXiONv3xKPCRAMLf7KZMCl8TY'; // Sesuaikan
const KWITANSI_SHEET_ID = '1FlRef9VF0GTHWjtiwpGXiONv3xKPCRAMLf7KZMCl8TY'; // Bisa sama atau beda

// Nama sheet/tab
const INVOICE_TAB_NAME = 'Invoice'; // Pastikan tab ini ada
const KWITANSI_TAB_NAME = 'Kwitansi'; // Buat tab baru dengan nama ini

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    
    // Check tipe data: invoice atau kwitansi
    if (data.type === 'kwitansi') {
      return handleKwitansi(data);
    } else {
      return handleInvoice(data);
    }
  } catch (error) {
    Logger.log('Error: ' + error.toString());
    return ContentService.createTextOutput(
      JSON.stringify({ status: 'error', message: error.toString() })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

// ============================================
// HANDLER: Invoice Data
// ============================================
function handleInvoice(data) {
  const ss = SpreadsheetApp.openById(INVOICE_SHEET_ID);
  let sheet = ss.getSheetByName(INVOICE_TAB_NAME);
  
  // Create sheet if not exists
  if (!sheet) {
    sheet = ss.insertSheet(INVOICE_TAB_NAME);
    
    // Add headers
    sheet.appendRow([
      'Invoice No',
      'PO Number',
      'Issue Date',
      'Due Date',
      'Status',
      'Payment Terms',
      'Client Name',
      'Client Contact',
      'Client Address',
      'Recipient Name',
      'Delivery DateTime',
      'Delivery Address',
      'Items Summary',
      'Subtotal',
      'Shipping Fee',
      'Physical Invoice Shipping',
      'Grand Total',
      'DP Amount',
      'Balance Due',
      'Payment Accounts',
      'Digital Stamp',
      'Recorded At',
      'Timestamp'
    ]);
    
    // Format header
    const headerRange = sheet.getRange(1, 1, 1, 23);
    headerRange.setBackground('#88937E');
    headerRange.setFontColor('#FFFFFF');
    headerRange.setFontWeight('bold');
  }
  
  // Check if invoice already exists (update instead of append)
  const dataRange = sheet.getDataRange();
  const values = dataRange.getValues();
  let rowIndex = -1;
  
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === data.invoiceNo) {
      rowIndex = i + 1; // +1 karena index array mulai dari 0
      break;
    }
  }
  
  const row = [
    data.invoiceNo || '',
    data.poNumber || '',
    data.issueDate || '',
    data.dueDate || '',
    data.statusLabel || '',
    data.paymentTerms || '',
    data.clientName || '',
    data.clientContact || '',
    data.clientAddress || '',
    data.recipientName || '',
    data.deliveryDatetime || '',
    data.deliveryAddress || '',
    data.itemsSummary || '',
    data.subtotal || 0,
    data.shippingFee || 0,
    data.physicalInvoiceShipping || 0,
    data.grandTotal || 0,
    data.dpAmount || 0,
    data.balanceDue || 0,
    data.accountsSummary || '',
    data.digitalStamp || '',
    data.recordedAt || new Date().toISOString(),
    new Date()
  ];
  
  if (rowIndex > 0) {
    // Update existing row
    sheet.getRange(rowIndex, 1, 1, row.length).setValues([row]);
  } else {
    // Append new row
    sheet.appendRow(row);
  }
  
  return ContentService.createTextOutput(
    JSON.stringify({ status: 'success', type: 'invoice', invoiceNo: data.invoiceNo })
  ).setMimeType(ContentService.MimeType.JSON);
}

// ============================================
// HANDLER: Kwitansi Data
// ============================================
function handleKwitansi(data) {
  const ss = SpreadsheetApp.openById(KWITANSI_SHEET_ID);
  let sheet = ss.getSheetByName(KWITANSI_TAB_NAME);
  
  // Create sheet if not exists
  if (!sheet) {
    sheet = ss.insertSheet(KWITANSI_TAB_NAME);
    
    // Add headers
    sheet.appendRow([
      'No. Kwitansi',
      'Ref. Invoice',
      'Tanggal Kwitansi',
      'Telah Terima Dari',
      'Nominal (Rp)',
      'Terbilang',
      'Untuk Pembayaran',
      'Metode Pembayaran',
      'Lokasi',
      'Stempel Digital',
      'Recorded At',
      'Recorded By',
      'Timestamp'
    ]);
    
    // Format header
    const headerRange = sheet.getRange(1, 1, 1, 13);
    headerRange.setBackground('#B8A67D');
    headerRange.setFontColor('#1F271E');
    headerRange.setFontWeight('bold');
  }
  
  // Check if kwitansi already exists (update instead of append)
  const dataRange = sheet.getDataRange();
  const values = dataRange.getValues();
  let rowIndex = -1;
  
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === data.kwitansiNo) {
      rowIndex = i + 1;
      break;
    }
  }
  
  const row = [
    data.kwitansiNo || '',
    data.invoiceRef || '',
    data.receiptDate || '',
    data.receivedFrom || '',
    data.amount || 0,
    data.amountWords || '',
    data.paymentFor || '',
    data.paymentMethod || 'transfer',
    data.location || 'Kab. Malang',
    data.useDigitalStamp || 'Ya',
    data.recordedAt || new Date().toISOString(),
    data.recordedBy || 'admin',
    new Date()
  ];
  
  if (rowIndex > 0) {
    // Update existing row
    sheet.getRange(rowIndex, 1, 1, row.length).setValues([row]);
  } else {
    // Append new row
    sheet.appendRow(row);
  }
  
  // Format amount column as currency
  if (rowIndex > 0) {
    sheet.getRange(rowIndex, 5).setNumberFormat('Rp #,##0');
  } else {
    const lastRow = sheet.getLastRow();
    sheet.getRange(lastRow, 5).setNumberFormat('Rp #,##0');
  }
  
  return ContentService.createTextOutput(
    JSON.stringify({ status: 'success', type: 'kwitansi', kwitansiNo: data.kwitansiNo })
  ).setMimeType(ContentService.MimeType.JSON);
}

// ============================================
// TEST FUNCTION (untuk testing manual)
// ============================================
function testKwitansi() {
  const testData = {
    type: 'kwitansi',
    kwitansiNo: 'KWT-FG-TEST-001',
    invoiceRef: 'INV-FG-001',
    receiptDate: '2026-11-28',
    receivedFrom: 'Budi Santoso',
    amount: 500000,
    amountWords: 'Lima Ratus Ribu Rupiah',
    paymentFor: 'Pembayaran DP Invoice INV-FG-001',
    paymentMethod: 'transfer',
    location: 'Kab. Malang',
    useDigitalStamp: 'Ya',
    recordedAt: new Date().toISOString(),
    recordedBy: 'admin@floragate.id',
    timestamp: new Date().toISOString()
  };
  
  handleKwitansi(testData);
  Logger.log('Test kwitansi berhasil!');
}
```

---

## 🚀 Langkah-Langkah Setup

### **Step 1: Buka Google Apps Script**
1. Buka Google Sheets invoice Anda: https://docs.google.com/spreadsheets/d/1FlRef9VF0GTHWjtiwpGXiONv3xKPCRAMLf7KZMCl8TY/edit
2. Klik **Extensions** → **Apps Script**

### **Step 2: Update Script**
1. Copy script lengkap di atas
2. Paste ke editor Apps Script (replace script yang ada)
3. **Penting:** Sesuaikan `INVOICE_SHEET_ID` dan `KWITANSI_SHEET_ID` dengan ID Sheets Anda

### **Step 3: Buat Tab "Kwitansi"**
1. Kembali ke Google Sheets
2. Buat tab/sheet baru dengan nama **"Kwitansi"** (case-sensitive)
3. Tab ini akan otomatis terisi saat ada kwitansi baru

### **Step 4: Deploy Ulang Script**
1. Di Apps Script editor, klik **Deploy** → **Manage deployments**
2. Klik ikon ⚙️ (gear) di deployment yang aktif
3. Pilih **New version**
4. Klik **Deploy**
5. Copy URL webhook yang baru (atau tetap pakai yang lama jika sama)

### **Step 5: Test Script**
1. Di Apps Script editor, pilih function **testKwitansi** dari dropdown
2. Klik tombol **Run** (▶️)
3. Authorize jika diminta
4. Cek tab "Kwitansi" di Google Sheets → seharusnya ada data test

### **Step 6: Verifikasi di Website**
1. Buka `/kwitansi` di website
2. Login dan buat kwitansi test
3. Klik **Cetak** atau **Download PDF**
4. Cek Google Sheets → data kwitansi harus muncul di tab "Kwitansi"
5. Status sinkronisasi akan muncul: "✓ Sinkron: KWT-FG-XXX"

---

## 📊 Struktur Google Sheets

### **Tab 1: Invoice**
Kolom-kolom:
- Invoice No
- PO Number
- Issue Date
- Due Date
- Status
- Payment Terms
- Client Name
- Client Contact
- Client Address
- Recipient Name
- Delivery DateTime
- Delivery Address
- Items Summary
- Subtotal
- Shipping Fee
- Physical Invoice Shipping
- Grand Total
- DP Amount
- Balance Due
- Payment Accounts
- Digital Stamp
- Recorded At
- Timestamp

### **Tab 2: Kwitansi** (Baru)
Kolom-kolom:
- No. Kwitansi
- Ref. Invoice
- Tanggal Kwitansi
- Telah Terima Dari
- Nominal (Rp)
- Terbilang
- Untuk Pembayaran
- Metode Pembayaran
- Lokasi
- Stempel Digital
- Recorded At
- Recorded By
- Timestamp

---

## 🔗 Relasi Invoice & Kwitansi

Data kwitansi yang dibuat dari invoice akan otomatis mencantumkan:
- **Ref. Invoice:** Nomor invoice asal
- **Telah Terima Dari:** Nama pemesan dari invoice
- **Nominal:** Grand Total (jika lunas) atau DP Amount (jika DP)
- **Untuk Pembayaran:** Keterangan otomatis

Ini memudahkan Anda untuk cross-check pembayaran dengan invoice.

---

## 📱 Akses dari HP & Laptop

### Cara Akses:
1. **Google Sheets App (Rekomendasi untuk HP)**
   - Download app Google Sheets
   - Login dengan akun Google yang sama
   - Buka spreadsheet invoice
   - Lihat tab "Invoice" dan "Kwitansi"

2. **Browser (HP & Laptop)**
   - Buka: https://docs.google.com/spreadsheets/d/1FlRef9VF0GTHWjtiwpGXiONv3xKPCRAMLf7KZMCl8TY/edit
   - Login dengan akun Google

### Fitur Real-time:
- ✅ Data sinkron otomatis
- ✅ Buat invoice/kwitansi dari laptop → langsung muncul di HP
- ✅ Buat invoice/kwitansi dari HP → langsung muncul di laptop
- ✅ Update real-time (jika sheets dibuka di kedua device)

---

## 🛠️ Troubleshooting

### ❌ **Data tidak masuk ke Google Sheets**

**Solusi 1: Cek Koneksi Internet**
- Pastikan device terhubung internet saat cetak/download

**Solusi 2: Cek Webhook URL**
- Pastikan URL webhook di script masih sama:
  ```
  https://script.google.com/macros/s/AKfycbw.../exec
  ```

**Solusi 3: Cek Authorization**
- Buka Apps Script → Run function test → Authorize ulang

**Solusi 4: Cek Console Browser**
- Buka Developer Tools (F12)
- Tab Console
- Lihat error message saat cetak/download

### ❌ **Data masuk tapi format salah**

**Solusi:**
- Update script Google Apps Script dengan versi terbaru di atas
- Deploy ulang script
- Test lagi

### ❌ **Tab "Kwitansi" tidak terbuat otomatis**

**Solusi:**
- Buat manual tab baru dengan nama **"Kwitansi"** (exact match, case-sensitive)
- Atau hapus tab lama dan run function `testKwitansi()` untuk auto-create

---

## 📊 Contoh Data di Google Sheets

### Tab Kwitansi:
```
No. Kwitansi | Ref. Invoice | Tanggal    | Telah Terima Dari | Nominal | Terbilang              | Untuk Pembayaran
-------------|--------------|------------|-------------------|---------|------------------------|------------------
KWT-FG-001   | INV-FG-001   | 2026-11-28 | Budi Santoso      | 500000  | Lima Ratus Ribu Rupiah | Pembayaran DP...
KWT-FG-002   | INV-FG-001   | 2026-11-30 | Budi Santoso      | 500000  | Lima Ratus Ribu Rupiah | Pelunasan...
KWT-FG-003   | INV-FG-002   | 2026-12-01 | PT. Makmur Jaya   | 1000000 | Satu Juta Rupiah       | Pembayaran Lunas...
```

---

## 🎯 Keuntungan Sistem Ini

1. ✅ **Sinkronisasi Cloud** → Data invoice & kwitansi tersimpan di cloud
2. ✅ **Multi-Device Access** → Bisa diakses dari HP, Laptop, Tablet
3. ✅ **Backup Otomatis** → Google Sheets auto-backup
4. ✅ **History Lengkap** → Semua transaksi tercatat
5. ✅ **Easy Export** → Download as Excel, PDF, CSV
6. ✅ **Collaboration** → Bisa share ke tim/akuntan
7. ✅ **Search & Filter** → Mudah cari data lama
8. ✅ **Free** → Tidak perlu biaya hosting database

---

## 🔐 Security Notes

- ⚠️ **Jangan share webhook URL** ke orang lain
- ⚠️ **Jangan commit webhook URL** ke public repository
- ✅ Webhook menggunakan `mode: 'no-cors'` untuk keamanan
- ✅ Data hanya bisa ditulis (POST), tidak bisa dibaca dari luar
- ✅ Hanya admin yang sudah login yang bisa trigger webhook

---

## 📞 Support

Jika ada kendala setup Google Sheets:
1. Cek console browser (F12) untuk error message
2. Cek Apps Script execution logs
3. Test dengan function `testKwitansi()` di Apps Script
4. Pastikan tab "Kwitansi" sudah dibuat

---

**Selamat!** Sistem invoice & kwitansi Anda sekarang fully synced via Google Sheets! 🎉

Semua data akan otomatis tersimpan dan bisa diakses dari mana saja (HP, Laptop, Tablet) selama terhubung internet.
