// _tools/build/node_modules/@lit/reactive-element/css-tag.js
var t = window;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var n = /* @__PURE__ */ new WeakMap();
var o = class {
  constructor(t3, e4, n5) {
    if (this._$cssResult$ = true, n5 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t3, this.t = e4;
  }
  get styleSheet() {
    let t3 = this.o;
    const s5 = this.t;
    if (e && void 0 === t3) {
      const e4 = void 0 !== s5 && 1 === s5.length;
      e4 && (t3 = n.get(s5)), void 0 === t3 && ((this.o = t3 = new CSSStyleSheet()).replaceSync(this.cssText), e4 && n.set(s5, t3));
    }
    return t3;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t3) => new o("string" == typeof t3 ? t3 : t3 + "", void 0, s);
var i = (t3, ...e4) => {
  const n5 = 1 === t3.length ? t3[0] : e4.reduce(((e5, s5, n6) => e5 + ((t4) => {
    if (true === t4._$cssResult$) return t4.cssText;
    if ("number" == typeof t4) return t4;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t4 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s5) + t3[n6 + 1]), t3[0]);
  return new o(n5, t3, s);
};
var S = (s5, n5) => {
  e ? s5.adoptedStyleSheets = n5.map(((t3) => t3 instanceof CSSStyleSheet ? t3 : t3.styleSheet)) : n5.forEach(((e4) => {
    const n6 = document.createElement("style"), o5 = t.litNonce;
    void 0 !== o5 && n6.setAttribute("nonce", o5), n6.textContent = e4.cssText, s5.appendChild(n6);
  }));
};
var c = e ? (t3) => t3 : (t3) => t3 instanceof CSSStyleSheet ? ((t4) => {
  let e4 = "";
  for (const s5 of t4.cssRules) e4 += s5.cssText;
  return r(e4);
})(t3) : t3;

// _tools/build/node_modules/@lit/reactive-element/reactive-element.js
var s2;
var e2 = window;
var r2 = e2.trustedTypes;
var h = r2 ? r2.emptyScript : "";
var o2 = e2.reactiveElementPolyfillSupport;
var n2 = { toAttribute(t3, i3) {
  switch (i3) {
    case Boolean:
      t3 = t3 ? h : null;
      break;
    case Object:
    case Array:
      t3 = null == t3 ? t3 : JSON.stringify(t3);
  }
  return t3;
}, fromAttribute(t3, i3) {
  let s5 = t3;
  switch (i3) {
    case Boolean:
      s5 = null !== t3;
      break;
    case Number:
      s5 = null === t3 ? null : Number(t3);
      break;
    case Object:
    case Array:
      try {
        s5 = JSON.parse(t3);
      } catch (t4) {
        s5 = null;
      }
  }
  return s5;
} };
var a = (t3, i3) => i3 !== t3 && (i3 == i3 || t3 == t3);
var l = { attribute: true, type: String, converter: n2, reflect: false, hasChanged: a };
var d = "finalized";
var u = class extends HTMLElement {
  constructor() {
    super(), this._$Ei = /* @__PURE__ */ new Map(), this.isUpdatePending = false, this.hasUpdated = false, this._$El = null, this._$Eu();
  }
  static addInitializer(t3) {
    var i3;
    this.finalize(), (null !== (i3 = this.h) && void 0 !== i3 ? i3 : this.h = []).push(t3);
  }
  static get observedAttributes() {
    this.finalize();
    const t3 = [];
    return this.elementProperties.forEach(((i3, s5) => {
      const e4 = this._$Ep(s5, i3);
      void 0 !== e4 && (this._$Ev.set(e4, s5), t3.push(e4));
    })), t3;
  }
  static createProperty(t3, i3 = l) {
    if (i3.state && (i3.attribute = false), this.finalize(), this.elementProperties.set(t3, i3), !i3.noAccessor && !this.prototype.hasOwnProperty(t3)) {
      const s5 = "symbol" == typeof t3 ? /* @__PURE__ */ Symbol() : "__" + t3, e4 = this.getPropertyDescriptor(t3, s5, i3);
      void 0 !== e4 && Object.defineProperty(this.prototype, t3, e4);
    }
  }
  static getPropertyDescriptor(t3, i3, s5) {
    return { get() {
      return this[i3];
    }, set(e4) {
      const r4 = this[t3];
      this[i3] = e4, this.requestUpdate(t3, r4, s5);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t3) {
    return this.elementProperties.get(t3) || l;
  }
  static finalize() {
    if (this.hasOwnProperty(d)) return false;
    this[d] = true;
    const t3 = Object.getPrototypeOf(this);
    if (t3.finalize(), void 0 !== t3.h && (this.h = [...t3.h]), this.elementProperties = new Map(t3.elementProperties), this._$Ev = /* @__PURE__ */ new Map(), this.hasOwnProperty("properties")) {
      const t4 = this.properties, i3 = [...Object.getOwnPropertyNames(t4), ...Object.getOwnPropertySymbols(t4)];
      for (const s5 of i3) this.createProperty(s5, t4[s5]);
    }
    return this.elementStyles = this.finalizeStyles(this.styles), true;
  }
  static finalizeStyles(i3) {
    const s5 = [];
    if (Array.isArray(i3)) {
      const e4 = new Set(i3.flat(1 / 0).reverse());
      for (const i4 of e4) s5.unshift(c(i4));
    } else void 0 !== i3 && s5.push(c(i3));
    return s5;
  }
  static _$Ep(t3, i3) {
    const s5 = i3.attribute;
    return false === s5 ? void 0 : "string" == typeof s5 ? s5 : "string" == typeof t3 ? t3.toLowerCase() : void 0;
  }
  _$Eu() {
    var t3;
    this._$E_ = new Promise(((t4) => this.enableUpdating = t4)), this._$AL = /* @__PURE__ */ new Map(), this._$Eg(), this.requestUpdate(), null === (t3 = this.constructor.h) || void 0 === t3 || t3.forEach(((t4) => t4(this)));
  }
  addController(t3) {
    var i3, s5;
    (null !== (i3 = this._$ES) && void 0 !== i3 ? i3 : this._$ES = []).push(t3), void 0 !== this.renderRoot && this.isConnected && (null === (s5 = t3.hostConnected) || void 0 === s5 || s5.call(t3));
  }
  removeController(t3) {
    var i3;
    null === (i3 = this._$ES) || void 0 === i3 || i3.splice(this._$ES.indexOf(t3) >>> 0, 1);
  }
  _$Eg() {
    this.constructor.elementProperties.forEach(((t3, i3) => {
      this.hasOwnProperty(i3) && (this._$Ei.set(i3, this[i3]), delete this[i3]);
    }));
  }
  createRenderRoot() {
    var t3;
    const s5 = null !== (t3 = this.shadowRoot) && void 0 !== t3 ? t3 : this.attachShadow(this.constructor.shadowRootOptions);
    return S(s5, this.constructor.elementStyles), s5;
  }
  connectedCallback() {
    var t3;
    void 0 === this.renderRoot && (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), null === (t3 = this._$ES) || void 0 === t3 || t3.forEach(((t4) => {
      var i3;
      return null === (i3 = t4.hostConnected) || void 0 === i3 ? void 0 : i3.call(t4);
    }));
  }
  enableUpdating(t3) {
  }
  disconnectedCallback() {
    var t3;
    null === (t3 = this._$ES) || void 0 === t3 || t3.forEach(((t4) => {
      var i3;
      return null === (i3 = t4.hostDisconnected) || void 0 === i3 ? void 0 : i3.call(t4);
    }));
  }
  attributeChangedCallback(t3, i3, s5) {
    this._$AK(t3, s5);
  }
  _$EO(t3, i3, s5 = l) {
    var e4;
    const r4 = this.constructor._$Ep(t3, s5);
    if (void 0 !== r4 && true === s5.reflect) {
      const h3 = (void 0 !== (null === (e4 = s5.converter) || void 0 === e4 ? void 0 : e4.toAttribute) ? s5.converter : n2).toAttribute(i3, s5.type);
      this._$El = t3, null == h3 ? this.removeAttribute(r4) : this.setAttribute(r4, h3), this._$El = null;
    }
  }
  _$AK(t3, i3) {
    var s5;
    const e4 = this.constructor, r4 = e4._$Ev.get(t3);
    if (void 0 !== r4 && this._$El !== r4) {
      const t4 = e4.getPropertyOptions(r4), h3 = "function" == typeof t4.converter ? { fromAttribute: t4.converter } : void 0 !== (null === (s5 = t4.converter) || void 0 === s5 ? void 0 : s5.fromAttribute) ? t4.converter : n2;
      this._$El = r4, this[r4] = h3.fromAttribute(i3, t4.type), this._$El = null;
    }
  }
  requestUpdate(t3, i3, s5) {
    let e4 = true;
    void 0 !== t3 && (((s5 = s5 || this.constructor.getPropertyOptions(t3)).hasChanged || a)(this[t3], i3) ? (this._$AL.has(t3) || this._$AL.set(t3, i3), true === s5.reflect && this._$El !== t3 && (void 0 === this._$EC && (this._$EC = /* @__PURE__ */ new Map()), this._$EC.set(t3, s5))) : e4 = false), !this.isUpdatePending && e4 && (this._$E_ = this._$Ej());
  }
  async _$Ej() {
    this.isUpdatePending = true;
    try {
      await this._$E_;
    } catch (t4) {
      Promise.reject(t4);
    }
    const t3 = this.scheduleUpdate();
    return null != t3 && await t3, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var t3;
    if (!this.isUpdatePending) return;
    this.hasUpdated, this._$Ei && (this._$Ei.forEach(((t4, i4) => this[i4] = t4)), this._$Ei = void 0);
    let i3 = false;
    const s5 = this._$AL;
    try {
      i3 = this.shouldUpdate(s5), i3 ? (this.willUpdate(s5), null === (t3 = this._$ES) || void 0 === t3 || t3.forEach(((t4) => {
        var i4;
        return null === (i4 = t4.hostUpdate) || void 0 === i4 ? void 0 : i4.call(t4);
      })), this.update(s5)) : this._$Ek();
    } catch (t4) {
      throw i3 = false, this._$Ek(), t4;
    }
    i3 && this._$AE(s5);
  }
  willUpdate(t3) {
  }
  _$AE(t3) {
    var i3;
    null === (i3 = this._$ES) || void 0 === i3 || i3.forEach(((t4) => {
      var i4;
      return null === (i4 = t4.hostUpdated) || void 0 === i4 ? void 0 : i4.call(t4);
    })), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t3)), this.updated(t3);
  }
  _$Ek() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$E_;
  }
  shouldUpdate(t3) {
    return true;
  }
  update(t3) {
    void 0 !== this._$EC && (this._$EC.forEach(((t4, i3) => this._$EO(i3, this[i3], t4))), this._$EC = void 0), this._$Ek();
  }
  updated(t3) {
  }
  firstUpdated(t3) {
  }
};
u[d] = true, u.elementProperties = /* @__PURE__ */ new Map(), u.elementStyles = [], u.shadowRootOptions = { mode: "open" }, null == o2 || o2({ ReactiveElement: u }), (null !== (s2 = e2.reactiveElementVersions) && void 0 !== s2 ? s2 : e2.reactiveElementVersions = []).push("1.6.3");

// _tools/build/node_modules/lit-html/lit-html.js
var t2;
var i2 = window;
var s3 = i2.trustedTypes;
var e3 = s3 ? s3.createPolicy("lit-html", { createHTML: (t3) => t3 }) : void 0;
var o3 = "$lit$";
var n3 = `lit$${(Math.random() + "").slice(9)}$`;
var l2 = "?" + n3;
var h2 = `<${l2}>`;
var r3 = document;
var u2 = () => r3.createComment("");
var d2 = (t3) => null === t3 || "object" != typeof t3 && "function" != typeof t3;
var c2 = Array.isArray;
var v = (t3) => c2(t3) || "function" == typeof (null == t3 ? void 0 : t3[Symbol.iterator]);
var a2 = "[ 	\n\f\r]";
var f = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p = RegExp(`>|${a2}(?:([^\\s"'>=/]+)(${a2}*=${a2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y = /^(?:script|style|textarea|title)$/i;
var w = (t3) => (i3, ...s5) => ({ _$litType$: t3, strings: i3, values: s5 });
var x = w(1);
var b = w(2);
var T = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var E = /* @__PURE__ */ new WeakMap();
var C = r3.createTreeWalker(r3, 129, null, false);
function P(t3, i3) {
  if (!Array.isArray(t3) || !t3.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i3) : i3;
}
var V = (t3, i3) => {
  const s5 = t3.length - 1, e4 = [];
  let l4, r4 = 2 === i3 ? "<svg>" : "", u3 = f;
  for (let i4 = 0; i4 < s5; i4++) {
    const s6 = t3[i4];
    let d3, c3, v2 = -1, a3 = 0;
    for (; a3 < s6.length && (u3.lastIndex = a3, c3 = u3.exec(s6), null !== c3); ) a3 = u3.lastIndex, u3 === f ? "!--" === c3[1] ? u3 = _ : void 0 !== c3[1] ? u3 = m : void 0 !== c3[2] ? (y.test(c3[2]) && (l4 = RegExp("</" + c3[2], "g")), u3 = p) : void 0 !== c3[3] && (u3 = p) : u3 === p ? ">" === c3[0] ? (u3 = null != l4 ? l4 : f, v2 = -1) : void 0 === c3[1] ? v2 = -2 : (v2 = u3.lastIndex - c3[2].length, d3 = c3[1], u3 = void 0 === c3[3] ? p : '"' === c3[3] ? $ : g) : u3 === $ || u3 === g ? u3 = p : u3 === _ || u3 === m ? u3 = f : (u3 = p, l4 = void 0);
    const w2 = u3 === p && t3[i4 + 1].startsWith("/>") ? " " : "";
    r4 += u3 === f ? s6 + h2 : v2 >= 0 ? (e4.push(d3), s6.slice(0, v2) + o3 + s6.slice(v2) + n3 + w2) : s6 + n3 + (-2 === v2 ? (e4.push(void 0), i4) : w2);
  }
  return [P(t3, r4 + (t3[s5] || "<?>") + (2 === i3 ? "</svg>" : "")), e4];
};
var N = class _N {
  constructor({ strings: t3, _$litType$: i3 }, e4) {
    let h3;
    this.parts = [];
    let r4 = 0, d3 = 0;
    const c3 = t3.length - 1, v2 = this.parts, [a3, f2] = V(t3, i3);
    if (this.el = _N.createElement(a3, e4), C.currentNode = this.el.content, 2 === i3) {
      const t4 = this.el.content, i4 = t4.firstChild;
      i4.remove(), t4.append(...i4.childNodes);
    }
    for (; null !== (h3 = C.nextNode()) && v2.length < c3; ) {
      if (1 === h3.nodeType) {
        if (h3.hasAttributes()) {
          const t4 = [];
          for (const i4 of h3.getAttributeNames()) if (i4.endsWith(o3) || i4.startsWith(n3)) {
            const s5 = f2[d3++];
            if (t4.push(i4), void 0 !== s5) {
              const t5 = h3.getAttribute(s5.toLowerCase() + o3).split(n3), i5 = /([.?@])?(.*)/.exec(s5);
              v2.push({ type: 1, index: r4, name: i5[2], strings: t5, ctor: "." === i5[1] ? H : "?" === i5[1] ? L : "@" === i5[1] ? z : k });
            } else v2.push({ type: 6, index: r4 });
          }
          for (const i4 of t4) h3.removeAttribute(i4);
        }
        if (y.test(h3.tagName)) {
          const t4 = h3.textContent.split(n3), i4 = t4.length - 1;
          if (i4 > 0) {
            h3.textContent = s3 ? s3.emptyScript : "";
            for (let s5 = 0; s5 < i4; s5++) h3.append(t4[s5], u2()), C.nextNode(), v2.push({ type: 2, index: ++r4 });
            h3.append(t4[i4], u2());
          }
        }
      } else if (8 === h3.nodeType) if (h3.data === l2) v2.push({ type: 2, index: r4 });
      else {
        let t4 = -1;
        for (; -1 !== (t4 = h3.data.indexOf(n3, t4 + 1)); ) v2.push({ type: 7, index: r4 }), t4 += n3.length - 1;
      }
      r4++;
    }
  }
  static createElement(t3, i3) {
    const s5 = r3.createElement("template");
    return s5.innerHTML = t3, s5;
  }
};
function S2(t3, i3, s5 = t3, e4) {
  var o5, n5, l4, h3;
  if (i3 === T) return i3;
  let r4 = void 0 !== e4 ? null === (o5 = s5._$Co) || void 0 === o5 ? void 0 : o5[e4] : s5._$Cl;
  const u3 = d2(i3) ? void 0 : i3._$litDirective$;
  return (null == r4 ? void 0 : r4.constructor) !== u3 && (null === (n5 = null == r4 ? void 0 : r4._$AO) || void 0 === n5 || n5.call(r4, false), void 0 === u3 ? r4 = void 0 : (r4 = new u3(t3), r4._$AT(t3, s5, e4)), void 0 !== e4 ? (null !== (l4 = (h3 = s5)._$Co) && void 0 !== l4 ? l4 : h3._$Co = [])[e4] = r4 : s5._$Cl = r4), void 0 !== r4 && (i3 = S2(t3, r4._$AS(t3, i3.values), r4, e4)), i3;
}
var M = class {
  constructor(t3, i3) {
    this._$AV = [], this._$AN = void 0, this._$AD = t3, this._$AM = i3;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t3) {
    var i3;
    const { el: { content: s5 }, parts: e4 } = this._$AD, o5 = (null !== (i3 = null == t3 ? void 0 : t3.creationScope) && void 0 !== i3 ? i3 : r3).importNode(s5, true);
    C.currentNode = o5;
    let n5 = C.nextNode(), l4 = 0, h3 = 0, u3 = e4[0];
    for (; void 0 !== u3; ) {
      if (l4 === u3.index) {
        let i4;
        2 === u3.type ? i4 = new R(n5, n5.nextSibling, this, t3) : 1 === u3.type ? i4 = new u3.ctor(n5, u3.name, u3.strings, this, t3) : 6 === u3.type && (i4 = new Z(n5, this, t3)), this._$AV.push(i4), u3 = e4[++h3];
      }
      l4 !== (null == u3 ? void 0 : u3.index) && (n5 = C.nextNode(), l4++);
    }
    return C.currentNode = r3, o5;
  }
  v(t3) {
    let i3 = 0;
    for (const s5 of this._$AV) void 0 !== s5 && (void 0 !== s5.strings ? (s5._$AI(t3, s5, i3), i3 += s5.strings.length - 2) : s5._$AI(t3[i3])), i3++;
  }
};
var R = class _R {
  constructor(t3, i3, s5, e4) {
    var o5;
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t3, this._$AB = i3, this._$AM = s5, this.options = e4, this._$Cp = null === (o5 = null == e4 ? void 0 : e4.isConnected) || void 0 === o5 || o5;
  }
  get _$AU() {
    var t3, i3;
    return null !== (i3 = null === (t3 = this._$AM) || void 0 === t3 ? void 0 : t3._$AU) && void 0 !== i3 ? i3 : this._$Cp;
  }
  get parentNode() {
    let t3 = this._$AA.parentNode;
    const i3 = this._$AM;
    return void 0 !== i3 && 11 === (null == t3 ? void 0 : t3.nodeType) && (t3 = i3.parentNode), t3;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t3, i3 = this) {
    t3 = S2(this, t3, i3), d2(t3) ? t3 === A || null == t3 || "" === t3 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t3 !== this._$AH && t3 !== T && this._(t3) : void 0 !== t3._$litType$ ? this.g(t3) : void 0 !== t3.nodeType ? this.$(t3) : v(t3) ? this.T(t3) : this._(t3);
  }
  k(t3) {
    return this._$AA.parentNode.insertBefore(t3, this._$AB);
  }
  $(t3) {
    this._$AH !== t3 && (this._$AR(), this._$AH = this.k(t3));
  }
  _(t3) {
    this._$AH !== A && d2(this._$AH) ? this._$AA.nextSibling.data = t3 : this.$(r3.createTextNode(t3)), this._$AH = t3;
  }
  g(t3) {
    var i3;
    const { values: s5, _$litType$: e4 } = t3, o5 = "number" == typeof e4 ? this._$AC(t3) : (void 0 === e4.el && (e4.el = N.createElement(P(e4.h, e4.h[0]), this.options)), e4);
    if ((null === (i3 = this._$AH) || void 0 === i3 ? void 0 : i3._$AD) === o5) this._$AH.v(s5);
    else {
      const t4 = new M(o5, this), i4 = t4.u(this.options);
      t4.v(s5), this.$(i4), this._$AH = t4;
    }
  }
  _$AC(t3) {
    let i3 = E.get(t3.strings);
    return void 0 === i3 && E.set(t3.strings, i3 = new N(t3)), i3;
  }
  T(t3) {
    c2(this._$AH) || (this._$AH = [], this._$AR());
    const i3 = this._$AH;
    let s5, e4 = 0;
    for (const o5 of t3) e4 === i3.length ? i3.push(s5 = new _R(this.k(u2()), this.k(u2()), this, this.options)) : s5 = i3[e4], s5._$AI(o5), e4++;
    e4 < i3.length && (this._$AR(s5 && s5._$AB.nextSibling, e4), i3.length = e4);
  }
  _$AR(t3 = this._$AA.nextSibling, i3) {
    var s5;
    for (null === (s5 = this._$AP) || void 0 === s5 || s5.call(this, false, true, i3); t3 && t3 !== this._$AB; ) {
      const i4 = t3.nextSibling;
      t3.remove(), t3 = i4;
    }
  }
  setConnected(t3) {
    var i3;
    void 0 === this._$AM && (this._$Cp = t3, null === (i3 = this._$AP) || void 0 === i3 || i3.call(this, t3));
  }
};
var k = class {
  constructor(t3, i3, s5, e4, o5) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t3, this.name = i3, this._$AM = e4, this.options = o5, s5.length > 2 || "" !== s5[0] || "" !== s5[1] ? (this._$AH = Array(s5.length - 1).fill(new String()), this.strings = s5) : this._$AH = A;
  }
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t3, i3 = this, s5, e4) {
    const o5 = this.strings;
    let n5 = false;
    if (void 0 === o5) t3 = S2(this, t3, i3, 0), n5 = !d2(t3) || t3 !== this._$AH && t3 !== T, n5 && (this._$AH = t3);
    else {
      const e5 = t3;
      let l4, h3;
      for (t3 = o5[0], l4 = 0; l4 < o5.length - 1; l4++) h3 = S2(this, e5[s5 + l4], i3, l4), h3 === T && (h3 = this._$AH[l4]), n5 || (n5 = !d2(h3) || h3 !== this._$AH[l4]), h3 === A ? t3 = A : t3 !== A && (t3 += (null != h3 ? h3 : "") + o5[l4 + 1]), this._$AH[l4] = h3;
    }
    n5 && !e4 && this.j(t3);
  }
  j(t3) {
    t3 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, null != t3 ? t3 : "");
  }
};
var H = class extends k {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t3) {
    this.element[this.name] = t3 === A ? void 0 : t3;
  }
};
var I = s3 ? s3.emptyScript : "";
var L = class extends k {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t3) {
    t3 && t3 !== A ? this.element.setAttribute(this.name, I) : this.element.removeAttribute(this.name);
  }
};
var z = class extends k {
  constructor(t3, i3, s5, e4, o5) {
    super(t3, i3, s5, e4, o5), this.type = 5;
  }
  _$AI(t3, i3 = this) {
    var s5;
    if ((t3 = null !== (s5 = S2(this, t3, i3, 0)) && void 0 !== s5 ? s5 : A) === T) return;
    const e4 = this._$AH, o5 = t3 === A && e4 !== A || t3.capture !== e4.capture || t3.once !== e4.once || t3.passive !== e4.passive, n5 = t3 !== A && (e4 === A || o5);
    o5 && this.element.removeEventListener(this.name, this, e4), n5 && this.element.addEventListener(this.name, this, t3), this._$AH = t3;
  }
  handleEvent(t3) {
    var i3, s5;
    "function" == typeof this._$AH ? this._$AH.call(null !== (s5 = null === (i3 = this.options) || void 0 === i3 ? void 0 : i3.host) && void 0 !== s5 ? s5 : this.element, t3) : this._$AH.handleEvent(t3);
  }
};
var Z = class {
  constructor(t3, i3, s5) {
    this.element = t3, this.type = 6, this._$AN = void 0, this._$AM = i3, this.options = s5;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t3) {
    S2(this, t3);
  }
};
var B = i2.litHtmlPolyfillSupport;
null == B || B(N, R), (null !== (t2 = i2.litHtmlVersions) && void 0 !== t2 ? t2 : i2.litHtmlVersions = []).push("2.8.0");
var D = (t3, i3, s5) => {
  var e4, o5;
  const n5 = null !== (e4 = null == s5 ? void 0 : s5.renderBefore) && void 0 !== e4 ? e4 : i3;
  let l4 = n5._$litPart$;
  if (void 0 === l4) {
    const t4 = null !== (o5 = null == s5 ? void 0 : s5.renderBefore) && void 0 !== o5 ? o5 : null;
    n5._$litPart$ = l4 = new R(i3.insertBefore(u2(), t4), t4, void 0, null != s5 ? s5 : {});
  }
  return l4._$AI(t3), l4;
};

// _tools/build/node_modules/lit-element/lit-element.js
var l3;
var o4;
var s4 = class extends u {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var t3, e4;
    const i3 = super.createRenderRoot();
    return null !== (t3 = (e4 = this.renderOptions).renderBefore) && void 0 !== t3 || (e4.renderBefore = i3.firstChild), i3;
  }
  update(t3) {
    const i3 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t3), this._$Do = D(i3, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var t3;
    super.connectedCallback(), null === (t3 = this._$Do) || void 0 === t3 || t3.setConnected(true);
  }
  disconnectedCallback() {
    var t3;
    super.disconnectedCallback(), null === (t3 = this._$Do) || void 0 === t3 || t3.setConnected(false);
  }
  render() {
    return T;
  }
};
s4.finalized = true, s4._$litElement$ = true, null === (l3 = globalThis.litElementHydrateSupport) || void 0 === l3 || l3.call(globalThis, { LitElement: s4 });
var n4 = globalThis.litElementPolyfillSupport;
null == n4 || n4({ LitElement: s4 });
(null !== (o4 = globalThis.litElementVersions) && void 0 !== o4 ? o4 : globalThis.litElementVersions = []).push("3.3.3");

// custom_components/hassdns_alexa/frontend/src/hassdns-alexa-panel.js
var WS = "hassdns_alexa";
var VOICE_DOMAINS = [
  "light",
  "switch",
  "fan",
  "cover",
  "climate",
  "lock",
  "media_player",
  "scene",
  "script",
  "vacuum",
  "input_boolean",
  "water_heater",
  "humidifier",
  "group"
];
var READONLY_DOMAINS = [
  "sensor",
  "binary_sensor",
  "automation",
  "button",
  "input_button",
  "alert",
  "camera"
];
var DOMAIN_ORDER = [...VOICE_DOMAINS, ...READONLY_DOMAINS];
var DOMAIN_ICONS = {
  light: "mdi:lightbulb",
  switch: "mdi:toggle-switch",
  fan: "mdi:fan",
  cover: "mdi:blinds",
  climate: "mdi:thermostat",
  lock: "mdi:lock",
  media_player: "mdi:cast",
  scene: "mdi:palette",
  script: "mdi:script-text",
  vacuum: "mdi:robot-vacuum",
  camera: "mdi:cctv",
  humidifier: "mdi:air-humidifier",
  water_heater: "mdi:water-boiler",
  sensor: "mdi:eye",
  binary_sensor: "mdi:eye-check",
  automation: "mdi:robot",
  group: "mdi:home-group",
  input_boolean: "mdi:toggle-switch-variant",
  input_button: "mdi:gesture-tap-button",
  button: "mdi:gesture-tap-button",
  alert: "mdi:alert"
};
var I18N = {
  es: {
    of_exposed: (x2, y2) => `${x2} de ${y2} entidades expuestas`,
    search: "Buscar por nombre o entidad",
    all: "Todas",
    no_area: "Sin \xE1rea",
    readonly_note: "Solo lectura \u2014 \xFAtiles para rutinas de Alexa, no se controlan por voz",
    voice_domains: { light: "Luces", switch: "Interruptores", fan: "Ventiladores", cover: "Persianas", climate: "Clima", lock: "Cerraduras", media_player: "Multimedia", scene: "Escenas", script: "Scripts", vacuum: "Aspiradoras", input_boolean: "Interruptores auxiliares", water_heater: "Termos", humidifier: "Humidificadores", group: "Grupos" },
    ro_domains: { sensor: "Sensores", binary_sensor: "Sensores binarios", automation: "Automatizaciones", button: "Botones", input_button: "Botones auxiliares", alert: "Alertas", camera: "C\xE1maras" },
    empty: "Ninguna entidad coincide con el filtro",
    copied: "Copiado",
    link_help: "Ayuda de vinculaci\xF3n",
    copy: "Copiar",
    gen_token: "Generar token de vinculaci\xF3n",
    generating: "Generando\u2026",
    link_title: "Vincular este Home Assistant con Alexa",
    link_step1: "En la app Alexa, activa la skill \xABHassDNS Alexa\xBB e inicia sesi\xF3n.",
    link_step2_pre: "Abre",
    link_step2_post: "y pega estos datos:",
    token_created: "Token de vinculaci\xF3n creado",
    edit_alias: "Editar nombre para Alexa",
    alias_title: "Nombre para Alexa",
    alias_hint: "Es el nombre que Alexa escuchar\xE1. Corto y f\xE1cil de decir funciona mejor. D\xE9jalo vac\xEDo para usar el nombre de la entidad. Tras guardar, di \xABAlexa, descubre dispositivos\xBB para aplicarlo.",
    alias_save: "Guardar",
    alias_cancel: "Cancelar",
    alias_saved: "Guardado \u2014 di \xABAlexa, descubre dispositivos\xBB para aplicarlo",
    del_entity: "Borrar entidad de Home Assistant",
    del_title: "Borrar entidad",
    del_body_dead: (n5) => `\xAB${n5}\xBB pertenece a una integraci\xF3n que ya no est\xE1 cargada en tu sistema \u2014 mientras sea as\xED, es imposible que vuelva. Borrarla es limpieza segura.`,
    del_body_dormant: (n5) => `\xAB${n5}\xBB no la est\xE1 creando ninguna integraci\xF3n ahora mismo. Si es un resto hist\xF3rico (dispositivo que ya no tienes, duplicado viejo, helper eliminado), borrarla es limpieza. Pero si es un dispositivo simplemente apagado o sin cobertura, al volver reaparecer\xE1 de f\xE1brica \u2014 sin tu nombre, \xE1rea ni historial. B\xF3rrala solo cuando est\xE9s seguro de que ya no existe.`,
    del_body_unavailable: (n5) => `\xAB${n5}\xBB pertenece a un dispositivo que existe pero ahora no responde. Si la borras, cuando vuelva la entidad reaparecer\xE1 de f\xE1brica \u2014 sin tu nombre, \xE1rea ni historial. B\xF3rrala solo si el dispositivo se ha ido para siempre.`,
    del_body_disabled: (n5) => `\xAB${n5}\xBB est\xE1 deshabilitada. Si la borras y el dispositivo sigue existiendo, la entidad puede reaparecer activada y sin tu configuraci\xF3n.`,
    del_confirm: "Borrar definitivamente",
    del_done: "Entidad borrada de Home Assistant",
    tip_blocked_active: "Solo se pueden borrar entidades no disponibles u obsoletas",
    tip_blocked_noreg: "Sin entrada en el registro \u2014 se gestiona desde YAML o su integraci\xF3n",
    cls_dead: "muerta",
    cls_dormant: "en espera",
    cls_unavailable: "no disponible",
    cls_disabled: "deshabilitada"
  },
  en: {
    of_exposed: (x2, y2) => `${x2} of ${y2} entities exposed`,
    search: "Search by name or entity",
    all: "All",
    no_area: "No area",
    readonly_note: "Read-only \u2014 useful for Alexa routines, not voice-controlled",
    voice_domains: { light: "Lights", switch: "Switches", fan: "Fans", cover: "Covers", climate: "Climate", lock: "Locks", media_player: "Media players", scene: "Scenes", script: "Scripts", vacuum: "Vacuums", input_boolean: "Input booleans", water_heater: "Water heaters", humidifier: "Humidifiers", group: "Groups" },
    ro_domains: { sensor: "Sensors", binary_sensor: "Binary sensors", automation: "Automations", button: "Buttons", input_button: "Input buttons", alert: "Alerts", camera: "Cameras" },
    empty: "No entity matches the filter",
    copied: "Copied",
    link_help: "Linking help",
    copy: "Copy",
    gen_token: "Generate link token",
    generating: "Generating\u2026",
    link_title: "Link this Home Assistant with Alexa",
    link_step1: "In the Alexa app, enable the \xABHassDNS Alexa\xBB skill and sign in.",
    link_step2_pre: "Open",
    link_step2_post: "and paste:",
    token_created: "Link token created",
    edit_alias: "Edit Alexa name",
    alias_title: "Name for Alexa",
    alias_hint: 'This is the name Alexa will listen for. Short and easy to say works best. Leave it empty to use the entity name. After saving, say "Alexa, discover devices" to apply it.',
    alias_save: "Save",
    alias_cancel: "Cancel",
    alias_saved: 'Saved \u2014 say "Alexa, discover devices" to apply it',
    del_entity: "Delete entity from Home Assistant",
    del_title: "Delete entity",
    del_body_dead: (n5) => `"${n5}" belongs to an integration that is no longer loaded in your system \u2014 while that's true, it cannot come back. Deleting it is safe cleanup.`,
    del_body_dormant: (n5) => `"${n5}" is not being created by any integration right now. If it's historic residue (a device you no longer have, an old duplicate, a deleted helper), deleting it is cleanup. But if it's simply a device that's off or out of range, when it returns it will reappear factory-fresh \u2014 without your name, area or history. Delete only when you're sure it's gone.`,
    del_body_unavailable: (n5) => `"${n5}" belongs to a device that exists but is not responding right now. If you delete it, when it comes back the entity will be re-created factory-fresh \u2014 without your name, area or history. Only delete if the device is gone for good.`,
    del_body_disabled: (n5) => `"${n5}" is disabled. If you delete it and the device still exists, the entity may come back enabled and without your configuration.`,
    del_confirm: "Delete permanently",
    del_done: "Entity deleted from Home Assistant",
    tip_blocked_active: "Only unavailable or obsolete entities can be deleted",
    tip_blocked_noreg: "No registry entry \u2014 managed by YAML or its integration",
    cls_dead: "dead",
    cls_dormant: "dormant",
    cls_unavailable: "unavailable",
    cls_disabled: "disabled"
  },
  de: {
    of_exposed: (x2, y2) => `${x2} von ${y2} Entit\xE4ten freigegeben`,
    search: "Nach Name oder Entit\xE4t suchen",
    all: "Alle",
    no_area: "Kein Bereich",
    readonly_note: "Nur lesen \u2014 n\xFCtzlich f\xFCr Alexa-Routinen, nicht per Sprache steuerbar",
    voice_domains: { light: "Lichter", switch: "Schalter", fan: "Ventilatoren", cover: "Rolll\xE4den", climate: "Klima", lock: "Schl\xF6sser", media_player: "Medienplayer", scene: "Szenen", script: "Skripte", vacuum: "Saugroboter", input_boolean: "Hilfsschalter", water_heater: "Warmwasser", humidifier: "Luftbefeuchter", group: "Gruppen" },
    ro_domains: { sensor: "Sensoren", binary_sensor: "Bin\xE4rsensoren", automation: "Automationen", button: "Tasten", input_button: "Eingabetasten", alert: "Alarme", camera: "Kameras" },
    empty: "Keine Entit\xE4t passt zum Filter",
    copied: "Kopiert",
    link_help: "Verkn\xFCpfungshilfe",
    copy: "Kopieren",
    gen_token: "Verkn\xFCpfungstoken erzeugen",
    generating: "Erzeuge\u2026",
    link_title: "Dieses Home Assistant mit Alexa verkn\xFCpfen",
    link_step1: "Aktiviere in der Alexa-App den Skill \xABHassDNS Alexa\xBB und melde dich an.",
    link_step2_pre: "\xD6ffne",
    link_step2_post: "und f\xFCge diese Daten ein:",
    token_created: "Verkn\xFCpfungstoken erzeugt",
    edit_alias: "Alexa-Namen bearbeiten",
    alias_title: "Name f\xFCr Alexa",
    alias_hint: 'Das ist der Name, auf den Alexa h\xF6rt. Kurz und gut sprechbar funktioniert am besten. Leer lassen, um den Entit\xE4tsnamen zu nutzen. Sage danach "Alexa, entdecke Ger\xE4te", um ihn zu \xFCbernehmen.',
    alias_save: "Speichern",
    alias_cancel: "Abbrechen",
    alias_saved: 'Gespeichert \u2014 sage "Alexa, entdecke Ger\xE4te", um ihn zu \xFCbernehmen',
    del_entity: "Entit\xE4t aus Home Assistant l\xF6schen",
    del_title: "Entit\xE4t l\xF6schen",
    del_body_dead: (n5) => `\u201E${n5}" geh\xF6rt zu einer Integration, die in deinem System nicht mehr geladen ist \u2014 solange das so ist, kann sie nicht zur\xFCckkehren. L\xF6schen ist sichere Bereinigung.`,
    del_body_dormant: (n5) => `\u201E${n5}" wird gerade von keiner Integration erstellt. Wenn sie ein historischer Rest ist (Ger\xE4t nicht mehr vorhanden, altes Duplikat, gel\xF6schter Helfer), ist L\xF6schen Bereinigung. Ist sie aber nur ausgeschaltet oder ohne Reichweite, erscheint sie bei der R\xFCckkehr werkseitig neu \u2014 ohne deinen Namen, Bereich oder Verlauf. Nur l\xF6schen, wenn du sicher bist, dass es sie nicht mehr gibt.`,
    del_body_unavailable: (n5) => `\u201E${n5}" geh\xF6rt zu einem Ger\xE4t, das existiert, aber gerade nicht antwortet. Beim L\xF6schen wird die Entit\xE4t bei der R\xFCckkehr des Ger\xE4ts neu erstellt \u2014 ohne deinen Namen, Bereich oder Verlauf. Nur l\xF6schen, wenn das Ger\xE4t endg\xFCltig weg ist.`,
    del_body_disabled: (n5) => `\u201E${n5}" ist deaktiviert. Beim L\xF6schen kann die Entit\xE4t aktiviert und ohne deine Konfiguration wiederkehren, falls das Ger\xE4t noch existiert.`,
    del_confirm: "Endg\xFCltig l\xF6schen",
    del_done: "Entit\xE4t aus Home Assistant gel\xF6scht",
    tip_blocked_active: "Nur nicht verf\xFCgbare oder veraltete Entit\xE4ten k\xF6nnen gel\xF6scht werden",
    tip_blocked_noreg: "Kein Registereintrag \u2014 wird \xFCber YAML oder die Integration verwaltet",
    cls_dead: "tot",
    cls_dormant: "ruhend",
    cls_unavailable: "nicht verf\xFCgbar",
    cls_disabled: "deaktiviert"
  },
  fr: {
    of_exposed: (x2, y2) => `${x2} entit\xE9s expos\xE9es sur ${y2}`,
    search: "Rechercher par nom ou entit\xE9",
    all: "Toutes",
    no_area: "Sans zone",
    readonly_note: "Lecture seule \u2014 utiles pour les routines Alexa, non pilotables \xE0 la voix",
    voice_domains: { light: "Lumi\xE8res", switch: "Interrupteurs", fan: "Ventilateurs", cover: "Volets", climate: "Climat", lock: "Serrures", media_player: "M\xE9dias", scene: "Sc\xE8nes", script: "Scripts", vacuum: "Aspirateurs", input_boolean: "Interrupteurs virtuels", water_heater: "Chauffe-eau", humidifier: "Humidificateurs", group: "Groupes" },
    ro_domains: { sensor: "Capteurs", binary_sensor: "Capteurs binaires", automation: "Automatisations", button: "Boutons", input_button: "Boutons virtuels", alert: "Alertes", camera: "Cam\xE9ras" },
    empty: "Aucune entit\xE9 ne correspond au filtre",
    copied: "Copi\xE9",
    link_help: "Aide \xE0 la liaison",
    copy: "Copier",
    gen_token: "G\xE9n\xE9rer le token de liaison",
    generating: "G\xE9n\xE9ration\u2026",
    link_title: "Lier ce Home Assistant \xE0 Alexa",
    link_step1: "Dans l'app Alexa, active la skill \xABHassDNS Alexa\xBB et connecte-toi.",
    link_step2_pre: "Ouvre",
    link_step2_post: "et colle ces donn\xE9es :",
    token_created: "Token de liaison cr\xE9\xE9",
    edit_alias: "Modifier le nom pour Alexa",
    alias_title: "Nom pour Alexa",
    alias_hint: "C'est le nom qu'Alexa \xE9coutera. Court et facile \xE0 dire, c'est mieux. Laisse vide pour utiliser le nom de l'entit\xE9. Dis ensuite \xAB Alexa, d\xE9couvre mes appareils \xBB pour l'appliquer.",
    alias_save: "Enregistrer",
    alias_cancel: "Annuler",
    alias_saved: "Enregistr\xE9 \u2014 dis \xAB Alexa, d\xE9couvre mes appareils \xBB pour l'appliquer",
    del_entity: "Supprimer l'entit\xE9 de Home Assistant",
    del_title: "Supprimer l'entit\xE9",
    del_body_dead: (n5) => `\xAB ${n5} \xBB appartient \xE0 une int\xE9gration qui n'est plus charg\xE9e dans ton syst\xE8me \u2014 tant que c'est le cas, elle ne peut pas revenir. La supprimer est un nettoyage s\xFBr.`,
    del_body_dormant: (n5) => `\xAB ${n5} \xBB n'est cr\xE9\xE9e par aucune int\xE9gration actuellement. Si c'est un reste historique (appareil que tu n'as plus, vieux doublon, helper supprim\xE9), la supprimer est un nettoyage. Mais si c'est un appareil simplement \xE9teint ou hors de port\xE9e, il r\xE9appara\xEEtra \xE0 z\xE9ro en revenant \u2014 sans ton nom, ta zone ni l'historique. Ne supprime que quand tu es s\xFBr qu'elle n'existe plus.`,
    del_body_unavailable: (n5) => `\xAB ${n5} \xBB appartient \xE0 un appareil qui existe mais ne r\xE9pond pas actuellement. Si tu la supprimes, l'entit\xE9 sera recr\xE9\xE9e \xE0 z\xE9ro au retour de l'appareil \u2014 sans ton nom, ta zone ni l'historique. Ne supprime que si l'appareil est parti pour de bon.`,
    del_body_disabled: (n5) => `\xAB ${n5} \xBB est d\xE9sactiv\xE9e. Si tu la supprimes et que l'appareil existe encore, l'entit\xE9 peut revenir activ\xE9e et sans ta configuration.`,
    del_confirm: "Supprimer d\xE9finitivement",
    del_done: "Entit\xE9 supprim\xE9e de Home Assistant",
    tip_blocked_active: "Seules les entit\xE9s indisponibles ou obsol\xE8tes peuvent \xEAtre supprim\xE9es",
    tip_blocked_noreg: "Pas d'entr\xE9e au registre \u2014 g\xE9r\xE9e par YAML ou son int\xE9gration",
    cls_dead: "morte",
    cls_dormant: "en attente",
    cls_unavailable: "indisponible",
    cls_disabled: "d\xE9sactiv\xE9e"
  },
  it: {
    of_exposed: (x2, y2) => `${x2} di ${y2} entit\xE0 esposte`,
    search: "Cerca per nome o entit\xE0",
    all: "Tutte",
    no_area: "Senza area",
    readonly_note: "Sola lettura \u2014 utili per le routine Alexa, non controllabili a voce",
    voice_domains: { light: "Luci", switch: "Interruttori", fan: "Ventilatori", cover: "Tapparelle", climate: "Clima", lock: "Serrature", media_player: "Media player", scene: "Scene", script: "Script", vacuum: "Aspirapolvere", input_boolean: "Interruttori virtuali", water_heater: "Scaldabagni", humidifier: "Umidificatori", group: "Gruppi" },
    ro_domains: { sensor: "Sensori", binary_sensor: "Sensori binari", automation: "Automazioni", button: "Pulsanti", input_button: "Pulsanti virtuali", alert: "Avvisi", camera: "Videocamere" },
    empty: "Nessuna entit\xE0 corrisponde al filtro",
    copied: "Copiato",
    link_help: "Aiuto collegamento",
    copy: "Copia",
    gen_token: "Genera token di collegamento",
    generating: "Generazione\u2026",
    link_title: "Collega questo Home Assistant ad Alexa",
    link_step1: "Nell'app Alexa, attiva la skill \xABHassDNS Alexa\xBB e accedi.",
    link_step2_pre: "Apri",
    link_step2_post: "e incolla questi dati:",
    token_created: "Token di collegamento creato",
    edit_alias: "Modifica nome per Alexa",
    alias_title: "Nome per Alexa",
    alias_hint: "\xC8 il nome che Alexa ascolter\xE0. Corto e facile da dire funziona meglio. Lascialo vuoto per usare il nome dell'entit\xE0. Poi di' \xABAlexa, rileva dispositivi\xBB per applicarlo.",
    alias_save: "Salva",
    alias_cancel: "Annulla",
    alias_saved: "Salvato \u2014 di' \xABAlexa, rileva dispositivi\xBB per applicarlo",
    del_entity: "Elimina entit\xE0 da Home Assistant",
    del_title: "Elimina entit\xE0",
    del_body_dead: (n5) => `\xAB${n5}\xBB appartiene a un'integrazione non pi\xF9 caricata nel tuo sistema \u2014 finch\xE9 \xE8 cos\xEC, non pu\xF2 tornare. Eliminarla \xE8 pulizia sicura.`,
    del_body_dormant: (n5) => `\xAB${n5}\xBB non \xE8 creata da nessuna integrazione in questo momento. Se \xE8 un residuo storico (dispositivo che non hai pi\xF9, vecchio duplicato, helper eliminato), eliminarla \xE8 pulizia. Ma se \xE8 un dispositivo semplicemente spento o fuori copertura, al ritorno riapparir\xE0 di fabbrica \u2014 senza nome, area n\xE9 storico. Eliminala solo quando sei sicuro che non esista pi\xF9.`,
    del_body_unavailable: (n5) => `\xAB${n5}\xBB appartiene a un dispositivo che esiste ma ora non risponde. Se la elimini, quando torner\xE0 l'entit\xE0 verr\xE0 ricreata da zero \u2014 senza nome, area n\xE9 storico. Eliminala solo se il dispositivo se n'\xE8 andato per sempre.`,
    del_body_disabled: (n5) => `\xAB${n5}\xBB \xE8 disabilitata. Se la elimini e il dispositivo esiste ancora, l'entit\xE0 pu\xF2 tornare abilitata e senza la tua configurazione.`,
    del_confirm: "Elimina definitivamente",
    del_done: "Entit\xE0 eliminata da Home Assistant",
    tip_blocked_active: "Si possono eliminare solo entit\xE0 non disponibili o obsolete",
    tip_blocked_noreg: "Nessuna voce nel registro \u2014 gestita da YAML o dalla sua integrazione",
    cls_dead: "morta",
    cls_dormant: "in attesa",
    cls_unavailable: "non disponibile",
    cls_disabled: "disabilitata"
  },
  pt: {
    of_exposed: (x2, y2) => `${x2} de ${y2} entidades expostas`,
    search: "Procurar por nome ou entidade",
    all: "Todas",
    no_area: "Sem \xE1rea",
    readonly_note: "S\xF3 leitura \u2014 \xFAteis para rotinas Alexa, n\xE3o control\xE1veis por voz",
    voice_domains: { light: "Luzes", switch: "Interruptores", fan: "Ventoinhas", cover: "Estores", climate: "Clima", lock: "Fechaduras", media_player: "Media players", scene: "Cenas", script: "Scripts", vacuum: "Aspiradores", input_boolean: "Interruptores virtuais", water_heater: "Termoacumuladores", humidifier: "Humidificadores", group: "Grupos" },
    ro_domains: { sensor: "Sensores", binary_sensor: "Sensores bin\xE1rios", automation: "Automa\xE7\xF5es", button: "Bot\xF5es", input_button: "Bot\xF5es virtuais", alert: "Alertas", camera: "C\xE2maras" },
    empty: "Nenhuma entidade corresponde ao filtro",
    copied: "Copiado",
    link_help: "Ajuda de liga\xE7\xE3o",
    copy: "Copiar",
    gen_token: "Gerar token de liga\xE7\xE3o",
    generating: "A gerar\u2026",
    link_title: "Ligar este Home Assistant \xE0 Alexa",
    link_step1: "Na app Alexa, ativa a skill \xABHassDNS Alexa\xBB e inicia sess\xE3o.",
    link_step2_pre: "Abre",
    link_step2_post: "e cola estes dados:",
    token_created: "Token de liga\xE7\xE3o criado",
    edit_alias: "Editar nome para o Alexa",
    alias_title: "Nome para o Alexa",
    alias_hint: "\xC9 o nome que o Alexa vai ouvir. Curto e f\xE1cil de dizer funciona melhor. Deixa vazio para usar o nome da entidade. Depois diz \xABAlexa, descobre dispositivos\xBB para aplicar.",
    alias_save: "Guardar",
    alias_cancel: "Cancelar",
    alias_saved: "Guardado \u2014 diz \xABAlexa, descobre dispositivos\xBB para aplicar",
    del_entity: "Eliminar entidade do Home Assistant",
    del_title: "Eliminar entidade",
    del_body_dead: (n5) => `\xAB${n5}\xBB pertence a uma integra\xE7\xE3o que j\xE1 n\xE3o est\xE1 carregada no teu sistema \u2014 enquanto for assim, \xE9 imposs\xEDvel que volte. Eliminar \xE9 limpeza segura.`,
    del_body_dormant: (n5) => `\xAB${n5}\xBB n\xE3o est\xE1 a ser criada por nenhuma integra\xE7\xE3o neste momento. Se for um resto hist\xF3rico (dispositivo que j\xE1 n\xE3o tens, duplicado velho, helper eliminado), eliminar \xE9 limpeza. Mas se for um dispositivo simplesmente desligado ou sem cobertura, ao voltar reaparecer\xE1 de f\xE1brica \u2014 sem o teu nome, \xE1rea nem hist\xF3rico. Elimina s\xF3 quando tiveres a certeza de que j\xE1 n\xE3o existe.`,
    del_body_unavailable: (n5) => `\xAB${n5}\xBB pertence a um dispositivo que existe mas n\xE3o responde agora. Se a eliminares, quando voltar a entidade ser\xE1 recriada de f\xE1brica \u2014 sem o teu nome, \xE1rea nem hist\xF3rico. Elimina s\xF3 se o dispositivo se foi para sempre.`,
    del_body_disabled: (n5) => `\xAB${n5}\xBB est\xE1 desativada. Se a eliminares e o dispositivo ainda existir, a entidade pode voltar ativada e sem a tua configura\xE7\xE3o.`,
    del_confirm: "Eliminar definitivamente",
    del_done: "Entidade eliminada do Home Assistant",
    tip_blocked_active: "S\xF3 se podem eliminar entidades indispon\xEDveis ou obsoletas",
    tip_blocked_noreg: "Sem entrada no registo \u2014 gerida por YAML ou pela sua integra\xE7\xE3o",
    cls_dead: "morta",
    cls_dormant: "em espera",
    cls_unavailable: "indispon\xEDvel",
    cls_disabled: "desativada"
  }
};
var HassdnsAlexaPanel = class extends s4 {
  static properties = {
    hass: { attribute: false },
    narrow: { type: Boolean },
    _entities: { state: true },
    _link: { state: true },
    _q: { state: true },
    _area: { state: true },
    _showHelp: { state: true },
    _openRO: { state: true },
    _busy: { state: true },
    _editing: { state: true },
    _editValue: { state: true },
    _deleting: { state: true },
    _delBusy: { state: true }
  };
  constructor() {
    super();
    this._entities = [];
    this._link = null;
    this._q = "";
    this._area = "";
    this._showHelp = false;
    this._openRO = {};
    this._editing = null;
    this._editValue = "";
    this._deleting = null;
    this._delBusy = false;
  }
  get _t() {
    const lang = (this.hass && this.hass.language || "en").slice(0, 2);
    return I18N[lang] || I18N.en;
  }
  connectedCallback() {
    super.connectedCallback();
    this._load();
  }
  async _load() {
    const [ents, link] = await Promise.all([
      this.hass.callWS({ type: `${WS}/entities` }),
      this.hass.callWS({ type: `${WS}/link` })
    ]);
    this._entities = ents.entities;
    this._link = link;
  }
  async _toggle(e4) {
    const entity_id = e4.currentTarget.dataset.eid;
    const ent = this._entities.find((x2) => x2.entity_id === entity_id);
    if (!ent) return;
    if (["dead", "dormant", "disabled"].includes(ent.cls)) return;
    const expose = !ent.exposed;
    try {
      await this.hass.callWS({ type: `${WS}/set_expose`, entity_id, expose });
      ent.exposed = expose;
      this.requestUpdate();
    } catch (err) {
      this._toast(err.message || err.code || "Error");
    }
  }
  async _genToken() {
    this._busy = true;
    try {
      const res = await this.hass.callWS({ type: `${WS}/generate_token` });
      const token = res.token ?? res;
      this._link = { ...this._link, link_token: token };
      this._toast(this._t.token_created);
    } catch (err) {
      this._toast(err.message || err.code || "Token error");
    }
    this._busy = false;
  }
  _copy(e4) {
    navigator.clipboard.writeText(e4.currentTarget.dataset.text);
    this._toast(this._t.copied);
  }
  _openEdit(e4) {
    e4.stopPropagation();
    const entity_id = e4.currentTarget.dataset.eid;
    const ent = this._entities.find((x2) => x2.entity_id === entity_id);
    if (!ent) return;
    this._editing = entity_id;
    this._editValue = ent.alexa_name || "";
    this.updateComplete.then(() => {
      const inp = this.shadowRoot.querySelector(".aminp");
      if (inp) inp.focus();
    });
  }
  _closeEdit() {
    this._editing = null;
  }
  _editKey(e4) {
    if (e4.key === "Enter") this._saveAlias();
    if (e4.key === "Escape") this._closeEdit();
  }
  async _saveAlias() {
    const entity_id = this._editing;
    if (!entity_id) return;
    const ent = this._entities.find((x2) => x2.entity_id === entity_id);
    const name = this._editValue.trim();
    try {
      await this.hass.callWS({ type: `${WS}/set_entity_config`, entity_id, name });
      if (ent) ent.alexa_name = name;
      this._editing = null;
      this._toast(this._t.alias_saved);
      this.requestUpdate();
    } catch (err) {
      this._toast(err.message || err.code || "Error");
    }
  }
  _toast(text) {
    const el = this.shadowRoot.querySelector(".toast");
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(this._tt);
    this._tt = setTimeout(() => el.classList.remove("show"), 2200);
  }
  _openDelete(e4) {
    e4.stopPropagation();
    const entity_id = e4.currentTarget.dataset.eid;
    if (!this._entities.some((x2) => x2.entity_id === entity_id)) return;
    this._deleting = entity_id;
  }
  _closeDelete() {
    if (this._delBusy) return;
    this._deleting = null;
  }
  async _confirmDelete() {
    const entity_id = this._deleting;
    if (!entity_id || this._delBusy) return;
    this._delBusy = true;
    try {
      await this.hass.callWS({ type: `${WS}/delete_entity`, entity_id });
      this._entities = this._entities.filter((x2) => x2.entity_id !== entity_id);
      this._deleting = null;
      this._toast(this._t.del_done);
    } catch (err) {
      this._toast(err.message || err.code || "Error");
    }
    this._delBusy = false;
  }
  get _visible() {
    const q = this._q.toLowerCase().trim();
    return this._entities.filter((e4) => {
      if (this._area === "__none__") {
        if ((e4.area || "") !== "") return false;
      } else if (this._area && (e4.area || "") !== this._area) return false;
      if (q && !e4.name.toLowerCase().includes(q) && !e4.entity_id.includes(q)) return false;
      return true;
    });
  }
  get _noAreaCount() {
    return this._entities.filter((e4) => !(e4.area || "")).length;
  }
  get _areas() {
    const set = /* @__PURE__ */ new Map();
    for (const e4 of this._entities) {
      const a3 = e4.area || "";
      if (a3) set.set(a3, (set.get(a3) || 0) + 1);
    }
    return [...set.entries()].sort((a3, b2) => b2[1] - a3[1]);
  }
  _groups(list, domains) {
    const groups = /* @__PURE__ */ new Map();
    for (const e4 of list) {
      if (!domains.includes(e4.domain)) continue;
      if (!groups.has(e4.domain)) groups.set(e4.domain, []);
      groups.get(e4.domain).push(e4);
    }
    for (const ents of groups.values()) {
      ents.sort((a3, b2) => a3.name.localeCompare(b2.name));
    }
    return [...groups.entries()].sort(
      (a3, b2) => DOMAIN_ORDER.indexOf(a3[0]) - DOMAIN_ORDER.indexOf(b2[0])
    );
  }
  _renderCard(e4, readonly) {
    const t3 = this._t;
    const ghost = ["dead", "dormant", "disabled"].includes(e4.cls);
    const deletable = ["dead", "dormant", "unavailable", "disabled"].includes(e4.cls);
    const delTip = deletable ? t3.del_entity : e4.cls === "no_registry" ? t3.tip_blocked_noreg : t3.tip_blocked_active;
    const chip = e4.cls === "dead" ? t3.cls_dead : e4.cls === "dormant" ? t3.cls_dormant : e4.cls === "unavailable" ? t3.cls_unavailable : e4.cls === "disabled" ? t3.cls_disabled : "";
    return x`
      <div class="entw">
        <button class="ent ${e4.exposed ? "on" : ""} ${readonly ? "ro" : ""} ${ghost ? "ghost" : ""}"
          data-eid=${e4.entity_id}
          @click=${this._toggle} title=${e4.entity_id}>
          <ha-icon icon=${e4.icon || DOMAIN_ICONS[e4.domain] || "mdi:eye"}></ha-icon>
          <span class="n">${e4.name}</span>
          <span class="d">${e4.area || this._t.no_area}</span>
          ${chip ? x`<span class="st ${e4.cls}">${chip}</span>` : ""}
          ${e4.alexa_name ? x`<span class="an">${e4.alexa_name}</span>` : ""}
          ${!ghost ? x`<span class="sw ${e4.exposed ? "on" : ""}"></span>` : ""}
        </button>
        ${!readonly && !ghost ? x`
          <button class="ed" data-eid=${e4.entity_id} title=${t3.edit_alias}
            @click=${this._openEdit}>
            <ha-icon icon="mdi:pencil"></ha-icon>
          </button>` : ""}
        <button class="del ${deletable ? "" : "dis"}" data-eid=${e4.entity_id}
          title=${delTip}
          @click=${deletable ? this._openDelete : (ev) => ev.stopPropagation()}>
          <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>
      </div>`;
  }
  render() {
    const t3 = this._t;
    const exposed = this._entities.filter((e4) => e4.exposed).length;
    const vis = this._visible;
    const voiceGroups = this._groups(vis, VOICE_DOMAINS);
    const roGroups = this._groups(vis, READONLY_DOMAINS);
    const searching = this._q.trim() !== "" || this._area !== "";
    return x`
      <div class="page">
        <header>
          <img class="brand-logo" src="/api/hassdns_alexa/static/logo.png" alt="HassDNS" />
          <div class="h-text">
            <h1>HassDNS Alexa</h1>
            <p class="sub">${t3.of_exposed(exposed, this._entities.length)}</p>
          </div>
          <div class="searchbox">
            <ha-icon icon="mdi:magnify"></ha-icon>
            <input class="search" type="text" .value=${this._q}
              placeholder=${t3.search}
              @input=${(e4) => this._q = e4.target.value} />
          </div>
          <button class="ibtn help" title=${t3.link_help}
            @click=${() => this._showHelp = !this._showHelp}>
            <ha-icon icon="mdi:link-variant"></ha-icon>
          </button>
        </header>

        ${this._areas.length || this._noAreaCount ? x`
          <div class="chips">
            <button class="chip ${this._area === "" ? "sel" : ""}"
              @click=${() => this._area = ""}>${t3.all}</button>
            ${this._areas.map(([a3, n5]) => x`
              <button class="chip ${this._area === a3 ? "sel" : ""}"
                @click=${() => this._area = this._area === a3 ? "" : a3}>${a3} <span>${n5}</span></button>`)}
            ${this._noAreaCount ? x`
              <button class="chip ${this._area === "__none__" ? "sel" : ""}"
                @click=${() => this._area = this._area === "__none__" ? "" : "__none__"}>${t3.no_area} <span>${this._noAreaCount}</span></button>` : ""}
          </div>` : ""}

        ${this._showHelp && this._link ? x`<div class="linkbox card">
              <h2>${t3.link_title}</h2>
              <ol>
                <li>${t3.link_step1}</li>
                <li>${t3.link_step2_pre} <a href="${this._link.cloud_url}" target="_blank">${this._link.cloud_url}</a>
                    ${t3.link_step2_post}</li>
              </ol>
              <div class="row">
                <span class="lbl">URL</span>
                <code>${this._link.ha_url}</code>
                <button class="ibtn" title=${t3.copy}
                  data-text=${this._link.ha_url} @click=${this._copy}>
                  <ha-icon icon="mdi:content-copy"></ha-icon>
                </button>
              </div>
              ${this._link.link_token ? x`<div class="row">
                    <span class="lbl">Token</span>
                    <code class="tok">${this._link.link_token}</code>
                    <button class="ibtn" title=${t3.copy}
                      data-text=${this._link.link_token} @click=${this._copy}>
                      <ha-icon icon="mdi:content-copy"></ha-icon>
                    </button>
                  </div>` : x`<button class="gen" ?disabled=${this._busy}
                    @click=${this._genToken}>${this._busy ? t3.generating : t3.gen_token}</button>`}
            </div>` : ""}

        ${voiceGroups.map(
      ([domain, ents]) => x`
            <section>
              <h3>${t3.voice_domains[domain] || domain} <span>${ents.length}</span></h3>
              <div class="grid">${ents.map((e4) => this._renderCard(e4, false))}</div>
            </section>`
    )}

        ${roGroups.map(
      ([domain, ents]) => {
        const open = searching || this._openRO[domain];
        return x`
            <section class="rosec">
              <h3 class="roh" @click=${() => this._openRO = { ...this._openRO, [domain]: !open }}>
                <ha-icon icon=${open ? "mdi:chevron-down" : "mdi:chevron-right"}></ha-icon>
                ${t3.ro_domains[domain] || domain} <span>${ents.length}</span>
                <em>${t3.readonly_note}</em>
              </h3>
              ${open ? x`<div class="grid">${ents.map((e4) => this._renderCard(e4, true))}</div>` : ""}
            </section>`;
      }
    )}

        ${!voiceGroups.length && !roGroups.length ? x`<p class="empty">${t3.empty}</p>` : ""}

        ${this._editing ? x`
          <div class="mback" @click=${this._closeEdit}>
            <div class="modal" @click=${(e4) => e4.stopPropagation()}>
              <h2>${t3.alias_title}</h2>
              ${(() => {
      const ent = this._entities.find((x2) => x2.entity_id === this._editing);
      return x`<input class="aminp" type="text" .value=${this._editValue}
                  placeholder=${ent ? ent.name : ""}
                  @input=${(e4) => this._editValue = e4.target.value}
                  @keydown=${this._editKey} />`;
    })()}
              <p class="ahint">${t3.alias_hint}</p>
              <div class="mrow">
                <button class="mcancel" @click=${this._closeEdit}>${t3.alias_cancel}</button>
                <button class="msave" @click=${this._saveAlias}>${t3.alias_save}</button>
              </div>
            </div>
          </div>` : ""}

        ${this._deleting ? x`
          <div class="mback" @click=${this._closeDelete}>
            <div class="modal" @click=${(e4) => e4.stopPropagation()}>
              <h2>${t3.del_title}</h2>
              ${(() => {
      const ent = this._entities.find((x2) => x2.entity_id === this._deleting);
      if (!ent) return "";
      const body = ent.cls === "dead" ? t3.del_body_dead : ent.cls === "dormant" ? t3.del_body_dormant : ent.cls === "disabled" ? t3.del_body_disabled : t3.del_body_unavailable;
      return x`<p class="dbody ${ent.cls === "dead" ? "" : "warn"}">${body(ent.name)}</p>`;
    })()}
              <div class="mrow">
                <button class="mcancel" @click=${this._closeDelete}>${t3.alias_cancel}</button>
                <button class="mdel" ?disabled=${this._delBusy}
                  @click=${this._confirmDelete}>${t3.del_confirm}</button>
              </div>
            </div>
          </div>` : ""}

        <div class="toast"></div>
      </div>
    `;
  }
  static styles = i`
    :host { display: block; height: 100%; overflow-y: auto;
      background: var(--primary-background-color); color: var(--primary-text-color); }
    .page { max-width: 1100px; margin: 0 auto; padding: 16px 20px 80px; }
    header { display: flex; align-items: center; gap: 14px; padding: 6px 0 14px; flex-wrap: wrap; }
    .brand-logo { width: 40px; height: 40px; border-radius: 9px; flex: none; }
    .h-text { flex: 1; min-width: 150px; }
    h1 { font-size: 22px; font-weight: 600; margin: 0; }
    .sub { color: var(--secondary-text-color); font-size: 13px; margin: 2px 0 0; }
    .searchbox { display: flex; align-items: center; gap: 8px; width: 300px; max-width: 100%;
      background: var(--card-background-color); border: 1px solid var(--divider-color);
      border-radius: 10px; padding: 0 12px; height: 40px; box-sizing: border-box; }
    .searchbox:focus-within { border-color: var(--primary-color); }
    .searchbox ha-icon { --mdc-icon-size: 18px; color: var(--secondary-text-color); flex: none; }
    .search { flex: 1; min-width: 0; border: none; outline: none; background: transparent;
      color: var(--primary-text-color); font-size: 14px; font-family: inherit; height: 100%; }
    .search::placeholder { color: var(--secondary-text-color); opacity: .8; }
    .ibtn { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px;
      border: none; border-radius: 50%; background: transparent; cursor: pointer; padding: 0;
      color: var(--secondary-text-color); flex: none; }
    .ibtn:hover { background: var(--divider-color); color: var(--primary-color); }
    .ibtn ha-icon { --mdc-icon-size: 20px; }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; padding: 2px 0 16px; }
    .chip { border: 1px solid var(--divider-color); background: var(--card-background-color);
      color: var(--primary-text-color); border-radius: 999px; padding: 6px 13px; font-size: 13px;
      cursor: pointer; font-family: inherit; }
    .chip span { color: var(--secondary-text-color); font-size: 11px; margin-left: 3px; }
    .chip.sel { background: var(--primary-color); color: var(--text-primary-color, #fff); border-color: var(--primary-color); }
    .chip.sel span { color: inherit; opacity: .75; }
    section { margin-bottom: 22px; }
    h3 { font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: .6px;
      color: var(--secondary-text-color); margin: 0 0 10px; display: flex; align-items: center; gap: 7px; }
    h3 span { background: var(--divider-color); border-radius: 8px; padding: 1px 7px; font-size: 11px; }
    h3 em { font-style: normal; text-transform: none; letter-spacing: 0; font-weight: 400; font-size: 12px; opacity: .85; }
    .roh { cursor: pointer; user-select: none; }
    .roh ha-icon { --mdc-icon-size: 18px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(215px, 1fr)); gap: 10px; }
    .ent { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 5px;
      text-align: left; padding: 13px 14px 12px; border-radius: 12px; cursor: pointer; font-family: inherit;
      border: 1px solid var(--divider-color); background: var(--card-background-color);
      color: var(--primary-text-color); }
    .ent:hover { border-color: var(--primary-color); }
    .ent.on { border-color: var(--primary-color); box-shadow: inset 0 0 0 1px var(--primary-color); }
    .ent ha-icon { --mdc-icon-size: 21px; color: var(--secondary-text-color); }
    .ent.on ha-icon { color: var(--primary-color); }
    .ent.ro { opacity: .8; }
    .n { font-size: 14px; font-weight: 500; line-height: 1.25; overflow: hidden; display: -webkit-box;
      -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
    .d { font-size: 11.5px; color: var(--secondary-text-color); }
    .sw { position: absolute; top: 11px; right: 11px; width: 26px; height: 15px; border-radius: 999px;
      background: var(--divider-color); transition: background .15s; }
    .sw::after { content: ""; position: absolute; top: 2px; left: 2px; width: 11px; height: 11px;
      border-radius: 50%; background: var(--card-background-color); transition: transform .15s; }
    .sw.on { background: var(--primary-color); }
    .sw.on::after { transform: translateX(11px); }
    .entw { position: relative; display: flex; }
    .entw .ent { flex: 1; width: 100%; }
    .ed { position: absolute; bottom: 6px; right: 6px; width: 24px; height: 24px; border: none;
      border-radius: 50%; background: transparent; cursor: pointer; padding: 0; opacity: .38;
      color: var(--secondary-text-color); display: inline-flex; align-items: center; justify-content: center; }
    .ed:hover { opacity: 1; background: var(--divider-color); color: var(--primary-color); }
    .ed ha-icon { --mdc-icon-size: 13px; }
    .an { font-size: 11px; color: var(--primary-color); font-weight: 500; opacity: .9;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%; }
    .ent.ghost { opacity: .55; cursor: default; }
    .ent.ghost:hover { border-color: var(--divider-color); }
    .st { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: .4px;
      border-radius: 6px; padding: 1px 7px; background: var(--divider-color);
      color: var(--secondary-text-color); }
    .st.unavailable { color: var(--warning-color, #b26a00); }
    .del { position: absolute; bottom: 6px; right: 32px; width: 24px; height: 24px; border: none;
      border-radius: 50%; background: transparent; cursor: pointer; padding: 0; opacity: .38;
      color: var(--secondary-text-color); display: inline-flex; align-items: center; justify-content: center; }
    .del:hover { opacity: 1; background: var(--divider-color); color: var(--error-color, #db4437); }
    .del.dis { opacity: .13; cursor: not-allowed; }
    .del.dis:hover { background: transparent; color: var(--secondary-text-color); }
    .del ha-icon { --mdc-icon-size: 13px; }
    .dbody { font-size: 13.5px; line-height: 1.55; margin: 0 0 16px; color: var(--primary-text-color); }
    .dbody.warn { color: var(--warning-color, #b26a00); }
    .mdel { border: none; border-radius: 9px; padding: 9px 18px; font-size: 14px;
      cursor: pointer; font-family: inherit;
      background: var(--error-color, #db4437); color: #fff; }
    .mdel:disabled { opacity: .5; cursor: default; }
    .mback { position: fixed; inset: 0; background: rgba(0,0,0,.5); z-index: 20;
      display: flex; align-items: center; justify-content: center; padding: 20px; }
    .modal { background: var(--card-background-color); border: 1px solid var(--divider-color);
      border-radius: 14px; padding: 22px 22px 18px; width: 420px; max-width: 100%;
      box-shadow: 0 8px 30px rgba(0,0,0,.35); }
    .modal h2 { font-size: 17px; font-weight: 600; margin: 0 0 14px; }
    .aminp { width: 100%; box-sizing: border-box; border: 1px solid var(--divider-color);
      border-radius: 10px; background: var(--secondary-background-color, rgba(0,0,0,.1));
      color: var(--primary-text-color); font-size: 15px; font-family: inherit;
      padding: 11px 13px; outline: none; }
    .aminp:focus { border-color: var(--primary-color); }
    .ahint { font-size: 12.5px; color: var(--secondary-text-color); line-height: 1.5; margin: 12px 0 16px; }
    .mrow { display: flex; justify-content: flex-end; gap: 10px; }
    .msave, .mcancel { border: none; border-radius: 9px; padding: 9px 18px; font-size: 14px;
      cursor: pointer; font-family: inherit; }
    .msave { background: var(--primary-color); color: var(--text-primary-color, #fff); }
    .mcancel { background: transparent; color: var(--secondary-text-color);
      border: 1px solid var(--divider-color); }
    .mcancel:hover { color: var(--primary-text-color); }
    .empty { color: var(--secondary-text-color); text-align: center; padding: 40px 0; }
    .linkbox { border: 1px solid var(--divider-color); border-radius: 12px; padding: 16px 18px;
      margin-bottom: 20px; background: var(--card-background-color); }
    .linkbox h2 { font-size: 16px; margin: 0 0 8px; }
    .linkbox ol { margin: 0 0 10px 18px; color: var(--secondary-text-color); font-size: 14px; }
    .linkbox .row { display: flex; align-items: center; gap: 10px; margin-top: 8px; }
    .linkbox .lbl { font-size: 12px; color: var(--secondary-text-color); width: 44px; flex: none; }
    .linkbox code { flex: 1; font-size: 12px; background: var(--secondary-background-color, rgba(0,0,0,.12));
      padding: 7px 10px; border-radius: 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .gen { margin-top: 10px; border: none; border-radius: 9px; padding: 10px 18px; font-size: 14px;
      background: var(--primary-color); color: var(--text-primary-color, #fff); cursor: pointer; font-family: inherit; }
    .gen:disabled { opacity: .5; }
    .toast { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%) translateY(80px);
      background: var(--card-background-color); color: var(--primary-text-color);
      border: 1px solid var(--divider-color); border-radius: 10px; padding: 10px 18px; font-size: 14px;
      opacity: 0; transition: all .25s; pointer-events: none; z-index: 10; }
    .toast.show { transform: translateX(-50%) translateY(0); opacity: 1; }
    @media (max-width: 640px) { .searchbox { width: 100%; } .grid { grid-template-columns: 1fr 1fr; } }
  `;
};
customElements.define("hassdns-alexa-panel", HassdnsAlexaPanel);
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
