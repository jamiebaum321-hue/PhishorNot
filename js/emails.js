/* ============================================================
   PHISH OR LEGIT — the twelve emails.
   7 phishing, 5 legitimate. Every company inside the emails is
   fictional by design; the tactics are the real thing.
   `tell` is what the results screen teaches afterwards.
   ============================================================ */
(function () {
  "use strict";

  const BRANDS = {
    northline: { name: "Northline",     color: "#C8452E", mark: "N" },
    verity:    { name: "Verity Bank",   color: "#14513F", mark: "V" },
    docuseal:  { name: "DocuSeal",      color: "#1B5FAD", mark: "D" },
    slate:     { name: "Slate",         color: "#4A3A8C", mark: "S" },
    nimbus:    { name: "Nimbus",        color: "#1F7A8C", mark: "~" },
    marrow:    { name: "Marrow & Co.",  color: "#8A5A3C", mark: "M" },
    rivet:     { name: "Rivet",         color: "#2B2F36", mark: "R" },
    mailsys:   { name: "Mail Services", color: "#5F6368", mark: "@" },
  };

  const L   = (t, href, bad) => `<a class="mlink" tabindex="0" role="link" data-href="${href}"${bad ? ' data-bad="1"' : ""}>${t}</a>`;
  const BTN = (t, href, bad, c) => `<a class="cta" tabindex="0" role="link" style="background:${c}" data-href="${href}"${bad ? ' data-bad="1"' : ""}>${t}</a>`;
  const HEAD = (b) => `<div class="bhead" style="background:${BRANDS[b].color}"><span class="blogo" style="background:rgba(255,255,255,.2)">${BRANDS[b].mark}</span><span class="bname">${BRANDS[b].name}</span></div>`;

  const EMAILS = [
    { id: 1, phish: true, brand: "verity",
      fromName: "Verity Bank Security", fromAddr: "security@veritybank.com",
      time: "7:52 AM",
      subject: "Unusual sign-in from Newark, NJ",
      preview: "We noticed a sign-in to your account from a device we don't recognize.",
      body: HEAD("verity") + `
        <p>We noticed a sign-in to your Verity Bank account from a device we don't recognize. If this was you, no action is needed.</p>
        <div class="card">
          <div class="kv"><span>Location</span><b>Newark, NJ, United States</b></div>
          <div class="kv"><span>Device</span><b>Chrome on Windows</b></div>
          <div class="kv"><span>IP address</span><b>72.229.14.88</b></div>
          <div class="kv"><span>Time</span><b>Today, 7:48 AM ET</b></div>
        </div>
        <p>If you don't recognize this activity, secure your account now.</p>
        ${BTN("This wasn't me &mdash; secure my account", "https://veritybank.com.account-review.io/verify?u=8842", 1, "#14513F")}
        <p class="small">If you recognize this sign-in you can ${L("dismiss this alert", "https://veritybank.com.account-review.io/dismiss", 1)}.</p>
        <div class="footsig">Verity Bank, N.A. Member FDIC. This message was sent to you because you have account alerts enabled.</div>`,
      tell: `The email address looks right and the design is perfect &mdash; that's the point. Check the button and it goes to <span class="mono">veritybank.com.account-review.io</span>. The real domain is always the part right before the first single slash, so this is <span class="mono">account-review.io</span> with "veritybank.com" glued on the front as decoration. This is the single most effective trick in use right now.` },

    { id: 2, phish: false, brand: "northline",
      fromName: "Northline Tracking", fromAddr: "tracking@northline.com",
      time: "8:16 AM",
      subject: "Delivered: your package arrived at 8:04 AM",
      preview: "Package NL8842771904 was left at the front desk.",
      body: HEAD("northline") + `
        <h2>Your package was delivered</h2>
        <p>Package <b>NL8842771904</b> was delivered today at 8:04 AM and left with the front desk.</p>
        <div class="card">
          <div class="kv"><span>Tracking</span><b>NL8842771904</b></div>
          <div class="kv"><span>Delivered to</span><b>Front desk / reception</b></div>
          <div class="kv"><span>Signed by</span><b>M. ORTIZ</b></div>
        </div>
        ${BTN("View delivery details", "https://www.northline.com/track/NL8842771904", 0, "#C8452E")}
        <p class="small">Not expecting a delivery? ${L("Report it here", "https://www.northline.com/support/report", 0)}.</p>
        <div class="footsig">Northline Logistics, 400 Halsey Street, Newark, NJ 07102. You're receiving this because tracking alerts are on for this shipment.</div>`,
      tell: `Legitimate. Both links go to <span class="mono">northline.com</span> with nothing appended, the tracking number is specific, and it's telling you about something that already happened rather than demanding you do something right now.` },

    { id: 3, phish: true, brand: "docuseal",
      fromName: "DocuSeal", fromAddr: "no-reply@docuseal-notifications.net",
      toOverride: "undisclosed-recipients:;", time: "8:41 AM",
      subject: "Marcus Vance sent you a document to sign",
      preview: "Vendor Agreement 2026 - Signature requested. Please review.",
      body: HEAD("docuseal") + `
        <h2>Marcus Vance sent you a document</h2>
        <p><b>Vendor Agreement 2026 &mdash; Renewal</b></p>
        <p>Marcus has requested your signature. Please review and complete the document at your earliest convenience.</p>
        ${BTN("REVIEW DOCUMENT", "https://docuseal-secure.review-doc.co/sign?id=88213-A", 1, "#1B5FAD")}
        <div class="card">
          <div class="kv"><span>Sent by</span><b>Marcus Vance</b></div>
          <div class="kv"><span>Documents</span><b>1</b></div>
          <div class="kv"><span>Expires</span><b>3 days</b></div>
        </div>
        <p class="small">Having trouble? ${L("Copy this link into your browser", "https://docuseal-secure.review-doc.co/sign?id=88213-A", 1)}.</p>
        <div class="footsig">Do not share this email. This link is unique to you.</div>`,
      tell: `Three tells stacked up. The sender is <span class="mono">docuseal-notifications.net</span>, not docuseal.com. The button goes to <span class="mono">review-doc.co</span>, a domain with nothing to do with DocuSeal. And it was sent to <span class="mono">undisclosed-recipients</span> &mdash; a document meant only for you doesn't go out as a blast. E-signature lures are the most-clicked phishing template in business email, because refusing to open a contract feels rude.` },

    { id: 4, phish: false, brand: "marrow",
      fromName: "Marrow & Co.", fromAddr: "hello@marrowandco.com",
      time: "9:03 AM",
      subject: "The fall catalog is here (and 20% off through Sunday)",
      preview: "New arrivals in outerwear, plus our best-selling boot is back in stock.",
      body: HEAD("marrow") + `
        <h2>Fall arrivals are live</h2>
        <p>New outerwear, restocked boots, and 20% off everything through Sunday with code <b>FALL20</b>.</p>
        ${BTN("Shop the collection", "https://www.marrowandco.com/collections/fall-2026", 0, "#8A5A3C")}
        <p>Also back in stock: ${L("the Halsey boot", "https://www.marrowandco.com/products/halsey-boot", 0)}, ${L("waxed canvas jackets", "https://www.marrowandco.com/collections/outerwear", 0)}, and the ${L("everyday tote", "https://www.marrowandco.com/products/everyday-tote", 0)}.</p>
        <div class="footsig">Marrow &amp; Co., 88 Wythe Avenue, Brooklyn, NY 11249.<br>
          You're receiving this because you signed up at marrowandco.com. ${L("Unsubscribe", "https://www.marrowandco.com/preferences", 0)} &middot; ${L("Manage preferences", "https://www.marrowandco.com/preferences", 0)}</div>`,
      tell: `Legitimate &mdash; just marketing. Every link goes to <span class="mono">marrowandco.com</span>, there's a real street address, and there's a working unsubscribe. This one catches people who've learned to flag anything promotional. Annoying and dangerous aren't the same thing, and a team that reports every sale email will stop reporting anything.` },

    { id: 5, phish: true, brand: "mailsys",
      fromName: "Mail Storage Notice", fromAddr: "support@mail-services-notice.com",
      time: "9:22 AM",
      subject: "Storage almost full - action required to continue receiving mail",
      preview: "Your mailbox is 98% full. Incoming messages will be returned to sender.",
      body: `
        <h2>Your mailbox is almost full</h2>
        <p>Your mailbox has reached <b>98% capacity</b>. Once full, incoming messages will be returned to sender and you may lose messages permanently.</p>
        <div class="card">
          <div class="kv"><span>Used</span><b>14.7 GB of 15 GB</b></div>
          <div class="kv"><span>Status</span><b style="color:#C0392B">Action required</b></div>
        </div>
        <p>Verify your account below to receive an additional 15 GB at no cost.</p>
        ${BTN("Verify account and add storage", "http://mail-verify.account-services.co/login", 1, "#1A73E8")}
        <p class="small">This notice expires in 24 hours. ${L("Why am I getting this?", "http://mail-verify.account-services.co/help", 1)}</p>`,
      tell: `Your mail provider is the one company that never needs to email you from a different domain &mdash; this came from <span class="mono">mail-services-notice.com</span>. The link is plain <span class="mono">http://</span>, not https, and it goes to <span class="mono">account-services.co</span>. And no mail service on earth makes you "verify" to keep receiving mail. The free-storage carrot is there to make you move before you think.` },

    { id: 6, phish: false, brand: "slate",
      fromName: "Slate", fromAddr: "notifications@slate-hq.com",
      time: "9:47 AM",
      subject: "Dana Whitfield mentioned you in #q4-planning",
      preview: "“pulling the vendor numbers together now — can you sanity check the...”",
      body: HEAD("slate") + `
        <p><b>Dana Whitfield</b> mentioned you in <b>#q4-planning</b></p>
        <div class="card">
          <p style="margin:0;font-size:14px">"pulling the vendor numbers together now &mdash; can you sanity check the renewal column before Thursday? no rush today"</p>
          <p class="small" style="margin:10px 0 0">Today at 9:46 AM</p>
        </div>
        ${BTN("View in Slate", "https://app.slate-hq.com/archives/C04XR8821/p1758294412", 0, "#4A3A8C")}
        <div class="footsig">You're receiving this because you're mentioned in a channel you belong to.<br>
          ${L("Change notification settings", "https://app.slate-hq.com/account/notifications", 0)} &middot; Slate Technologies, 1 Front Street, San Francisco, CA</div>`,
      tell: `Legitimate. It's from <span class="mono">slate-hq.com</span>, the button goes to <span class="mono">app.slate-hq.com</span>, and the message content is mundane and specific in a way generated lures rarely are. Nothing is being asked of you except to read something.` },

    { id: 7, phish: true, brand: "verity",
      fromName: "VERITY BANK SECURITY DEPARTMENT", fromAddr: "verify-account@secure-verity.support-desk.ru",
      toOverride: "undisclosed-recipients:;", time: "10:11 AM",
      subject: "URGENT!! YOUR ACCOUNT HAS BEEN SUSPENDED - ACT NOW",
      preview: "Dear Valued Costumer, we have detected suspicious activities on your account...",
      body: `
        <p style="font-size:16px"><b>Dear Valued Costumer,</b></p>
        <p>We have detected a suspicious activities on your account and your account has been <b>TEMPORARILY SUSPENDED</b> for your protection!!</p>
        <p>You must verify your identify within <b>24 HOURS</b> or your account will be permanently closed and all funds will be frozen by our security department.</p>
        ${BTN("CLICK HERE TO VERIFY IMMEDIATELY", "http://secure-verity.support-desk.ru/unlock.php", 1, "#C0392B")}
        <p>Please provide your full account number, online banking password and card PIN on the secure page to complete verification.</p>
        <p>Thank you for you're cooperation,<br>Verity Bank Security Team</p>`,
      tell: `Everything is wrong at once: "Costumer," "identify," "you're cooperation," a <span class="mono">.ru</span> domain, screaming caps, a 24-hour threat, and a direct request for your password and PIN &mdash; which no bank has ever asked for by email. Attackers send these on purpose. Anyone who replies to an email this crude has self-selected as an easy mark, which saves the attacker time.` },

    { id: 8, phish: false, brand: "rivet",
      fromName: "Rivet Security", fromAddr: "security@rivet.io",
      time: "10:34 AM",
      subject: "Your password was changed",
      preview: "This is a confirmation that the password for your Rivet account was changed.",
      body: HEAD("rivet") + `
        <h2>Your password was changed</h2>
        <p>This is a confirmation that the password for your Rivet account was changed successfully.</p>
        <div class="card">
          <div class="kv"><span>When</span><b>Today at 10:31 AM ET</b></div>
          <div class="kv"><span>Where</span><b>Brooklyn, NY</b></div>
          <div class="kv"><span>Browser</span><b>Safari on macOS</b></div>
        </div>
        <p>If you made this change, you're all set and no action is needed.</p>
        <p><b>If you did not make this change</b>, don't use a link in this email &mdash; open Rivet directly in your browser, or call our support line at (718) 555-0142.</p>
        <div class="footsig">Rivet, Inc. We will never ask for your password by email or phone.</div>`,
      tell: `Legitimate, and it's a good example of what a real security email looks like: it confirms something that already happened, and when it tells you to act it deliberately refuses to give you a link &mdash; it tells you to navigate there yourself. Phishing needs you to click. Real security notices often go out of their way to make sure you don't.` },

    { id: 9, phish: true, brand: "nimbus",
      fromName: "Nimbus", fromAddr: "share@nimbus-filedrop.com",
      time: "11:08 AM",
      subject: "Kelly Brennan shared “Q4 Invoices 2026” with you",
      preview: "Kelly Brennan (kbrennan@) shared a file with you via Nimbus.",
      body: HEAD("nimbus") + `
        <p><b>Kelly Brennan</b> shared a file with you.</p>
        <div class="attach" data-href="https://nimbus-filedrop.com/d/Q4_Invoices_2026.xlsx.html" data-bad="1" tabindex="0" role="link">
          <span class="ico">XLS</span>
          <span><b>Q4_Invoices_2026.xlsx.html</b><br><span style="color:#70757A;font-size:11.5px">248 KB &middot; Spreadsheet</span></span>
        </div>
        <div>${BTN("Open in Nimbus", "https://nimbus-filedrop.com/d/Q4_Invoices_2026.xlsx.html", 1, "#1F7A8C")}</div>
        <p class="small">This link will expire in 7 days. ${L("Request access renewal", "https://nimbus-filedrop.com/renew", 1)}</p>
        <div class="footsig">You received this because someone shared a file with your email address.</div>`,
      tell: `Look at the file name: <span class="mono">Q4_Invoices_2026.xlsx.html</span>. That's not a spreadsheet, it's a web page wearing a spreadsheet's name &mdash; it opens a fake sign-in screen that harvests whatever you type. The sender domain is <span class="mono">nimbus-filedrop.com</span> rather than the real Nimbus domain, and "Kelly Brennan" is a name plausible enough that most people assume they've simply forgotten who she is.` },

    { id: 10, phish: false, brand: "verity",
      fromName: "Verity Bank", fromAddr: "statements@veritybank.com",
      time: "11:30 AM",
      subject: "Your September statement is ready",
      preview: "Your business checking statement is available in online banking.",
      body: HEAD("verity") + `
        <h2>Your statement is ready</h2>
        <p>Your <b>Business Checking &bull;&bull;&bull;&bull;4471</b> statement for September is now available.</p>
        <p><b>For your security, this email does not contain a sign-in link.</b> To view your statement, type <b>veritybank.com</b> into your browser or open the Verity mobile app.</p>
        <div class="card">
          <div class="kv"><span>Account</span><b>Business Checking &bull;&bull;&bull;&bull;4471</b></div>
          <div class="kv"><span>Period</span><b>Sept 1 &ndash; Sept 30, 2026</b></div>
        </div>
        <p class="small">Questions? Call the number on the back of your card.</p>
        <div class="footsig">Verity Bank, N.A. Member FDIC. We will never email you a link to sign in.</div>`,
      tell: `Legitimate &mdash; and the reason you can tell is what <em>isn't</em> here. There's no button, no link, no urgency. It names a partial account number, tells you to navigate to the bank yourself, and states plainly that it will never send you a sign-in link. More banks are moving to this exact pattern, and it's worth knowing so you recognize the real thing when it arrives.` },

    { id: 11, phish: true, brand: "northline",
      fromName: "Northline Customer Rewards", fromAddr: "winner@northline-rewards.claim-center.net",
      toOverride: "undisclosed-recipients:;", time: "12:02 PM",
      subject: "Congratulations! You have been selected ✨",
      preview: "You are our 10,000th customer this month! Claim your $500 reward card now.",
      body: `
        <h2 style="color:#C8452E">&#127881; CONGRATULATIONS! &#127881;</h2>
        <p>You have been <b>randomly selected</b> as our 10,000th customer this month!</p>
        <p>Your reward: a <b>$500 Northline Reward Card</b> &mdash; yours to claim.</p>
        ${BTN("CLAIM YOUR $500 REWARD", "http://northline-rewards.claim-center.net/claim?id=88421", 1, "#C8452E")}
        <p><b>Hurry!</b> This reward expires in <b>48 hours</b> and will be given to another customer.</p>
        <p class="small">A small $2.95 processing fee applies. Credit or debit card required to verify your identity.</p>`,
      tell: `You didn't enter anything, so you can't have won anything. The domain is <span class="mono">claim-center.net</span>, the countdown is manufactured, and the tell that seals it is the "$2.95 processing fee" &mdash; the entire point of the email is to get a live card number, and a small charge is how they check the card works before selling it.` },

    { id: 12, phish: true, brand: "slate",
      fromName: "Slate Billing", fromAddr: "billing@slate-hq-billing.com",
      time: "12:47 PM",
      subject: "Invoice INV-88213 is past due",
      preview: "Your Slate workspace invoice for September remains unpaid.",
      body: HEAD("slate") + `
        <p>Hello,</p>
        <p>Invoice <b>INV-88213</b> for your Slate workspace is past due. To avoid an interruption, please settle the balance by <b>September 22</b>.</p>
        <div class="card">
          <div class="kv"><span>Invoice</span><b>INV-88213</b></div>
          <div class="kv"><span>Plan</span><b>Business+ &middot; 24 seats</b></div>
          <div class="kv"><span>Amount due</span><b>$362.40</b></div>
          <div class="kv"><span>Due</span><b>September 22, 2026</b></div>
        </div>
        ${BTN("Review and pay invoice", "https://slate-hq-billing.com/invoice/INV-88213/pay", 1, "#4A3A8C")}
        <p class="small">Already paid? You can ${L("download a receipt", "https://slate-hq-billing.com/receipt/INV-88213", 1)} or reply to this message.</p>
        <div class="footsig">Slate Technologies. Questions about billing? Reply to this email and our team will help.</div>`,
      tell: `Nothing here screams. No typos, no threats, a believable seat count and a believable amount &mdash; which is exactly why it works. The only tell is the domain: <span class="mono">slate-hq-billing.com</span> instead of <span class="mono">slate-hq.com</span>. One hyphen. Invoice fraud is the highest-dollar attack on this list, and calm, competent-looking emails like this one are how it lands.` },
  ];

  /* Filler mail for the non-game folders, so the client feels lived-in.
     These are not part of the game and never get a verdict. */
  const SENT = [
    { id: "s1", fromName: "Me", subject: "Re: Booth setup for Thursday",
      preview: "Sounds good — we'll bring the second monitor and the banner stand.", time: "Yesterday" },
    { id: "s2", fromName: "Me", subject: "Lunch order for the team",
      preview: "Two of the usual trays please, delivery for 12:30 if possible.", time: "Tue" },
  ];
  const DRAFTS = [
    { id: "d1", fromName: "Draft", subject: "Notes for the security training",
      preview: "outline: check the sender domain, hover every link, slow down when...", time: "Mon" },
  ];

  POL.BRANDS = BRANDS;
  POL.EMAILS = EMAILS;
  POL.FOLDER_FILLER = { sent: SENT, drafts: DRAFTS };
})();
