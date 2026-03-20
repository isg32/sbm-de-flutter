import jsPDF from "jspdf";
import { format } from "date-fns";

export interface ReceiptData {
  paymentReference: string;
  paidAt: string;
  amount: number;
  description: string;
  billingMonth: string;
  residentName?: string;
  flatLabel?: string;
}

export function generateReceiptPDF(data: ReceiptData) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();

  // ── Background header block
  doc.setFillColor(30, 64, 175); // primary navy blue
  doc.rect(0, 0, W, 110, "F");

  // Society name
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text("SBM-PHI SOCIETY", 40, 45);

  // Subtitle
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(180, 200, 255);
  doc.text("Official Payment Receipt", 40, 65);

  // Receipt number top-right
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(`Ref: ${data.paymentReference}`, W - 40, 45, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(180, 200, 255);
  doc.text(
    data.paidAt ? format(new Date(data.paidAt), "dd MMM yyyy, hh:mm a") : format(new Date(), "dd MMM yyyy, hh:mm a"),
    W - 40,
    62,
    { align: "right" }
  );

  // ── PAID stamp
  doc.setDrawColor(5, 150, 105);
  doc.setLineWidth(2);
  doc.roundedRect(W - 140, 72, 100, 28, 4, 4, "S");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(5, 150, 105);
  doc.text("✓  PAID", W - 90, 91, { align: "center" });

  // ── Section: Amount box
  doc.setFillColor(240, 245, 255);
  doc.roundedRect(40, 130, W - 80, 70, 6, 6, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(100, 116, 139);
  doc.text("Amount Paid", W / 2, 158, { align: "center" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(30);
  doc.setTextColor(30, 64, 175);
  doc.text(`₹ ${Number(data.amount).toLocaleString("en-IN")}`, W / 2, 190, { align: "center" });

  // ── Divider
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(1);
  doc.line(40, 218, W - 40, 218);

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

  let y = 240;
  rows.forEach(([label, value], i) => {
    if (i % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(40, y - 12, W - 80, 24, "F");
    }
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(label, 55, y + 4);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text(value, W - 55, y + 4, { align: "right" });
    y += 28;
  });

  // ── Footer
  doc.setDrawColor(226, 232, 240);
  doc.line(40, y + 16, W - 40, y + 16);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text(
    "This is a system-generated receipt and does not require a signature.",
    W / 2,
    y + 34,
    { align: "center" }
  );
  doc.text("SBM-Phi Society Management System  ·  2025", W / 2, y + 48, { align: "center" });

  // ── Save
  const filename = `Receipt_${data.paymentReference}_${data.billingMonth.replace(/\s/g, "_")}.pdf`;
  doc.save(filename);
}
