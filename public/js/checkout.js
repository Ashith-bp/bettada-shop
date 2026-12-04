(function () {
  "use strict";
  var $ = BE.$, esc = BE.esc, inr = BE.inr;
  var quote = null, saved = [], pickedId = "new", couponCode = "";

  function contactHtml(user) {
    if (user) return '<p>Signed in as <b>' + esc(user.name) + "</b> (" + esc(user.email) + '). Order updates go to this email.</p>';
    return '<p class="notice">Have an account? <a href="/login.html?next=' + encodeURIComponent("/checkout.html") + '">Log in</a> to use your saved addresses and see your orders later. Or continue as a guest.</p>' +
      '<label for="coEmail">Email for order updates ' + BE.req + '<input id="coEmail" type="email" autocomplete="email"></label>';
  }

  function getAddress() {
    if (pickedId !== "new") {
      var a = saved.filter(function (x) { return String(x.id) === pickedId; })[0];
      if (a) return { name: a.name, phone: a.phone, line1: a.line1, line2: a.line2, city: a.city, state: a.state, pincode: a.pincode };
    }
    return BE.readAddress("c");
  }

  function renderSaved() {
    var host = $("savedAddrs");
    if (!saved.length) { host.innerHTML = ""; $("addrForm").hidden = false; return; }
    host.innerHTML = saved.map(function (a) {
      return '<label class="addr"><input type="radio" name="addr" value="' + a.id + '"' + (String(a.id) === pickedId ? " checked" : "") + "><span><b>" + esc(a.name) + "</b>" + esc(BE.addressText(a)) + "<br>Mobile " + esc(a.phone) + "</span></label>";
    }).join("") + '<label class="addr"><input type="radio" name="addr" value="new"' + (pickedId === "new" ? " checked" : "") + "><span><b>Use a different address</b></span></label>";
    $("addrForm").hidden = pickedId !== "new";
    $("saveRow").hidden = pickedId !== "new";
  }

  function refreshQuote() {
    var a = getAddress();
    var items = BE.cart.items();
    if (!items.length) { location.reload(); return; }
    BE.api("/api/quote", { method: "POST", body: { items: items, state: a.state, coupon: couponCode } }).then(function (q) {
      quote = q;
      $("sumLines").innerHTML = q.lines.map(function (l) {
        return '<div class="sum-line"><span>' + esc(l.name) + ", " + esc(l.label) + " x " + l.qty + "</span><span>" + inr(l.amount) + "</span></div>";
      }).join("");
      $("sumSub").textContent = inr(q.subtotal);
      $("sumDiscRow").hidden = !q.discount;
      if (q.discount) { $("sumDiscLabel").textContent = q.discountLabel || "Discount"; $("sumDisc").textContent = "-" + inr(q.discount); }
      var cm = q.couponError || q.couponNote || "";
      if (q.coupon) cm = "Coupon " + q.coupon + " applied.";
      else if (!cm && q.nextSlab) cm = "Spend " + inr(q.nextSlab.minSubtotal - q.subtotal) + " more to get " + q.nextSlab.percent + "% off.";
      $("couponMsg").textContent = cm;
      $("couponMsg").className = "small" + (q.couponError ? " error" : "");
      if (q.couponError) couponCode = "";
      if (q.shipping == null) {
        $("sumShip").textContent = "Choose your state";
        $("sumTotal").textContent = inr(q.afterDiscount);
        var left = q.freeAbove - q.afterDiscount;
        $("sumHint").textContent = left > 0 ? "Add " + inr(left) + " more for free delivery." : "Your order gets free delivery.";
      } else {
        $("sumShip").textContent = q.shipping ? inr(q.shipping) : "Free";
        $("sumTotal").textContent = inr(q.total);
        $("sumHint").textContent = q.shipping ? "Add " + inr(q.freeAbove - q.afterDiscount) + " more for free delivery." : "";
      }
    }).catch(function (e) { $("coError").textContent = e.message; });
  }

  BE.init().then(function (r) {
    var items = BE.cart.items();
    if (!items.length) { $("coEmpty").hidden = false; return; }
    $("coMain").hidden = false;
    $("contactBody").innerHTML = contactHtml(r.user);
    $("addrFields").innerHTML = BE.addressFields("c");
    if (r.user) { $("cName").value = r.user.name; $("cPhone").value = r.user.phone; }
    $("saveRow").hidden = !r.user;

    var go = r.user ? BE.api("/api/me/addresses").then(function (d) { saved = d.addresses; }) : Promise.resolve();
    go.then(function () {
      if (saved.length) pickedId = String((saved.filter(function (a) { return a.is_default; })[0] || saved[0]).id);
      renderSaved(); refreshQuote();
    });
    $("savedAddrs").addEventListener("change", function (e) { pickedId = e.target.value; renderSaved(); refreshQuote(); });
    $("cState").addEventListener("change", refreshQuote);
    document.addEventListener("cart-change", refreshQuote);
    $("applyCoupon").addEventListener("click", function () { couponCode = $("couponCode").value.trim(); refreshQuote(); });
    $("couponCode").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); $("applyCoupon").click(); } });
  }).catch(function () {});

  var method = "online", opts = { online: true, bank: false };
  function setMethod(m) {
    method = m;
    $("payBtn").textContent = m === "bank" ? "Place order and see bank details" : "Pay securely";
    $("payNote").textContent = m === "bank"
      ? "You will see our bank details on the next page. We pack and send your order once the money reaches our account."
      : "You pay on Cashfree's secure page with UPI, card or netbanking. We never see your card details.";
  }
  BE.api("/api/payment-options").then(function (o) {
    opts = o;
    if (o.bank) {
      $("payMethods").hidden = false;
      if (!o.online) { document.querySelector("input[name=payMethod][value=online]").parentNode.hidden = true; document.querySelector("input[name=payMethod][value=bank]").checked = true; setMethod("bank"); }
    }
  }).catch(function () {});
  $("payMethods").addEventListener("change", function (e) { if (e.target.name === "payMethod") setMethod(e.target.value); });

  /* Check the required fields (marked with a red star) before we call the server */
  function missingFields() {
    var ids = [];
    if (pickedId === "new") ids = ["cName", "cPhone", "cLine1", "cCity", "cPin", "cState"];
    if (!BE.user) ids.push("coEmail");
    var bad = ids.filter(function (id) {
      var el = $(id), empty = !el || !String(el.value).trim();
      if (el) el.classList.toggle("invalid", empty);
      return empty;
    });
    return bad;
  }
  document.addEventListener("input", function (e) { if (e.target.classList) e.target.classList.remove("invalid"); });
  document.addEventListener("change", function (e) { if (e.target.classList) e.target.classList.remove("invalid"); });

  var paying = false;
  $("payBtn").addEventListener("click", function () {
    if (paying) return;
    $("coError").textContent = "";
    var bad = missingFields();
    if (bad.length) { $("coError").textContent = "Please fill in the fields marked with a red star (*)."; $(bad[0]).focus(); return; }
    var body = { method: method, coupon: couponCode, items: BE.cart.items(), address: getAddress(), notes: $("coNotes").value, saveAddress: !!($("saveAddr") && $("saveAddr").checked && pickedId === "new") };
    if (!BE.user) body.email = ($("coEmail") || {}).value;
    paying = true; $("payBtn").disabled = true; $("payBtn").textContent = method === "bank" ? "Placing order..." : "Starting payment...";
    BE.api("/api/orders", { method: "POST", body: body }).then(function (r) {
      try { sessionStorage.setItem("be-last-order", JSON.stringify({ id: r.orderId, t: r.token })); } catch (e) {}
      if (r.mode === "bank") { location.href = r.orderUrl; return; }
      if (r.mode === "mock") { location.href = r.redirect; return; }
      if (typeof Cashfree !== "function") throw new Error("The payment window could not load. Check your connection and try again from your order page.");
      var cashfree = Cashfree({ mode: r.mode === "production" ? "production" : "sandbox" });
      return cashfree.checkout({ paymentSessionId: r.paymentSessionId, redirectTarget: "_self" });
    }).catch(function (e) {
      $("coError").textContent = e.message;
      paying = false; $("payBtn").disabled = false; setMethod(method);
    });
  });
})();
