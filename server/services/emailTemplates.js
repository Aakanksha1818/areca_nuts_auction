import { env } from "../config/env.config.js";

const baseStyles = `
  body { font-family: 'Segoe UI', Arial, sans-serif; background-color: #f4f6f8; margin: 0; padding: 20px; color: #333; }
  .container { max-width: 560px; margin: auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); }
  .header { background: linear-gradient(135deg, #059669, #10b981); padding: 24px 30px; }
  .header h1 { color: #ffffff; margin: 0; font-size: 22px; }
  .body { padding: 30px; }
  .body p { line-height: 1.6; color: #555; margin: 0 0 12px; }
  .highlight { font-size: 28px; font-weight: 700; color: #059669; margin: 16px 0; }
  .btn { display: inline-block; background: #059669; color: #fff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 600; margin: 20px 0; }
  .btn:hover { background: #047857; }
  .footer { padding: 16px 30px; background: #f9fafb; font-size: 12px; color: #999; text-align: center; border-top: 1px solid #eee; }
  .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
  .badge-red { background: #fee2e2; color: #dc2626; }
  .badge-green { background: #d1fae5; color: #059669; }
  .badge-blue { background: #dbeafe; color: #2563eb; }
`;

const wrap = (title, bodyContent) => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>${title}</title><style>${baseStyles}</style></head>
<body>
  <div class="container">
    <div class="header"><h1>ArecaBid</h1></div>
    <div class="body">${bodyContent}</div>
    <div class="footer">&copy; ${new Date().getFullYear()} ArecaBid. All rights reserved.<br>This is an automated email. Please do not reply.</div>
  </div>
</body>
</html>`;

export const outbidEmail = (lotName, newPrice) =>
  wrap("You've Been Outbid!", `
    <p>Someone has placed a higher bid on a lot you're watching.</p>
    <p style="font-weight:600;font-size:16px;color:#333;">${lotName}</p>
    <div class="highlight">Rs ${Number(newPrice).toLocaleString("en-IN")}</div>
    <p>The current highest bid is now <strong>Rs ${Number(newPrice).toLocaleString("en-IN")}</strong>. Place a higher bid to stay in the lead!</p>
    <a href="${env.origin}/auction" class="btn">View Auction</a>
  `);

export const auctionWonEmail = (lotName, winningBid) =>
  wrap("Congratulations - You Won!", `
    <p>You are the highest bidder and have won the auction!</p>
    <p style="font-weight:600;font-size:16px;color:#333;">${lotName}</p>
    <div class="highlight">Rs ${Number(winningBid).toLocaleString("en-IN")}</div>
    <span class="badge badge-green">Winner</span>
    <p>Proceed to payment to complete your purchase.</p>
    <a href="${env.origin}/portfolio" class="btn">Go to Payment</a>
  `);

export const auctionEndedSellerEmail = (lotName, finalPrice, buyerName) =>
  wrap("Your Auction Has Ended", `
    <p>Your auction has ended and a winner has been declared.</p>
    <p style="font-weight:600;font-size:16px;color:#333;">${lotName}</p>
    <div class="highlight">Rs ${Number(finalPrice).toLocaleString("en-IN")}</div>
    <p><strong>Winner:</strong> ${buyerName || "No bids received"}</p>
    ${buyerName ? '<span class="badge badge-green">Sold</span>' : '<span class="badge badge-red">Unsold</span>'}
    <p>You will receive payment once the buyer completes the transaction.</p>
    <a href="${env.origin}/my-lots" class="btn">View My Lots</a>
  `);

export const paymentReceivedEmail = (lotName, amount) =>
  wrap("Payment Received", `
    <p>A buyer has completed payment for your auction.</p>
    <p style="font-weight:600;font-size:16px;color:#333;">${lotName}</p>
    <div class="highlight">Rs ${Number(amount).toLocaleString("en-IN")}</div>
    <span class="badge badge-blue">Escrow Held</span>
    <p>The payment is held in escrow. Release will be processed once the buyer confirms delivery.</p>
    <a href="${env.origin}/my-lots" class="btn">View Details</a>
  `);

export const paymentReleasedEmail = (lotName, amount) =>
  wrap("Payment Released", `
    <p>Your payment has been released successfully.</p>
    <p style="font-weight:600;font-size:16px;color:#333;">${lotName}</p>
    <div class="highlight">Rs ${Number(amount).toLocaleString("en-IN")}</div>
    <span class="badge badge-green">Completed</span>
    <p>The funds have been transferred to the seller. Thank you for using ArecaBid!</p>
    <a href="${env.origin}/portfolio" class="btn">View Portfolio</a>
  `);

export const auctionEndingSoonEmail = (lotName, timeLeft) =>
  wrap("Auction Ending Soon!", `
    <p>An auction you're interested in is ending soon.</p>
    <p style="font-weight:600;font-size:16px;color:#333;">${lotName}</p>
    <span class="badge badge-red">${timeLeft}</span>
    <p>Don't miss out - place your bid before the auction ends!</p>
    <a href="${env.origin}/auction" class="btn">Bid Now</a>
  `);
