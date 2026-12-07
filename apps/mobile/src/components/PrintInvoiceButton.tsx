import React, { useState } from "react";
import {
  View,
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { Receipt } from "lucide-react-native";
import * as Print from "expo-print";

import type { Sale } from "../types/sale";

type Props = {
  sale: Sale;
};

function escapeHtml(value: string) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatPrice(amount: number) {
  return `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleTimeString("en-PK", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Receipt palette
const INDIGO = "#5546B8";
const INDIGO_DARK = "#3F348F";
const LILAC = "#D8CFF5";
const LILAC_SOFT = "#F5F2FC";
const MAGENTA = "#A94B91";
const INK = "#28243A";
const MUTED = "#777287";
const PAPER = "#FFFFFF";

const SWATCHES: Record<string, string> = {
  white: "#FFFFFF",
  black: "#1F1F24",
  blue: "#3B73D9",
  navy: "#1F2F66",
  pink: "#F28DB2",
  red: "#D83A4E",
  purple: "#8B5CC8",
  grey: "#9A9AA5",
  gray: "#9A9AA5",
  yellow: "#F2D24B",
  cream: "#F5EBD8",
  beige: "#E5D3B3",
  green: "#4F9B72",
  brown: "#936B4B",
  orange: "#E58B3D",
};

function swatchFor(color: string) {
  return SWATCHES[color.trim().toLowerCase()] ?? LILAC;
}

// Four-hole button mark
const BUTTON_MARK = `
  <svg xmlns="http://www.w3.org/2000/svg"
       width="58" height="58" viewBox="0 0 58 58">
    <defs>
      <linearGradient id="buttonFace" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="100%" stop-color="#E9E3FA"/>
      </linearGradient>
      <filter id="shadow" x="-30%" y="-30%" width="160%" height="170%">
        <feGaussianBlur stdDeviation="2"/>
      </filter>
    </defs>

    <ellipse cx="29" cy="33" rx="19" ry="17"
      fill="#5546B8" opacity=".18" filter="url(#shadow)"/>

    <circle cx="29" cy="27" r="23"
      fill="#5546B8" opacity=".12"/>

    <circle cx="29" cy="26" r="20"
      fill="url(#buttonFace)"
      stroke="#5546B8"
      stroke-width="2.2"/>

    <circle cx="29" cy="26" r="16"
      fill="none"
      stroke="#8C7BD0"
      stroke-width="1.2"/>

    <circle cx="29" cy="26" r="12.5"
      fill="#5546B8" opacity=".08"/>

    <g fill="#5546B8">
      <circle cx="24" cy="21" r="2.7"/>
      <circle cx="34" cy="21" r="2.7"/>
      <circle cx="24" cy="31" r="2.7"/>
      <circle cx="34" cy="31" r="2.7"/>
    </g>

    <g stroke="#FFFFFF" stroke-width="1.1"
       stroke-linecap="round" opacity=".85">
      <path d="M22.5 22.5 L25.5 19.5"/>
      <path d="M32.5 19.5 L35.5 22.5"/>
      <path d="M22.5 29.5 L25.5 32.5"/>
      <path d="M32.5 32.5 L35.5 29.5"/>
    </g>

    <path d="M16 18 C20 9 33 7 41 15"
      fill="none"
      stroke="#FFFFFF"
      stroke-width="2"
      stroke-linecap="round"
      opacity=".9"/>
  </svg>
`;

function barcodeSvg(value: string) {
  const bars: { x: number; w: number }[] = [];
  let x = 0;

  const push = (width: number, dark: boolean) => {
    if (dark) bars.push({ x, w: width });
    x += width;
  };

  push(2, true);
  push(1, false);
  push(2, true);
  push(2, false);

  for (const char of value) {
    const code = char.charCodeAt(0);

    for (let bit = 0; bit < 6; bit++) {
      const wide = (code >> bit) & 1;
      push(wide ? 3 : 1, bit % 2 === 0);
    }

    push(2, false);
  }

  push(2, true);
  push(1, false);
  push(2, true);

  const rectangles = bars
    .map(
      (bar) =>
        `<rect x="${bar.x}" y="0" width="${bar.w}" height="40" fill="${INDIGO_DARK}"/>`,
    )
    .join("");

  return `
    <svg xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 ${x} 40"
      width="100%"
      height="42"
      preserveAspectRatio="none">
      ${rectangles}
    </svg>
  `;
}

function buildReceiptHtml(sale: Sale) {
  const itemCount = sale.items.reduce((sum, item) => sum + item.quantity, 0);

  const awning = Array.from({ length: 20 })
    .map(
      (_, index) => `
        <span style="
          background:${index % 2 === 0 ? INDIGO : "#D8CFF5"};
        "></span>
      `,
    )
    .join("");

  const rows = sale.items
    .map((item, index) => {
      const unitPrice =
        item.quantity > 0 ? item.subtotal / item.quantity : item.subtotal;

      const color = swatchFor(item.color);

      return `
        <div class="item">
          <div class="item-heading">
            <span class="item-number">${index + 1}</span>
            <span class="item-name">
              ${escapeHtml(item.productName)}
            </span>
          </div>

          <div class="variant">
            <span
              class="swatch"
              style="background:${color};"
            ></span>
            <span>${escapeHtml(item.size)}</span>
            <span class="variant-separator">/</span>
            <span>${escapeHtml(item.color)}</span>
          </div>

          <div class="item-pricing">
            <span class="quantity">
              ${item.quantity} × ${formatPrice(unitPrice)}
            </span>
            <strong>${formatPrice(item.subtotal)}</strong>
          </div>
        </div>
      `;
    })
    .join("");

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8"/>
      <meta name="viewport" content="width=device-width, initial-scale=1"/>
      <title>Receipt ${escapeHtml(sale.invoiceNumber)}</title>

      <style>
        * {
          box-sizing: border-box;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }

        @page {
          margin: 0;
        }

        html,
        body {
          margin: 0;
          padding: 0;
          background: #ffffff;
        }

        body {
          font-family: Arial, Helvetica, sans-serif;
          color: ${INK};
          font-size: 12px;
          line-height: 1.45;
          padding: 16px 0;
        }

        .paper {
          width: 100%;
          max-width: 340px;
          margin: 0 auto;
          background: ${PAPER};
        }

        .awning {
          display: flex;
          height: 9px;
          overflow: hidden;
        }

        .awning span {
          flex: 1;
        }

        .receipt {
          padding: 22px 22px 20px;
          border-left: 1px solid ${LILAC};
          border-right: 1px solid ${LILAC};
        }

        .brand {
          text-align: center;
          padding-bottom: 17px;
        }

        .brand svg {
          display: block;
          margin: 0 auto 7px;
        }

        .brand-name {
          color: ${INDIGO_DARK};
          font-size: 21px;
          font-weight: 800;
          letter-spacing: 2.8px;
          text-transform: uppercase;
        }

        .brand-caption {
          color: ${MUTED};
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 2.5px;
          margin-top: 4px;
        }

        .brand-line {
          width: 34px;
          height: 3px;
          border-radius: 4px;
          background: ${MAGENTA};
          margin: 12px auto 0;
        }

        .receipt-heading {
          text-align: center;
          margin: 2px 0 17px;
        }

        .receipt-heading span {
          display: inline-block;
          padding: 7px 17px;
          color: ${INDIGO_DARK};
          background: ${LILAC_SOFT};
          border: 1px solid ${LILAC};
          border-radius: 5px;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2.5px;
        }

        .meta {
          padding: 12px 13px;
          background: #F8F7FC;
          border: 1px solid #EBE7F6;
          border-radius: 8px;
        }

        .meta-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin: 4px 0;
        }

        .meta-label {
          color: ${MUTED};
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: .8px;
        }

        .meta-value {
          color: ${INK};
          font-size: 11px;
          font-weight: 700;
          text-align: right;
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 21px;
          padding-bottom: 8px;
          border-bottom: 2px solid ${INDIGO};
          color: ${INDIGO_DARK};
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .item {
          padding: 12px 0 11px;
          border-bottom: 1px dashed ${LILAC};
        }

        .item:last-child {
          border-bottom: none;
        }

        .item-heading {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .item-number {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          width: 19px;
          height: 19px;
          border-radius: 5px;
          color: #ffffff;
          background: ${INDIGO};
          font-size: 10px;
          font-weight: 800;
        }

        .item-name {
          color: ${INK};
          font-size: 12px;
          font-weight: 800;
          text-transform: uppercase;
          overflow-wrap: anywhere;
        }

        .variant {
          display: flex;
          align-items: center;
          gap: 6px;
          margin: 5px 0 7px 27px;
          color: ${MUTED};
          font-size: 10px;
        }

        .swatch {
          display: inline-block;
          width: 10px;
          height: 10px;
          border: 1px solid #CFC9DE;
          border-radius: 50%;
        }

        .variant-separator {
          color: #B2A9C9;
        }

        .item-pricing {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 8px;
          margin-left: 27px;
        }

        .quantity {
          color: ${MUTED};
          font-size: 10px;
        }

        .item-pricing strong {
          color: ${INK};
          font-size: 11px;
          white-space: nowrap;
        }

        .summary {
          margin-top: 7px;
          padding: 12px 0;
          border-top: 1px solid ${LILAC};
          border-bottom: 1px solid ${LILAC};
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .summary-label {
          color: ${MUTED};
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .summary-value {
          color: ${INK};
          font-size: 12px;
          font-weight: 800;
        }

        .total {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-top: 13px;
          padding: 15px 14px;
          border-radius: 8px;
          color: #ffffff;
          background: ${INDIGO_DARK};
        }

        .total-label {
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .total-amount {
          font-size: 17px;
          font-weight: 800;
          white-space: nowrap;
        }

        .thanks {
          text-align: center;
          padding-top: 22px;
        }

        .thanks-decoration {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin-bottom: 10px;
        }

        .thanks-decoration span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: ${LILAC};
        }

        .thanks-decoration span:nth-child(2),
        .thanks-decoration span:nth-child(4) {
          background: ${MAGENTA};
        }

        .thanks-title {
          color: ${MAGENTA};
          font-size: 15px;
          font-weight: 800;
          letter-spacing: 3px;
        }

        .thanks-copy {
          margin-top: 6px;
          color: ${MUTED};
          font-size: 10px;
          line-height: 1.7;
        }

        .barcode {
          margin-top: 20px;
          padding: 11px 13px 9px;
          border: 1px solid #EBE7F6;
          border-radius: 7px;
          background: #FAF9FD;
        }

        .barcode-number {
          margin-top: 5px;
          color: ${INDIGO_DARK};
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 3px;
          text-align: center;
        }

        .powered {
          margin-top: 17px;
          color: #A09AAF;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: 2px;
          text-align: center;
          text-transform: uppercase;
        }

        .bottom-edge {
          height: 7px;
          background:
            linear-gradient(135deg, transparent 50%, ${LILAC} 50%) 0 0 / 12px 12px,
            linear-gradient(225deg, transparent 50%, ${LILAC} 50%) 0 0 / 12px 12px;
        }

        @media print {
          body {
            padding: 0;
          }

          .paper {
            max-width: 340px;
          }
        }
      </style>
    </head>

    <body>
      <div class="paper">
        <div class="awning">${awning}</div>

        <div class="receipt">
          <div class="brand">
            ${BUTTON_MARK}
            <div class="brand-name">InventoryPro</div>
            <div class="brand-caption">GARMENT MANAGEMENT</div>
            <div class="brand-line"></div>
          </div>

          <div class="receipt-heading">
            <span>SALES RECEIPT</span>
          </div>

          <div class="meta">
            <div class="meta-row">
              <span class="meta-label">Invoice</span>
              <span class="meta-value">
                ${escapeHtml(sale.invoiceNumber)}
              </span>
            </div>

            <div class="meta-row">
              <span class="meta-label">Date</span>
              <span class="meta-value">
                ${formatDate(sale.createdAt)}
              </span>
            </div>

            <div class="meta-row">
              <span class="meta-label">Time</span>
              <span class="meta-value">
                ${formatTime(sale.createdAt)}
              </span>
            </div>
          </div>

          <div class="section-heading">
            <span>ITEM DETAILS</span>
            <span>AMOUNT</span>
          </div>

          ${rows}

          <div class="summary">
            <div class="summary-row">
              <span class="summary-label">Total pieces</span>
              <span class="summary-value">${itemCount}</span>
            </div>
          </div>

          <div class="total">
            <span class="total-label">TOTAL</span>
            <span class="total-amount">
              ${formatPrice(sale.total)}
            </span>
          </div>

          <div class="thanks">
            <div class="thanks-decoration">
              <span></span><span></span><span></span><span></span><span></span>
            </div>

            <div class="thanks-title">THANK YOU</div>

            <div class="thanks-copy">
              Thank you for shopping with us.<br/>
              We hope to see you again!
            </div>
          </div>

          <div class="barcode">
            ${barcodeSvg(sale.invoiceNumber)}
            <div class="barcode-number">
              ${escapeHtml(sale.invoiceNumber)}
            </div>
          </div>

          <div class="powered">Powered by InventoryPro</div>
        </div>

        <div class="bottom-edge"></div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Print only the receipt on web, without printing the app layout.
 */
function printHtmlOnWeb(html: string) {
  return new Promise<void>((resolve, reject) => {
    const doc = (globalThis as any).document;

    if (!doc?.body) {
      reject(new Error("Document is not available"));
      return;
    }

    const iframe = doc.createElement("iframe");

    iframe.style.position = "fixed";
    iframe.style.left = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "1px";
    iframe.style.height = "1px";
    iframe.style.opacity = "0";
    iframe.style.pointerEvents = "none";
    iframe.style.border = "0";

    doc.body.appendChild(iframe);

    const frameWindow = iframe.contentWindow;
    const frameDoc = iframe.contentDocument || frameWindow?.document;

    if (!frameWindow || !frameDoc) {
      iframe.remove();
      reject(new Error("Unable to create the print frame"));
      return;
    }

    let finished = false;
    let fallbackTimer: ReturnType<typeof setTimeout>;

    const finish = () => {
      if (finished) return;

      finished = true;
      clearTimeout(fallbackTimer);
      iframe.remove();
      resolve();
    };

    const fail = (error: unknown) => {
      if (finished) return;

      finished = true;
      clearTimeout(fallbackTimer);
      iframe.remove();
      reject(error);
    };

    frameWindow.addEventListener("afterprint", finish, { once: true });

    try {
      frameDoc.open();
      frameDoc.write(html);
      frameDoc.close();

      const printNow = () => {
        try {
          frameWindow.focus();
          frameWindow.print();

          // Safety cleanup if the browser does not fire afterprint.
          fallbackTimer = setTimeout(finish, 10000);
        } catch (error) {
          fail(error);
        }
      };

      if (frameDoc.readyState === "complete") {
        setTimeout(printNow, 300);
      } else {
        frameWindow.addEventListener(
          "load",
          () => {
            setTimeout(printNow, 300);
          },
          { once: true },
        );
      }
    } catch (error) {
      fail(error);
    }
  });
}

export default function PrintInvoiceButton({ sale }: Props) {
  const [printing, setPrinting] = useState(false);

  async function handlePrint() {
    if (printing) return;

    try {
      setPrinting(true);

      const html = buildReceiptHtml(sale);

      if (Platform.OS === "web") {
        await printHtmlOnWeb(html);
      } else {
        await Print.printAsync({ html });
      }
    } catch (error) {
      console.error("Receipt printing failed:", error);

      Alert.alert(
        "Print Error",
        "Unable to print this receipt. Please try again.",
      );
    } finally {
      setPrinting(false);
    }
  }

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        {
          opacity: printing ? 0.65 : pressed ? 0.8 : 1,
        },
      ]}
      onPress={handlePrint}
      disabled={printing}
      accessibilityRole="button"
      accessibilityLabel="Print receipt"
    >
      {printing ? (
        <ActivityIndicator size="small" color={INDIGO} />
      ) : (
        <Receipt size={17} color={INDIGO} strokeWidth={2} />
      )}

      <Text style={styles.buttonText}>
        {printing ? "Preparing..." : "Print Receipt"}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: LILAC,
    backgroundColor: LILAC_SOFT,
  },
  buttonText: {
    color: INDIGO_DARK,
    fontSize: 12,
    fontWeight: "800",
  },
});
