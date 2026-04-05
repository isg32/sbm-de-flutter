import jsPDF from "jspdf";
import { format } from "date-fns";
import QRCode from "qrcode";

export interface ReceiptData {
  paymentReference: string;
  paidAt: string;
  amount: number;
  description: string;
  billingMonth: string;
  residentName?: string;
  flatLabel?: string;
}

export async function generateReceiptPDF(data: ReceiptData) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();

  // ── Generate QR code as data URL
  const qrDataUrl = await QRCode.toDataURL(
    `REF:${data.paymentReference}|AMT:${data.amount}|DATE:${data.paidAt || new Date().toISOString()}`,
    { width: 100, margin: 1, color: { dark: "#1e40af", light: "#ffffff" } }
  );

  // ── Background header block
  doc.setFillColor(30, 64, 175);
  doc.rect(0, 0, W, 120, "F");

  // Decorative accent stripe
  doc.setFillColor(59, 130, 246);
  doc.rect(0, 120, W, 4, "F");

  // Society logo placeholder (circle with initials)
  doc.setFillColor(255, 255, 255);
  doc.circle(65, 55, 22, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(30, 64, 175);
  doc.text("SBM", 65, 60, { align: "center" });

  // Society name
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.text("SBM-PHI SOCIETY", 100, 48);

  // Subtitle
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(180, 200, 255);
  doc.text("Official Payment Receipt", 100, 65);

  // Receipt number top-right
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(`Ref: ${data.paymentReference}`, W - 40, 42, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(180, 200, 255);
  doc.text(
    data.paidAt ? format(new Date(data.paidAt), "dd MMM yyyy, hh:mm a") : format(new Date(), "dd MMM yyyy, hh:mm a"),
    W - 40,
    58,
    { align: "right" }
  );

  // ── PAID stamp
  doc.setDrawColor(5, 150, 105);
  doc.setLineWidth(2.5);
  doc.roundedRect(W - 145, 74, 105, 30, 5, 5, "S");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(5, 150, 105);
  doc.text("✓  PAID", W - 92, 94, { align: "center" });

  // ── Section: Amount box
  doc.setFillColor(240, 245, 255);
  doc.roundedRect(40, 144, W - 80, 80, 8, 8, "F");
  doc.setDrawColor(30, 64, 175);
  doc.setLineWidth(0.5);
  doc.roundedRect(40, 144, W - 80, 80, 8, 8, "S");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(100, 116, 139);
  doc.text("Amount Paid", W / 2, 172, { align: "center" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(32);
  doc.setTextColor(30, 64, 175);
  doc.text(`₹ ${Number(data.amount).toLocaleString("en-IN")}`, W / 2, 208, { align: "center" });

  // ── Divider
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(1);
  doc.line(40, 240, W - 40, 240);

  // ── Details table
  const rows: [string, string][] = [
    ["Description", data.description || "Maintenance Bill"],
    ["Billing Month", data.billingMonth],
    ["Payment Reference", data.paymentReference],
    ["Payment Date", data.paidAt ? format(new Date(data.paidAt), "dd MMMM yyyy, hh:mm a") : "—"],
    ["Payment Method", "Online Gateway"],
    ["Status", "Completed"],
  ];

  if (data.residentName) rows.splice(1, 0, ["Resident Name", data.residentName]);
  if (data.flatLabel) rows.splice(2, 0, ["Flat / Unit", data.flatLabel]);

  let y = 262;
  rows.forEach(([label, value], i) => {
    if (i % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(40, y - 14, W - 80, 28, "F");
    }
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(label, 55, y + 4);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text(value, W - 55, y + 4, { align: "right" });
    y += 30;
  });

  // ── QR Code section
  y += 20;
  doc.setDrawColor(226, 232, 240);
  doc.line(40, y, W - 40, y);
  y += 20;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(30, 64, 175);
  doc.text("Scan to verify payment", 55, y + 8);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text("This QR code contains payment reference data", 55, y + 22);

  // Add QR code image
  doc.addImage(qrDataUrl, "PNG", W - 155, y - 10, 100, 100);

  // ── Tear-off stub line
  const tearY = H - 130;
  doc.setDrawColor(200, 200, 200);
  doc.setLineDashPattern([4, 3], 0);
  doc.setLineWidth(0.8);
  doc.line(20, tearY, W - 20, tearY);
  doc.setLineDashPattern([], 0);

  // Scissors icon text
  doc.setFontSize(10);
  doc.setTextColor(180, 180, 180);
  doc.text("✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -", 30, tearY - 4);

  // ── Tear-off stub content
  const stubY = tearY + 20;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(40, stubY, W - 80, 85, 6, 6, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(30, 64, 175);
  doc.text("PAYMENT STUB — SBM-PHI SOCIETY", 55, stubY + 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  const stubLines = [
    `Ref: ${data.paymentReference}     |     Amount: ₹${Number(data.amount).toLocaleString("en-IN")}     |     Month: ${data.billingMonth}`,
    `Date: ${data.paidAt ? format(new Date(data.paidAt), "dd MMM yyyy") : "—"}     |     Status: PAID     |     Method: Online Gateway`,
  ];
  if (data.residentName) stubLines.push(`Resident: ${data.residentName}${data.flatLabel ? `     |     Flat: ${data.flatLabel}` : ""}`);
  stubLines.forEach((line, i) => {
    doc.text(line, 55, stubY + 34 + i * 14);
  });

  // ── Footer (above tear-off)
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    "This is a system-generated receipt and does not require a signature.",
    W / 2,
    tearY - 24,
    { align: "center" }
  );
  doc.text("SBM-Phi Society Management System  ·  2025", W / 2, tearY - 12, { align: "center" });

  // ── Save
  const filename = `Receipt_${data.paymentReference}_${data.billingMonth.replace(/\s/g, "_")}.pdf`;
  doc.save(filename);
}
