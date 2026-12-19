/*! state-time-card 2.0.0 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i5 = decorators.length - 1, decorator; i5 >= 0; i5--)
    if (decorator = decorators[i5])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t4, e5, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t4, this.t = e5;
  }
  get styleSheet() {
    let t4 = this.o;
    const s4 = this.t;
    if (e && void 0 === t4) {
      const e5 = void 0 !== s4 && 1 === s4.length;
      e5 && (t4 = o.get(s4)), void 0 === t4 && ((this.o = t4 = new CSSStyleSheet()).replaceSync(this.cssText), e5 && o.set(s4, t4));
    }
    return t4;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t4) => new n("string" == typeof t4 ? t4 : t4 + "", void 0, s);
var i = (t4, ...e5) => {
  const o6 = 1 === t4.length ? t4[0] : e5.reduce((e6, s4, o7) => e6 + ((t5) => {
    if (true === t5._$cssResult$) return t5.cssText;
    if ("number" == typeof t5) return t5;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t5 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t4[o7 + 1], t4[0]);
  return new n(o6, t4, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t4) => t4 instanceof CSSStyleSheet ? t4 : t4.styleSheet);
  else for (const e5 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e5.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t4) => t4 : (t4) => t4 instanceof CSSStyleSheet ? ((t5) => {
  let e5 = "";
  for (const s4 of t5.cssRules) e5 += s4.cssText;
  return r(e5);
})(t4) : t4;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t4, s4) => t4;
var u = { toAttribute(t4, s4) {
  switch (s4) {
    case Boolean:
      t4 = t4 ? l : null;
      break;
    case Object:
    case Array:
      t4 = null == t4 ? t4 : JSON.stringify(t4);
  }
  return t4;
}, fromAttribute(t4, s4) {
  let i5 = t4;
  switch (s4) {
    case Boolean:
      i5 = null !== t4;
      break;
    case Number:
      i5 = null === t4 ? null : Number(t4);
      break;
    case Object:
    case Array:
      try {
        i5 = JSON.parse(t4);
      } catch (t5) {
        i5 = null;
      }
  }
  return i5;
} };
var f = (t4, s4) => !i2(t4, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t4) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t4);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t4, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t4) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t4, s4), !s4.noAccessor) {
      const i5 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t4, i5, s4);
      void 0 !== h3 && e2(this.prototype, t4, h3);
    }
  }
  static getPropertyDescriptor(t4, s4, i5) {
    const { get: e5, set: r6 } = h(this.prototype, t4) ?? { get() {
      return this[s4];
    }, set(t5) {
      this[s4] = t5;
    } };
    return { get: e5, set(s5) {
      const h3 = e5?.call(this);
      r6?.call(this, s5), this.requestUpdate(t4, h3, i5);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t4) {
    return this.elementProperties.get(t4) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t4 = n2(this);
    t4.finalize(), void 0 !== t4.l && (this.l = [...t4.l]), this.elementProperties = new Map(t4.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t5 = this.properties, s4 = [...r2(t5), ...o2(t5)];
      for (const i5 of s4) this.createProperty(i5, t5[i5]);
    }
    const t4 = this[Symbol.metadata];
    if (null !== t4) {
      const s4 = litPropertyMetadata.get(t4);
      if (void 0 !== s4) for (const [t5, i5] of s4) this.elementProperties.set(t5, i5);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t5, s4] of this.elementProperties) {
      const i5 = this._$Eu(t5, s4);
      void 0 !== i5 && this._$Eh.set(i5, t5);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i5 = [];
    if (Array.isArray(s4)) {
      const e5 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e5) i5.unshift(c(s5));
    } else void 0 !== s4 && i5.push(c(s4));
    return i5;
  }
  static _$Eu(t4, s4) {
    const i5 = s4.attribute;
    return false === i5 ? void 0 : "string" == typeof i5 ? i5 : "string" == typeof t4 ? t4.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t4) => this.enableUpdating = t4), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t4) => t4(this));
  }
  addController(t4) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t4), void 0 !== this.renderRoot && this.isConnected && t4.hostConnected?.();
  }
  removeController(t4) {
    this._$EO?.delete(t4);
  }
  _$E_() {
    const t4 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i5 of s4.keys()) this.hasOwnProperty(i5) && (t4.set(i5, this[i5]), delete this[i5]);
    t4.size > 0 && (this._$Ep = t4);
  }
  createRenderRoot() {
    const t4 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t4, this.constructor.elementStyles), t4;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t4) => t4.hostConnected?.());
  }
  enableUpdating(t4) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t4) => t4.hostDisconnected?.());
  }
  attributeChangedCallback(t4, s4, i5) {
    this._$AK(t4, i5);
  }
  _$ET(t4, s4) {
    const i5 = this.constructor.elementProperties.get(t4), e5 = this.constructor._$Eu(t4, i5);
    if (void 0 !== e5 && true === i5.reflect) {
      const h3 = (void 0 !== i5.converter?.toAttribute ? i5.converter : u).toAttribute(s4, i5.type);
      this._$Em = t4, null == h3 ? this.removeAttribute(e5) : this.setAttribute(e5, h3), this._$Em = null;
    }
  }
  _$AK(t4, s4) {
    const i5 = this.constructor, e5 = i5._$Eh.get(t4);
    if (void 0 !== e5 && this._$Em !== e5) {
      const t5 = i5.getPropertyOptions(e5), h3 = "function" == typeof t5.converter ? { fromAttribute: t5.converter } : void 0 !== t5.converter?.fromAttribute ? t5.converter : u;
      this._$Em = e5;
      const r6 = h3.fromAttribute(s4, t5.type);
      this[e5] = r6 ?? this._$Ej?.get(e5) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t4, s4, i5, e5 = false, h3) {
    if (void 0 !== t4) {
      const r6 = this.constructor;
      if (false === e5 && (h3 = this[t4]), i5 ?? (i5 = r6.getPropertyOptions(t4)), !((i5.hasChanged ?? f)(h3, s4) || i5.useDefault && i5.reflect && h3 === this._$Ej?.get(t4) && !this.hasAttribute(r6._$Eu(t4, i5)))) return;
      this.C(t4, s4, i5);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t4, s4, { useDefault: i5, reflect: e5, wrapped: h3 }, r6) {
    i5 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t4) && (this._$Ej.set(t4, r6 ?? s4 ?? this[t4]), true !== h3 || void 0 !== r6) || (this._$AL.has(t4) || (this.hasUpdated || i5 || (s4 = void 0), this._$AL.set(t4, s4)), true === e5 && this._$Em !== t4 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t4));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t5) {
      Promise.reject(t5);
    }
    const t4 = this.scheduleUpdate();
    return null != t4 && await t4, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t6, s5] of this._$Ep) this[t6] = s5;
        this._$Ep = void 0;
      }
      const t5 = this.constructor.elementProperties;
      if (t5.size > 0) for (const [s5, i5] of t5) {
        const { wrapped: t6 } = i5, e5 = this[s5];
        true !== t6 || this._$AL.has(s5) || void 0 === e5 || this.C(s5, void 0, i5, e5);
      }
    }
    let t4 = false;
    const s4 = this._$AL;
    try {
      t4 = this.shouldUpdate(s4), t4 ? (this.willUpdate(s4), this._$EO?.forEach((t5) => t5.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t4 = false, this._$EM(), s5;
    }
    t4 && this._$AE(s4);
  }
  willUpdate(t4) {
  }
  _$AE(t4) {
    this._$EO?.forEach((t5) => t5.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t4)), this.updated(t4);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t4) {
    return true;
  }
  update(t4) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t5) => this._$ET(t5, this[t5]))), this._$EM();
  }
  updated(t4) {
  }
  firstUpdated(t4) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t4) => t4;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t4) => t4 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t4) => null === t4 || "object" != typeof t4 && "function" != typeof t4;
var u2 = Array.isArray;
var d2 = (t4) => u2(t4) || "function" == typeof t4?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t4) => (i5, ...s4) => ({ _$litType$: t4, strings: i5, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t4, i5) {
  if (!u2(t4) || !t4.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i5) : i5;
}
var N = (t4, i5) => {
  const s4 = t4.length - 1, e5 = [];
  let n5, l3 = 2 === i5 ? "<svg>" : 3 === i5 ? "<math>" : "", c4 = v;
  for (let i6 = 0; i6 < s4; i6++) {
    const s5 = t4[i6];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t4[i6 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e5.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i6 : x2);
  }
  return [V(t4, l3 + (t4[s4] || "<?>") + (2 === i5 ? "</svg>" : 3 === i5 ? "</math>" : "")), e5];
};
var S2 = class _S {
  constructor({ strings: t4, _$litType$: i5 }, e5) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t4.length - 1, d3 = this.parts, [f3, v2] = N(t4, i5);
    if (this.el = _S.createElement(f3, e5), P.currentNode = this.el.content, 2 === i5 || 3 === i5) {
      const t5 = this.el.content.firstChild;
      t5.replaceWith(...t5.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t5 of r6.getAttributeNames()) if (t5.endsWith(h2)) {
          const i6 = v2[a3++], s4 = r6.getAttribute(t5).split(o3), e6 = /([.?@])?(.*)/.exec(i6);
          d3.push({ type: 1, index: l3, name: e6[2], strings: s4, ctor: "." === e6[1] ? I : "?" === e6[1] ? L : "@" === e6[1] ? z : H }), r6.removeAttribute(t5);
        } else t5.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t5));
        if (y2.test(r6.tagName)) {
          const t5 = r6.textContent.split(o3), i6 = t5.length - 1;
          if (i6 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i6; s4++) r6.append(t5[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t5[i6], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t5 = -1;
        for (; -1 !== (t5 = r6.data.indexOf(o3, t5 + 1)); ) d3.push({ type: 7, index: l3 }), t5 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t4, i5) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t4, s4;
  }
};
function M(t4, i5, s4 = t4, e5) {
  if (i5 === E) return i5;
  let h3 = void 0 !== e5 ? s4._$Co?.[e5] : s4._$Cl;
  const o6 = a2(i5) ? void 0 : i5._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t4), h3._$AT(t4, s4, e5)), void 0 !== e5 ? (s4._$Co ?? (s4._$Co = []))[e5] = h3 : s4._$Cl = h3), void 0 !== h3 && (i5 = M(t4, h3._$AS(t4, i5.values), h3, e5)), i5;
}
var R = class {
  constructor(t4, i5) {
    this._$AV = [], this._$AN = void 0, this._$AD = t4, this._$AM = i5;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t4) {
    const { el: { content: i5 }, parts: s4 } = this._$AD, e5 = (t4?.creationScope ?? l2).importNode(i5, true);
    P.currentNode = e5;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i6;
        2 === r6.type ? i6 = new k(h3, h3.nextSibling, this, t4) : 1 === r6.type ? i6 = new r6.ctor(h3, r6.name, r6.strings, this, t4) : 6 === r6.type && (i6 = new Z(h3, this, t4)), this._$AV.push(i6), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e5;
  }
  p(t4) {
    let i5 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t4, s4, i5), i5 += s4.strings.length - 2) : s4._$AI(t4[i5])), i5++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t4, i5, s4, e5) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t4, this._$AB = i5, this._$AM = s4, this.options = e5, this._$Cv = e5?.isConnected ?? true;
  }
  get parentNode() {
    let t4 = this._$AA.parentNode;
    const i5 = this._$AM;
    return void 0 !== i5 && 11 === t4?.nodeType && (t4 = i5.parentNode), t4;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t4, i5 = this) {
    t4 = M(this, t4, i5), a2(t4) ? t4 === A || null == t4 || "" === t4 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t4 !== this._$AH && t4 !== E && this._(t4) : void 0 !== t4._$litType$ ? this.$(t4) : void 0 !== t4.nodeType ? this.T(t4) : d2(t4) ? this.k(t4) : this._(t4);
  }
  O(t4) {
    return this._$AA.parentNode.insertBefore(t4, this._$AB);
  }
  T(t4) {
    this._$AH !== t4 && (this._$AR(), this._$AH = this.O(t4));
  }
  _(t4) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t4 : this.T(l2.createTextNode(t4)), this._$AH = t4;
  }
  $(t4) {
    const { values: i5, _$litType$: s4 } = t4, e5 = "number" == typeof s4 ? this._$AC(t4) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e5) this._$AH.p(i5);
    else {
      const t5 = new R(e5, this), s5 = t5.u(this.options);
      t5.p(i5), this.T(s5), this._$AH = t5;
    }
  }
  _$AC(t4) {
    let i5 = C.get(t4.strings);
    return void 0 === i5 && C.set(t4.strings, i5 = new S2(t4)), i5;
  }
  k(t4) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i5 = this._$AH;
    let s4, e5 = 0;
    for (const h3 of t4) e5 === i5.length ? i5.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i5[e5], s4._$AI(h3), e5++;
    e5 < i5.length && (this._$AR(s4 && s4._$AB.nextSibling, e5), i5.length = e5);
  }
  _$AR(t4 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t4 !== this._$AB; ) {
      const s5 = i3(t4).nextSibling;
      i3(t4).remove(), t4 = s5;
    }
  }
  setConnected(t4) {
    void 0 === this._$AM && (this._$Cv = t4, this._$AP?.(t4));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t4, i5, s4, e5, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t4, this.name = i5, this._$AM = e5, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t4, i5 = this, s4, e5) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t4 = M(this, t4, i5, 0), o6 = !a2(t4) || t4 !== this._$AH && t4 !== E, o6 && (this._$AH = t4);
    else {
      const e6 = t4;
      let n5, r6;
      for (t4 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e6[s4 + n5], i5, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t4 = A : t4 !== A && (t4 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e5 && this.j(t4);
  }
  j(t4) {
    t4 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t4 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t4) {
    this.element[this.name] = t4 === A ? void 0 : t4;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t4) {
    this.element.toggleAttribute(this.name, !!t4 && t4 !== A);
  }
};
var z = class extends H {
  constructor(t4, i5, s4, e5, h3) {
    super(t4, i5, s4, e5, h3), this.type = 5;
  }
  _$AI(t4, i5 = this) {
    if ((t4 = M(this, t4, i5, 0) ?? A) === E) return;
    const s4 = this._$AH, e5 = t4 === A && s4 !== A || t4.capture !== s4.capture || t4.once !== s4.once || t4.passive !== s4.passive, h3 = t4 !== A && (s4 === A || e5);
    e5 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t4), this._$AH = t4;
  }
  handleEvent(t4) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t4) : this._$AH.handleEvent(t4);
  }
};
var Z = class {
  constructor(t4, i5, s4) {
    this.element = t4, this.type = 6, this._$AN = void 0, this._$AM = i5, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t4) {
    M(this, t4);
  }
};
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t4, i5, s4) => {
  const e5 = s4?.renderBefore ?? i5;
  let h3 = e5._$litPart$;
  if (void 0 === h3) {
    const t5 = s4?.renderBefore ?? null;
    e5._$litPart$ = h3 = new k(i5.insertBefore(c3(), t5), t5, void 0, s4 ?? {});
  }
  return h3._$AI(t4), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t4 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t4.firstChild), t4;
  }
  update(t4) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t4), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t4) => (e5, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t4, e5);
  }) : customElements.define(t4, e5);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t4 = o5, e5, r6) => {
  const { kind: n5, metadata: i5 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i5);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i5, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t4 = Object.create(t4)).wrapped = true), s4.set(r6.name, t4), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e5.get.call(this);
      e5.set.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    }, init(e6) {
      return void 0 !== e6 && this.C(o6, void 0, t4, e6), e6;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e5.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t4) {
  return (e5, o6) => "object" == typeof o6 ? r4(t4, e5, o6) : ((t5, e6, o7) => {
    const r6 = e6.hasOwnProperty(o7);
    return e6.constructor.createProperty(o7, t5), r6 ? Object.getOwnPropertyDescriptor(e6, o7) : void 0;
  })(t4, e5, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// src/actions.ts
var HOLD_MS = 500;
var DOUBLE_TAP_MS = 250;
function hasAction(action) {
  return action !== void 0 && action.action !== "none";
}
function isTappable(config) {
  return config.tap_action === void 0 || hasAction(config.tap_action) || hasAction(config.hold_action) || hasAction(config.double_tap_action);
}
var GestureDetector = class {
  constructor(config, fire) {
    this.config = config;
    this.fire = fire;
    this.held = false;
  }
  pointerDown(event) {
    this.held = false;
    clearTimeout(this.holdTimer);
    if (event.button === 0 && hasAction(this.config()?.hold_action)) {
      this.holdTimer = setTimeout(() => {
        this.held = true;
        this.fire("hold");
      }, HOLD_MS);
    }
  }
  pointerUp() {
    clearTimeout(this.holdTimer);
  }
  click() {
    if (this.held) {
      this.held = false;
      return;
    }
    if (!hasAction(this.config()?.double_tap_action)) {
      this.fire("tap");
      return;
    }
    if (this.tapTimer !== void 0) {
      clearTimeout(this.tapTimer);
      this.tapTimer = void 0;
      this.fire("double_tap");
      return;
    }
    this.tapTimer = setTimeout(() => {
      this.tapTimer = void 0;
      this.fire("tap");
    }, DOUBLE_TAP_MS);
  }
  dispose() {
    clearTimeout(this.holdTimer);
    clearTimeout(this.tapTimer);
    this.tapTimer = void 0;
  }
};

// src/const.ts
var CARD_VERSION = "2.0.0";

// src/data.ts
var MINUTE = 6e4;
var HOUR = 60 * MINUTE;
var DAY = 24 * HOUR;
var formatters = /* @__PURE__ */ new Map();
function formatterOf(language, timeZone, options) {
  const key = `${language}|${timeZone ?? ""}|${JSON.stringify(options)}`;
  let format = formatters.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(language, { ...options, timeZone });
    formatters.set(key, format);
  }
  return format;
}
function formatter(timeZone, options) {
  return formatterOf("en-CA", timeZone, { hourCycle: "h23", ...options });
}
function part(parts, type) {
  return parts.find((entry) => entry.type === type)?.value ?? "";
}
function dayFormatter(timeZone) {
  const format = formatter(timeZone, { year: "numeric", month: "2-digit", day: "2-digit" });
  return (time) => {
    const parts = format.formatToParts(new Date(time));
    return `${part(parts, "year")}-${part(parts, "month")}-${part(parts, "day")}`;
  };
}
function startOfDay(time, timeZone) {
  const format = formatter(timeZone, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const parts = format.formatToParts(new Date(time));
  const since = (Number(part(parts, "hour")) * 3600 + Number(part(parts, "minute")) * 60 + Number(part(parts, "second"))) * 1e3;
  const guess = time - since - time % 1e3;
  const dayOf = dayFormatter(timeZone);
  const day = dayOf(time);
  if (dayOf(guess) !== day) {
    return guess + HOUR;
  }
  return dayOf(guess - HOUR) === day ? guess - HOUR : guess;
}
function endOfDay(start, timeZone) {
  return startOfDay(start + DAY + 2 * HOUR, timeZone);
}
function covers(changes, start) {
  return Boolean(changes?.length) && changes[0].time <= start;
}
function nextSelection(current, clicked, today) {
  return clicked === today || clicked === current ? void 0 : clicked;
}
function lastDays(count, now, timeZone) {
  const dayOf = dayFormatter(timeZone);
  const days = [];
  for (let time = now; days.length < count; time -= 6 * HOUR) {
    const day = dayOf(time);
    if (days[0]?.day !== day) {
      days.unshift({ day, time });
    }
  }
  return days;
}
function changesOf(answer, id) {
  const changes = [];
  for (const row of answer?.[id] ?? []) {
    const seconds = Number(row.lc ?? row.lu);
    if (typeof row.s === "string" && Number.isFinite(seconds)) {
      changes.push({ time: seconds * 1e3, state: row.s });
    }
  }
  return changes.sort((one, other) => one.time - other.time);
}
function segmentsOf(changes, from, to, counted) {
  const segments = [];
  let first = 0;
  for (let after = changes.length; after - first > 1; ) {
    const middle = first + after >> 1;
    if (changes[middle].time <= from) first = middle;
    else after = middle;
  }
  for (let index = first; index < changes.length && changes[index].time < to; index++) {
    const change = changes[index];
    const start = Math.max(change.time, from);
    const end = Math.min(changes[index + 1]?.time ?? to, to);
    if (end <= start) {
      continue;
    }
    const state = counted.includes(change.state) ? change.state : null;
    const last = segments[segments.length - 1];
    if (last && last.state === state && last.end === start) {
      last.end = end;
    } else {
      segments.push({ start, end, state });
    }
  }
  return segments;
}
function hoursFromHistory(changes, state, days, now, timeZone) {
  const first = changes[0]?.time;
  return days.map(({ time }) => {
    const start = startOfDay(time, timeZone);
    const end = Math.min(endOfDay(start, timeZone), now);
    if (first === void 0 || first >= end) {
      return null;
    }
    const spent = segmentsOf(changes, start, end, [state]).filter((segment) => segment.state === state).reduce((sum, segment) => sum + segment.end - segment.start, 0);
    return spent / HOUR;
  });
}
function hoursFromCounter(rows, days, live, timeZone) {
  const dayOf = dayFormatter(timeZone);
  const totals = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const day = dayOf(row.start);
    if (typeof row.max !== "number" || dayOf(row.start - HOUR) !== day) {
      continue;
    }
    totals.set(day, Math.max(totals.get(day) ?? row.max, row.max));
  }
  return days.map(({ day }, index) => {
    if (index === days.length - 1 && live !== null) {
      return live;
    }
    return totals.get(day) ?? null;
  });
}
function filled(counter, history) {
  return counter.map((value, index) => value ?? history[index] ?? null);
}
function needsFetch(asked, wanted) {
  return !asked || asked.key !== wanted.key || asked.day !== wanted.day || wanted.from < asked.from;
}
function historyStart(counters, days, timeZone) {
  const past = days.slice(0, -1);
  const first = past.findIndex((_2, index) => counters.some((hours) => hours === null || hours[index] === null));
  return startOfDay(first === -1 ? days[days.length - 1].time : past[first].time, timeZone);
}
function mergeChanges(fetched, current) {
  const last = fetched[fetched.length - 1]?.time ?? -Infinity;
  return [...fetched, ...current.filter((change) => change.time > last)];
}
function onlyAdded(before, changes) {
  if (!before || !changes) return before === changes;
  return before.every((change, index) => changes[index] === change);
}
function toHours(value, unit) {
  switch (unit) {
    case "d":
      return value * 24;
    case "min":
      return value / 60;
    case "s":
      return value / 3600;
    default:
      return value;
  }
}
function counterNow(hass, id) {
  const entity = hass.states[id];
  const value = Number.parseFloat(entity?.state ?? "");
  return entity && Number.isFinite(value) ? toHours(value, entity.attributes.unit_of_measurement) : null;
}
async function fetchChanges(hass, id, from, now) {
  if (!hass.callWS) {
    return [];
  }
  const answer = await hass.callWS({
    type: "history/history_during_period",
    start_time: new Date(from).toISOString(),
    end_time: new Date(now).toISOString(),
    entity_ids: [id],
    minimal_response: true,
    no_attributes: true,
    significant_changes_only: false
  });
  return changesOf(answer, id);
}
async function fetchCounters(hass, ids, from, now) {
  if (!hass.callWS || ids.length === 0) {
    return {};
  }
  const answer = await hass.callWS({
    type: "recorder/statistics_during_period",
    start_time: new Date(from).toISOString(),
    end_time: new Date(now).toISOString(),
    statistic_ids: ids,
    period: "hour",
    types: ["max"],
    units: { duration: "h" }
  });
  return answer ?? {};
}

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
function interactionsSection() {
  return {
    type: "expandable",
    name: "interactions",
    flatten: true,
    schema: [
      { name: "tap_action", selector: { ui_action: { default_action: "more-info" } } },
      { name: "hold_action", selector: { ui_action: { default_action: "none" } } },
      { name: "double_tap_action", selector: { ui_action: { default_action: "none" } } }
    ]
  };
}
function shownField(offered, label) {
  return {
    name: "shown",
    selector: { select: { multiple: true, mode: "list", options: offered.map((value) => ({ value, label: label(value) })) } }
  };
}
function shownOf(offered, hidden) {
  return offered.filter((part2) => !(hidden ?? []).includes(part2));
}
function hiddenOf(all, offered, shown, hidden) {
  return all.filter((part2) => offered.includes(part2) ? !shown.includes(part2) : (hidden ?? []).includes(part2));
}
var editorHelperStyle = /* @__PURE__ */ (() => i`
    .editor-helper {
        margin: 8px 0 24px;
        padding: 0 16px;
        font-size: 12px;
        line-height: 1.4;
        color: var(--secondary-text-color);
    }
`)();
var TYPING_MS = 350;
function typedOnly(after, before, texts) {
  const a3 = after ?? {};
  const b3 = before ?? {};
  const changed = [.../* @__PURE__ */ new Set([...Object.keys(a3), ...Object.keys(b3)])].filter((key) => JSON.stringify(a3[key]) !== JSON.stringify(b3[key]));
  return changed.length > 0 && changed.every((key) => texts.includes(key));
}
var Typing = class {
  constructor(host, send) {
    this.send = send;
    host.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.now();
    });
  }
  /** A change made: a typed one waits, any other goes now. */
  changed(typed) {
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.now(), TYPING_MS);
    else this.now();
  }
  now() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.send();
  }
};
function editorTools(index, count, texts, move, remove) {
  return b2`<button class="editor-act" title=${texts.up} ?disabled=${index === 0} @click=${() => move(-1)}>
            <ha-icon icon="mdi:arrow-up"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.down} ?disabled=${index === count - 1} @click=${() => move(1)}>
            <ha-icon icon="mdi:arrow-down"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.remove} @click=${remove}>
            <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>`;
}
function itemRow(item, nested) {
  return b2`<div class="editor-item ${item.open ? "open" : ""}">
            <button class="editor-pick" aria-expanded=${item.open ? "true" : "false"} @click=${item.toggle}>
                <span class="editor-icon"><ha-icon icon=${item.icon}></ha-icon></span>
                <span class="editor-text"><b>${item.title}</b>${item.sub ? b2`<small>${item.sub}</small>` : A}</span>
                ${nested ? A : b2`<ha-icon class="editor-chevron" icon="mdi:chevron-right"></ha-icon>`}
            </button>
            ${item.tools}
        </div>
        ${item.open ? b2`<div class="editor-item-form">${item.form()}</div>` : A}`;
}
function editorList(items, texts, add, options = {}) {
  const nested = options.nested ?? false;
  return b2`<div class="editor-list ${nested ? "nested" : ""}">
        <div class="editor-heading">${texts.heading}<span>${items.length}</span></div>
        ${items.length ? items.map((item) => itemRow(item, nested)) : b2`<div class="editor-none">${texts.none}</div>`}
        <button class="editor-add" aria-expanded=${options.adding === void 0 ? A : String(options.adding)} @click=${add}>
            <ha-icon icon=${options.adding ? "mdi:close" : "mdi:plus"}></ha-icon>${texts.add}
        </button>
        ${options.after ?? A}
    </div>`;
}
var editorListStyle = /* @__PURE__ */ (() => i`
    .editor-list {
        margin: 16px 0;
        --editor-panel: var(--secondary-background-color);
    }
    .editor-list.nested {
        margin: 12px 0 4px;
        --editor-panel: var(--card-background-color);
    }
    .editor-heading {
        display: flex;
        justify-content: space-between;
        font-weight: 500;
        margin-bottom: 6px;
    }
    .editor-heading span,
    .editor-none {
        color: var(--secondary-text-color);
        font-weight: 400;
    }
    .editor-item {
        display: flex;
        align-items: center;
        gap: 4px;
        border-radius: 8px;
    }
    .editor-item.open {
        background: var(--editor-panel);
        border-radius: 8px 8px 0 0;
    }
    .editor-pick,
    .editor-act,
    .editor-add {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
    }
    .editor-act:disabled {
        cursor: default;
        opacity: 0.35;
    }
    .editor-pick {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px;
        text-align: left;
        border-radius: 8px;
    }
    .editor-list.nested .editor-pick {
        padding: 4px;
    }
    .editor-icon {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--editor-panel);
        color: var(--state-icon-color);
        --mdc-icon-size: 18px;
        line-height: 0;
    }
    .editor-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
    }
    .editor-text b {
        font-weight: 500;
    }
    .editor-text b,
    .editor-text small {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .editor-text small {
        color: var(--secondary-text-color);
        font-size: 12px;
    }
    .editor-chevron {
        flex: none;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
        transition: transform var(--ha-animation-duration-normal, 250ms) ease;
    }
    .editor-item.open .editor-chevron {
        transform: rotate(90deg);
    }
    .editor-act {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }
    .editor-item-form {
        background: var(--editor-panel);
        border-radius: 0 0 8px 8px;
        padding: 4px 12px 12px;
        margin-bottom: 6px;
    }
    .editor-list.nested .editor-item-form {
        padding: 4px 8px;
    }
    .editor-add {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
        padding: 6px 12px;
        border-radius: 999px;
        color: var(--primary-color);
        border: 1px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
        --mdc-icon-size: 18px;
    }
    @media (hover: hover) {
        .editor-item:not(.open) .editor-pick:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
        .editor-pick:hover .editor-chevron {
            color: var(--primary-text-color);
        }
        .editor-act:not(:disabled):hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            color: var(--primary-text-color);
        }
        .editor-add:hover {
            border-color: var(--secondary-text-color);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .editor-chevron {
            transition: none;
        }
    }
`)();

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "State time card",
    description: "How much of each day an entity spent in each state, the day's timeline and a bar chart.",
    no_entity: "Select an entity in the card's settings",
    no_states: "Add the states to count in the card's settings",
    invalid_days: "The range must be 14, 30, 60 or 90 days",
    invalid_configuration: "Invalid configuration. Check the states, the icon, the layout, the parts hidden, the figures, rows and height.",
    removed_options: "The option {options} is no longer used. The card's height comes from a sections view's rows, or from rows elsewhere.",
    unknown_entity: "Entity not found",
    fetch_failed: "The history is not available right now",
    no_data: "No data from this time"
  },
  card: {
    hours: "h",
    minutes: "min",
    days: "{count} d",
    today: "Today",
    day: "Day",
    share: "Share",
    average: "Average",
    average_short: "avg.",
    earlier: "Previous day",
    later: "Next day",
    other: "Other state or no data",
    no_data: "No data",
    no_history: "No history left for this day",
    range: "Range"
  },
  editor: {
    layout: "Layout",
    layout_full: "Full",
    layout_line: "Line",
    title: "Title",
    title_helper: "Left empty, the title shown is the entity's name. If a space is set as its content, the title is hidden. With no title and no icon the header shows only the day.",
    icon: "Icon",
    entity: "Entity",
    states: "States to count",
    states_none: "No states",
    state_add: "Add a state",
    states_none_seen: "The entity has had no other states in the last 30 days",
    state_typed: "Other state",
    state_typed_helper: "As Home Assistant stores it, such as on or playing",
    states_helper: "Only the states chosen are counted. A counter keeps days for longer than the recorder keeps history.",
    move_up: "Move up",
    move_down: "Move down",
    remove: "Remove",
    name: "Name",
    color: "Colour",
    color_helper: "Any CSS colour. Left empty, the theme decides.",
    counter: "Counter",
    counter_helper: "A History Stats sensor of type time for this state, from midnight to now",
    shown: "Details shown",
    part_figures: "The day's figures",
    part_timeline: "The day's timeline",
    part_chart: "Daily bars",
    figures: "Figures",
    figures_tiles: "Tiles",
    figures_list: "List",
    show_share: "Share of the day",
    show_average: "Average",
    day_arrows: "Arrows for browsing days",
    days: "Range shown first",
    interactions: "Interactions",
    tap_action: "Tap",
    hold_action: "Hold",
    double_tap_action: "Double tap"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Tilojen aikakortti",
    description: "Kuinka suuren osan kustakin p\xE4iv\xE4st\xE4 entiteetti vietti kussakin tilassa, p\xE4iv\xE4n aikajana ja pylv\xE4skaavio.",
    no_entity: "Valitse entiteetti kortin asetuksista",
    no_states: "Lis\xE4\xE4 laskettavat tilat kortin asetuksista",
    invalid_days: "Jakson pit\xE4\xE4 olla 14, 30, 60 tai 90 p\xE4iv\xE4\xE4",
    invalid_configuration: "Virheelliset asetukset. Tarkista tilat, kuvake, asettelu, piilotetut osat, luvut, rivit ja korkeus.",
    removed_options: "Asetusta {options} ei en\xE4\xE4 k\xE4ytet\xE4. Kortin korkeuden antavat osiot-n\xE4kym\xE4n rivit tai muualla rows.",
    unknown_entity: "Entiteetti\xE4 ei l\xF6ydy",
    fetch_failed: "Historia ei ole juuri nyt saatavilla",
    no_data: "Ei tietoja t\xE4lt\xE4 ajalta"
  },
  card: {
    hours: "h",
    minutes: "min",
    days: "{count} pv",
    today: "T\xE4n\xE4\xE4n",
    day: "P\xE4iv\xE4",
    share: "Osuus",
    average: "Keskim\xE4\xE4rin",
    average_short: "ka.",
    earlier: "Edellinen p\xE4iv\xE4",
    later: "Seuraava p\xE4iv\xE4",
    other: "Muu tila tai ei tietoa",
    no_data: "Ei tietoa",
    no_history: "T\xE4m\xE4n p\xE4iv\xE4n historiaa ei ole en\xE4\xE4 tallessa",
    range: "Jakso"
  },
  editor: {
    layout: "Asettelu",
    layout_full: "T\xE4ysi",
    layout_line: "Rivi",
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n entiteetin nimi. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan. Ilman otsikkoa ja kuvaketta otsikkorivill\xE4 n\xE4kyy vain p\xE4iv\xE4.",
    icon: "Kuvake",
    entity: "Entiteetti",
    states: "Laskettavat tilat",
    states_none: "Ei tiloja",
    state_add: "Lis\xE4\xE4 tila",
    states_none_seen: "Entiteetill\xE4 ei ole ollut muita tiloja viimeisen 30 p\xE4iv\xE4n aikana",
    state_typed: "Muu tila",
    state_typed_helper: "Kuten Home Assistant sen tallentaa, esimerkiksi on tai playing",
    states_helper: "Vain valitut tilat lasketaan. Laskuri s\xE4ilytt\xE4\xE4 p\xE4iv\xE4t pidemp\xE4\xE4n kuin tallennin s\xE4ilytt\xE4\xE4 historian.",
    move_up: "Siirr\xE4 yl\xF6s",
    move_down: "Siirr\xE4 alas",
    remove: "Poista",
    name: "Nimi",
    color: "V\xE4ri",
    color_helper: "Mik\xE4 tahansa CSS-v\xE4ri. Tyhj\xE4n\xE4 teema p\xE4\xE4tt\xE4\xE4.",
    counter: "Laskuri",
    counter_helper: "T\xE4m\xE4n tilan History Stats -anturi, tyyppi\xE4 aika, keskiy\xF6st\xE4 t\xE4h\xE4n hetkeen",
    shown: "N\xE4ytett\xE4v\xE4t tiedot",
    part_figures: "P\xE4iv\xE4n luvut",
    part_timeline: "P\xE4iv\xE4n aikajana",
    part_chart: "P\xE4iv\xE4pylv\xE4\xE4t",
    figures: "Luvut",
    figures_tiles: "Laattoina",
    figures_list: "Listana",
    show_share: "Osuus p\xE4iv\xE4st\xE4",
    show_average: "Keskiarvo",
    day_arrows: "Nuolet p\xE4ivien selaamiseen",
    days: "Ensin n\xE4ytett\xE4v\xE4 jakso",
    interactions: "Toiminnot",
    tap_action: "Napautus",
    hold_action: "Pitk\xE4 painallus",
    double_tap_action: "Kaksoisnapautus"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part2 of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part2];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/types.ts
var LAYOUTS = ["full", "line"];
var PARTS = ["figures", "timeline", "chart"];
var FIGURES_STYLES = ["tiles", "list"];
var DEFAULT_ICON = "mdi:timer-outline";
function iconOf({ icon }) {
  return (icon ?? DEFAULT_ICON).trim();
}
var RANGES = [14, 30, 60, 90];
var DEFAULT_RANGE = 14;
var COLORS = [
  "var(--primary-color)",
  "var(--state-time-card-second-color, #6b7d99)",
  "var(--info-color, #039be5)",
  "var(--warning-color, #ffa600)",
  "var(--success-color, #43a047)",
  "var(--error-color, #db4437)"
];
function stateText(state) {
  if (typeof state === "boolean") return state ? "on" : "off";
  if (typeof state === "number" && Number.isFinite(state)) return String(state);
  return typeof state === "string" ? state : "";
}
function statesOf(config) {
  return (config.states ?? []).map(
    (entry) => typeof entry === "object" && entry !== null ? { ...entry, state: stateText(entry.state) } : { state: stateText(entry) }
  ).filter((entry) => entry.state).map((state, index) => ({
    ...state,
    color: state.color || COLORS[index % COLORS.length],
    striped: !state.color && index >= COLORS.length
  }));
}
function fillOf(state, tint) {
  const line = tint === void 0 ? state.color : `color-mix(in srgb, ${state.color} ${tint}%, transparent)`;
  if (!state.striped) return line;
  const ground = `color-mix(in srgb, ${state.color} ${Math.round((tint ?? 100) * 0.35)}%, transparent)`;
  return `repeating-linear-gradient(45deg, ${line} 0 3px, ${ground} 3px 6px)`;
}
function partsOf(config) {
  return PARTS.filter((part2) => !config.hide?.includes(part2));
}

// src/editor.ts
var SEEN_DAYS = 30;
function topSchema(text) {
  return [
    layoutField(LAYOUTS, text),
    { name: "title", selector: { text: {} } },
    { name: "icon", selector: { icon: {} } },
    { name: "entity", required: true, selector: { entity: {} } }
  ];
}
function restSchema(layout, shown, text) {
  const full = layout === "full";
  const figures = full && shown.includes("figures");
  return [
    ...full ? [shownField(PARTS, (part2) => text(`editor.part_${part2}`))] : [],
    ...figures ? [
      dropdown("figures", FIGURES_STYLES, text),
      { name: "show_share", selector: { boolean: {} } },
      { name: "show_average", selector: { boolean: {} } },
      { name: "day_arrows", selector: { boolean: {} } }
    ] : [],
    ...full ? [
      {
        name: "days",
        required: true,
        selector: {
          select: {
            mode: "dropdown",
            options: RANGES.map((days) => ({
              value: String(days),
              label: text("card.days").replace("{count}", String(days))
            }))
          }
        }
      }
    ] : [],
    interactionsSection()
  ];
}
var DEFAULTS = {
  layout: "full",
  icon: DEFAULT_ICON,
  figures: "tiles",
  show_share: true,
  show_average: true,
  day_arrows: false
};
function formData(config) {
  return { ...DEFAULTS, ...config, days: String(config.days ?? DEFAULT_RANGE), shown: shownOf(PARTS, config.hide) };
}
function configFromForm(data, states) {
  const { shown, ...rest } = data;
  const config = { ...rest, states };
  config.icon ?? (config.icon = "");
  if (Array.isArray(shown)) {
    const hide = hiddenOf(PARTS, PARTS, shown, config.hide);
    if (hide.length) config.hide = hide;
    else delete config.hide;
  }
  for (const [key, value] of Object.entries(DEFAULTS)) if (config[key] === value) delete config[key];
  const days = Number(config.days);
  if (!days || days === DEFAULT_RANGE) delete config.days;
  else config.days = days;
  if (!config.title) delete config.title;
  return config;
}
function tidyState(entry) {
  const tidy = { state: entry.state };
  for (const key of ["name", "color", "counter"]) if (entry[key]) tidy[key] = entry[key];
  return Object.keys(tidy).length === 1 ? tidy.state : tidy;
}
var NOT_STATES = ["unavailable", "unknown"];
function seenStates(history, current, counted) {
  const seen = [...current ? [current] : [], ...history.map((change) => change.state).reverse()];
  return [...new Set(seen)].filter((value) => value && !counted.includes(value) && !NOT_STATES.includes(value));
}
var StateTimeCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:state-time-card", entity: "", states: [] };
    this.adding = false;
    this.seen = { entity: "", states: [] };
    this.typed = "";
    this.typing = new Typing(this, () => this.send());
  }
  setConfig(config) {
    this.config = { ...config, states: [...config.states ?? []] };
  }
  get layoutName() {
    return this.config.layout ?? "full";
  }
  get entries() {
    return (this.config.states ?? []).map((entry) => typeof entry === "string" ? { state: entry } : { ...entry });
  }
  updated() {
    this.readSeen();
  }
  /** Reads the states the entity has had from its history, once for each entity picked. */
  async readSeen() {
    const entity = this.config.entity;
    if (!this.hass?.callWS || !entity || this.seen.entity === entity) return;
    this.seen = { entity, states: [] };
    const now = Date.now();
    try {
      const changes = await fetchChanges(this.hass, entity, now - SEEN_DAYS * 864e5, now);
      const states = changes.map((change) => change.state).filter((state, index, all) => state !== all[index - 1]);
      if (this.config.entity === entity) this.seen = { entity, states };
    } catch (error) {
      console.error("state-time-card: the recorder didn't answer", error);
    }
  }
  render() {
    if (!this.hass) return A;
    const text = (key) => this.text(key);
    const data = formData(this.config);
    const form = (schema) => b2`<ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${schema}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => helperOf(text, entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
    return b2`${form(topSchema(text))} ${this.stateList()}
            <p class="editor-helper">${this.text("editor.states_helper")}</p>
            ${form(restSchema(this.layoutName, shownOf(PARTS, this.config.hide), text))}`;
  }
  /** The states counted, each opening its settings, and the states the entity has had to add. */
  stateList() {
    const entries = this.entries;
    const entity = this.hass?.states[this.config.entity];
    const shownName = (value) => entity && this.hass?.formatEntityState?.(entity, value) || value;
    const row = (entry, index) => {
      const open = this.open === index;
      return {
        icon: entry.counter ? "mdi:counter" : "mdi:circle-medium",
        title: entry.name || shownName(entry.state),
        sub: entry.state,
        open,
        toggle: () => this.open = open ? void 0 : index,
        tools: editorTools(
          index,
          entries.length,
          { up: this.text("editor.move_up"), down: this.text("editor.move_down"), remove: this.text("editor.remove") },
          (by) => this.moveState(index, by),
          () => this.removeState(index)
        ),
        form: () => b2`<ha-form
                        .hass=${this.hass}
                        .data=${entry}
                        .schema=${this.stateSchema()}
                        .computeLabel=${(field) => this.text(`editor.${field.name}`)}
                        .computeHelper=${(field) => helperOf((key) => this.text(key), field.name)}
                        @value-changed=${(event) => this.setState(index, event.detail.value)}
                    ></ha-form>`
      };
    };
    const offered = seenStates(
      (this.seen.entity === this.config.entity ? this.seen.states : []).map((value) => ({ state: value })),
      entity?.state,
      entries.map((entry) => entry.state)
    );
    const adding = this.adding ? b2`<div class="adding">
                  ${offered.length ? b2`<div class="offered">
                                ${offered.map(
      (value) => b2`<button class="offer" @click=${() => this.addState(value)}>
                                            ${shownName(value)}${shownName(value) === value ? A : b2` <small>${value}</small>`}
                                        </button>`
    )}
                            </div>` : b2`<p class="none">${this.text("editor.states_none_seen")}</p>`}
                  <ha-form
                      .hass=${this.hass}
                      .data=${{ state_typed: this.typed }}
                      .schema=${[{ name: "state_typed", selector: { text: {} } }]}
                      .computeLabel=${() => this.text("editor.state_typed")}
                      .computeHelper=${() => this.text("editor.state_typed_helper")}
                      @value-changed=${(event) => {
      event.stopPropagation();
      this.typed = event.detail.value.state_typed ?? "";
    }}
                      @keydown=${(event) => event.key === "Enter" && this.addTyped()}
                      @focusout=${() => this.addTyped()}
                  ></ha-form>
              </div>` : A;
    return editorList(
      entries.map(row),
      { heading: this.text("editor.states"), none: this.text("editor.states_none"), add: this.text("editor.state_add") },
      () => this.adding = !this.adding,
      { adding: this.adding, after: adding }
    );
  }
  stateSchema() {
    return [
      { name: "name", selector: { text: {} } },
      { name: "color", selector: { text: {} } },
      { name: "counter", selector: { entity: { filter: { domain: "sensor", integration: "history_stats" } } } }
    ];
  }
  setState(index, value) {
    const entries = this.entries;
    const before = entries[index];
    entries[index] = { ...value, state: before?.state ?? value.state };
    this.commitStates(entries, typedOnly(entries[index], before, ["name", "color"]));
  }
  moveState(index, by) {
    const entries = this.entries;
    const target = index + by;
    if (target < 0 || target >= entries.length) return;
    [entries[index], entries[target]] = [entries[target], entries[index]];
    if (this.open === index) this.open = target;
    else if (this.open === target) this.open = index;
    this.commitStates(entries);
  }
  removeState(index) {
    const entries = this.entries.filter((_2, at) => at !== index);
    if (this.open === index) this.open = void 0;
    else if (this.open !== void 0 && this.open > index) this.open -= 1;
    this.commitStates(entries);
  }
  addState(value) {
    const entries = this.entries;
    if (!value || entries.some((entry) => entry.state === value)) return;
    this.commitStates([...entries, { state: value }]);
  }
  addTyped() {
    const value = this.typed.trim();
    if (!value) return;
    this.addState(value);
    this.typed = "";
  }
  commitStates(entries, typed = false) {
    this.commit({ ...this.config, states: entries.map(tidyState) }, typed);
  }
  valueChanged(event) {
    const config = configFromForm(event.detail.value, this.config.states ?? []);
    if (config.entity !== this.config.entity) this.adding = false;
    this.commit({ ...config, type: this.config.type }, typedOnly(config, this.config, ["title"]));
  }
  commit(config, typed = false) {
    this.config = config;
    this.typing.changed(typed);
  }
  send() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.language(), key);
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
StateTimeCardEditor.styles = [
  editorListStyle,
  editorHelperStyle,
  i`
            .adding {
                display: flex;
                flex-direction: column;
                gap: 12px;
                margin-top: 12px;
            }
            .offered {
                display: flex;
                flex-wrap: wrap;
                gap: 6px;
            }
            .offer {
                font: inherit;
                font-size: 12px;
                line-height: 18px;
                padding: 3px 10px;
                border-radius: 999px;
                border: 1px solid var(--divider-color);
                background: none;
                color: var(--primary-text-color);
                cursor: pointer;
            }
            .offer small {
                color: var(--secondary-text-color);
            }
            .offer:focus-visible {
                outline: 2px solid var(--primary-color);
                outline-offset: 1px;
            }
            @media (hover: hover) {
                .offer:hover {
                    border-color: var(--secondary-text-color);
                }
            }
            .none {
                margin: 0;
                font-size: 12px;
                color: var(--secondary-text-color);
            }
        `
];
__decorateClass([
  n4({ attribute: false })
], StateTimeCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], StateTimeCardEditor.prototype, "config", 2);
__decorateClass([
  r5()
], StateTimeCardEditor.prototype, "open", 2);
__decorateClass([
  r5()
], StateTimeCardEditor.prototype, "adding", 2);
__decorateClass([
  r5()
], StateTimeCardEditor.prototype, "seen", 2);
__decorateClass([
  r5()
], StateTimeCardEditor.prototype, "typed", 2);
StateTimeCardEditor = __decorateClass([
  t3("state-time-card-editor")
], StateTimeCardEditor);

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookPills = /* @__PURE__ */ (() => i`
    .look-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
    }

    .look-pill {
        font: inherit;
        font-size: 12px;
        line-height: 18px;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-text-color);
        border-radius: 999px;
        padding: 3px 10px;
        white-space: nowrap;
        cursor: pointer;
    }

    .look-pill.on {
        border-color: var(--primary-color);
        color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    }

    .look-pill:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
    }

    @media (hover: hover) {
        .look-pill:not(.on):hover {
            border-color: var(--secondary-text-color);
        }
    }
`)();
var lookLine = /* @__PURE__ */ (() => i`
    .look-line {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        height: 56px;
        padding: 12px;
    }

    /* A line inside a card of 56 px, rather than the card itself, has what the card's border leaves, or it runs past the
       card's inside and its content sits below the middle. A panel view and some themes set the border's width to a 0
       without a unit, which makes the sum invalid, so the least height fills the card where a line has no disc. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
        min-height: min(56px, 100%);
    }

    .look-line-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Its basis is 0, so the main text has the first claim on the room. The words and the icons lie in one cell, the
       hidden one keeping its width, so each can be measured whichever is shown. */
    .look-line-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .look-rest-long,
    .look-rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .look-rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
        visibility: hidden;
    }

    .look-fit-icons .look-rest-long,
    .look-fit-none .look-rest-long {
        visibility: hidden;
    }

    .look-fit-icons .look-rest-short {
        visibility: visible;
    }

    .look-rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .look-rest-item ha-icon {
        display: flex;
    }

    /* A part that is only an icon, in the words before the rest. */
    .look-rest-icon {
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
        --mdc-icon-size: 16px;
    }

    .look-rest-short .look-rest-icon {
        margin-inline-end: 0;
    }

    /* Hidden but still laid out, out of the flow at the row's end, so measureLine() can read the room it needs. */
    .look-line-iconic .look-line-label {
        position: absolute;
        inset-inline-end: 0;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
    }
`)();
var lookPlot = /* @__PURE__ */ (() => i`
    .look-plot {
        position: relative;
        box-sizing: border-box;
        overflow: hidden;
        border: 1px solid var(--plot-border, color-mix(in srgb, var(--secondary-text-color) 22%, transparent));
        border-radius: var(--plot-radius, 7px);
        background: var(--plot-ground, color-mix(in srgb, var(--secondary-text-color) 6%, transparent));
    }

    .look-plate {
        position: absolute;
        padding: 0 3px;
        border-radius: 3px;
        font-size: 10.5px;
        line-height: 15px;
        white-space: nowrap;
        color: var(--secondary-text-color);
        background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
        pointer-events: none;
    }

    .look-plate.look-legend {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 5px;
        font-size: 11px;
        line-height: 18px;
    }

    .look-axis-in {
        position: absolute;
        inset: auto 3px 3px;
        height: 15px;
        pointer-events: none;
    }

    .look-axis-in > .look-plate {
        bottom: 0;
        transform: translateX(-50%);
    }

    .look-axis-in > .look-plate:first-child {
        transform: none;
    }

    .look-axis-in > .look-plate:last-child {
        transform: translateX(-100%);
    }
`)();
var lookTip = /* @__PURE__ */ (() => i`
    .look-tip {
        position: absolute;
        z-index: 2;
        box-sizing: border-box;
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        white-space: nowrap;
        pointer-events: none;
    }

    .look-tip[hidden] {
        display: none;
    }
`)();
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}
function nothingToShow(icon, text, { middle = false, beside = false } = {}) {
  return message(`${middle ? "look-middle" : ""} ${middle && beside ? "look-beside" : ""}`.trim(), icon, text, []);
}

// src/size.ts
var ROW = 56;
var ROW_GAP = 8;
var PART_GAP = 12;
var EDGES = 2 * 16 + 2 * 1;
var HEADER = 32;
var TILE = { top: 6, name: 16, time: 28, average: 14, shareGap: 4, share: 16, bottom: 2, bottomBare: 6, border: 2 };
var TILE_GAP = 8;
var LIST_HEAD = 16;
var LIST_ROW = 22;
var TIMELINE = 14 + 18;
var PILLS = 26;
var DATES = 18;
var CHART_LEAST = 40;
var CHART_DEFAULT = 80;
var GAP_GROWTH = 12;
function tileLines(count) {
  if (count <= 1) return count ? [1] : [];
  const twos = count % 3 === 1 ? 2 : count % 3 === 2 ? 1 : 0;
  return [...Array((count - 2 * twos) / 3).fill(3), ...Array(twos).fill(2)];
}
function tileHeight(share, average) {
  const t4 = TILE;
  return t4.top + t4.name + t4.time + (average ? t4.average : 0) + (share ? t4.shareGap + t4.share + t4.bottom : t4.bottomBare) + t4.border;
}
function figuresHeight(config) {
  const count = statesOf(config).length;
  const average = config.show_average !== false;
  if (config.figures === "list") return LIST_HEAD + count * LIST_ROW;
  const lines = tileLines(count).length;
  return lines * tileHeight(config.show_share !== false && count > 1, average) + Math.max(0, lines - 1) * TILE_GAP;
}
function partHeights(config, chart) {
  const heights = [];
  for (const part2 of partsOf(config)) {
    if (part2 === "figures") heights.push(figuresHeight(config));
    if (part2 === "timeline") heights.push(TIMELINE);
    if (part2 === "chart") heights.push(PILLS, chart + DATES);
  }
  return heights;
}
function contentHeight(config, chart) {
  return EDGES + HEADER + partHeights(config, chart).reduce((sum, height) => sum + PART_GAP + height, 0);
}
function rowsFor(pixels) {
  return Math.ceil((pixels + ROW_GAP) / (ROW + ROW_GAP) - 1e-9);
}
function heightOf(rows) {
  return rows * (ROW + ROW_GAP) - ROW_GAP;
}
function leastHeight(layout, config) {
  return layout === "line" ? ROW : contentHeight(config, CHART_LEAST);
}
function rowRange(layout, config) {
  if (layout === "line") return { least: 1, preferred: 1 };
  const least = rowsFor(contentHeight(config, CHART_LEAST));
  return { least, preferred: Math.max(least, rowsFor(contentHeight(config, CHART_DEFAULT))) };
}
function rowsOf(layout, config, given) {
  if (layout === "line") return 1;
  const { least, preferred } = rowRange(layout, config);
  return given === void 0 ? preferred : Math.max(least, Math.round(given));
}
function spareOf(spare, gaps) {
  const floor = (value) => Math.floor(value * 64) / 64;
  if (spare <= 0) return { gap: 0, edge: 0 };
  const gap = gaps ? floor(Math.min(GAP_GROWTH, spare / gaps)) : 0;
  return { gap, edge: floor((spare - gap * gaps) / 2) };
}

// src/state-time-card.ts
var REFRESH_INTERVAL = 15 * MINUTE;
var TICK_INTERVAL = MINUTE;
var STATISTICS_DELAY = 9e4;
var LABEL_EVERY = { 14: 2, 30: 5, 60: 10, 90: 15 };
var GRID_HOURS = 4;
var NARROW_PX = 400;
var LINE_TIMELINE_PX = { narrow: 80, wide: 130 };
var LEGEND_SHARE = 0.4;
var PLATE_GAP = 3;
var SCALE_ROOM = 44;
var MESSAGE_PX = 60;
var TIME_FONT = { most: 24, least: 12 };
var AVERAGE_FONT = { most: 12, least: 9 };
var TILE_SIDES = 20;
var WIDEST_HOURS = 23 + 59 / 60;
var REMOVED_OPTIONS = ["row_step"];
var ON_OFF_DOMAINS = ["switch", "input_boolean", "binary_sensor", "light", "fan"];
var UNIT_MARGIN = { before: 1, after: 3 };
var UNIT_MARGINS = 2 * UNIT_MARGIN.before + UNIT_MARGIN.after;
function unitSize(size) {
  return Math.max(11, Math.round(size * 0.54));
}
function durationParts(hours) {
  const minutes = Math.round(hours * 60);
  return { hours: Math.floor(minutes / 60), minutes: minutes % 60 };
}
function averageOf(hours) {
  const past = hours.slice(0, -1).filter((value) => value !== null);
  return past.length ? past.reduce((sum, value) => sum + value, 0) / past.length : null;
}
function orderOf(day) {
  return day.map((_2, index) => index).sort((a3, b3) => (day[b3] ?? -1) - (day[a3] ?? -1));
}
function stubConfig(hass) {
  const ids = Object.keys(hass?.states ?? {}).sort();
  const entity = ids.find((id) => ON_OFF_DOMAINS.includes(id.split(".")[0])) ?? ids[0] ?? "";
  return { entity, states: ["on"] };
}
function titleOf(config, fallback) {
  if (config.title === void 0 || config.title === null) return fallback;
  return String(config.title).trim();
}
var StateTimeCard = class extends i4 {
  constructor() {
    super(...arguments);
    this.range = DEFAULT_RANGE;
    this.counterRows = {};
    this.now = Date.now();
    this.failed = false;
    this.narrow = false;
    this.lowPlot = false;
    this.headroom = 0;
    this.legendFits = true;
    this.timeFont = TIME_FONT.most;
    this.averageFont = AVERAGE_FONT.most;
    /** Where the pointer is in the card, which the popup follows without the card being drawn again. */
    this.tipAt = { x: 0, y: 0 };
    this.fetching = false;
    this.timers = [];
    this.resizer = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measureSoon());
    this.frame = 0;
    this.gestures = /* @__PURE__ */ new Map();
    this.hideTip = () => {
      this.tip = void 0;
    };
  }
  static getConfigElement() {
    return document.createElement("state-time-card-editor");
  }
  static getStubConfig(hass) {
    return stubConfig(hass);
  }
  setConfig(config) {
    const text = (key) => translate(this.language(), key);
    const removed = REMOVED_OPTIONS.filter((option) => config && option in config);
    if (removed.length) throw new Error(text("common.removed_options").replace("{options}", removed.join(", ")));
    if (config?.days != null && !RANGES.includes(config.days)) throw new Error(text("common.invalid_days"));
    const number = (value) => value === void 0 || typeof value === "number" && value > 0;
    if (!config || config.entity != null && typeof config.entity !== "string" || config.states != null && !Array.isArray(config.states) || config.icon != null && typeof config.icon !== "string" || config.layout !== void 0 && !LAYOUTS.includes(config.layout) || config.figures !== void 0 && !FIGURES_STYLES.includes(config.figures) || config.hide !== void 0 && (!Array.isArray(config.hide) || config.hide.some((part2) => !PARTS.includes(part2))) || !number(config.rows) || !number(config.height)) {
      throw new Error(text("common.invalid_configuration"));
    }
    const changed = this.config?.entity !== config.entity || JSON.stringify(this.config?.states) !== JSON.stringify(config.states);
    this.config = config;
    this.range = config.days ?? DEFAULT_RANGE;
    if (changed) {
      this.changes = void 0;
      this.counterRows = {};
      this.asked = void 0;
      this.dayChanges = void 0;
      this.failed = false;
    }
  }
  get layoutName() {
    return this.config?.layout ?? "full";
  }
  /** The rows the layout tab sets in a sections view, or `rows` in YAML elsewhere. */
  get givenRows() {
    const rows = this.config?.grid_options?.rows;
    if (this.layout === "grid" && typeof rows === "number") return rows;
    return this.config?.rows;
  }
  /** A `height` in pixels, raised to what the content needs, while the layout tab's rows don't hold the card. The line has none. */
  get pixels() {
    const height = this.config?.height;
    if (!this.config || height === void 0 || this.layoutName === "line") return void 0;
    if (this.layout === "grid" && typeof this.config.grid_options?.rows === "number")
      return void 0;
    return Math.max(height, leastHeight(this.layoutName, this.config));
  }
  /** The card's height in pixels: a `height`, or its rows. */
  get heightPx() {
    return this.pixels ?? heightOf(this.config ? rowsOf(this.layoutName, this.config, this.givenRows) : 1);
  }
  /** The card's height in 50 px units, as Home Assistant counts it, a pixel less so its own rounding takes no row more. */
  getCardSize() {
    return (this.heightPx - 1) / 50;
  }
  getGridOptions() {
    if (this.layoutName === "line") return { columns: 12, min_columns: 12, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 };
    if (!this.config) return { columns: 12, min_columns: 12, max_columns: 12 };
    const { least } = rowRange(this.layoutName, this.config);
    const rows = this.pixels === void 0 ? rowsOf(this.layoutName, this.config, this.givenRows) : rowsFor(this.pixels);
    return { columns: 12, min_columns: 12, max_columns: 12, rows, min_rows: least };
  }
  connectedCallback() {
    super.connectedCallback();
    this.timers = [
      window.setInterval(() => {
        this.now = Date.now();
        this.load();
      }, TICK_INTERVAL),
      window.setInterval(() => this.load(true), REFRESH_INTERVAL)
    ];
    this.load();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.timers.forEach((timer) => window.clearInterval(timer));
    this.timers = [];
    this.resizer?.disconnect();
    cancelAnimationFrame(this.frame);
    for (const gestures of this.gestures.values()) gestures.dispose();
    this.gestures.clear();
  }
  /**
   * Home Assistant hands the card a new `hass` at every state change in the house. Only the entity's, its counters' and
   * the language's or time zone's draw the card again.
   */
  shouldUpdate(changed) {
    const old = changed.get("hass");
    const hass = this.hass;
    if (changed.size !== 1 || !old || !hass || !this.config) return true;
    const counters = statesOf(this.config).flatMap((entry) => entry.counter ? [entry.counter] : []);
    const watched = [this.config.entity, ...counters];
    return old.language !== hass.language || old.locale?.language !== hass.locale?.language || old.config?.time_zone !== hass.config?.time_zone || watched.some((id) => old.states[id] !== hass.states[id]);
  }
  willUpdate(changed) {
    const today = dayFormatter(this.hass?.config?.time_zone)(this.now);
    if (this.selected && (changed.has("range") || changed.has("config") || this.selected.on !== today)) {
      this.selected = void 0;
    }
    if (changed.has("hass") && this.hass && this.config) {
      const entity = this.hass.states[this.config.entity];
      const old = changed.get("hass")?.states[this.config.entity];
      if (entity && old && entity.last_changed !== old.last_changed && this.changes) {
        this.changes = [...this.changes, { time: Date.parse(entity.last_changed), state: entity.state }];
        this.now = Date.now();
      }
    }
    if (["hass", "config", "range", "changes", "counterRows", "now"].some((key) => changed.has(key))) this.counted = void 0;
  }
  updated(changed) {
    if (changed.has("hass") || changed.has("config") || changed.has("range")) this.load();
    if (changed.has("selected") || changed.has("changes")) this.loadDay();
    if (changed.size === 1 && changed.has("tip")) return;
    const card = this.renderRoot.querySelector("ha-card");
    if (card) this.resizer?.observe(card);
    this.measureSoon();
  }
  measureSoon() {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.measure());
  }
  /**
   * What follows the card's width: its padding, the tiles' fonts, and whether the chart's legend fits on one line. None
   * of them changes the card's height. The fonts are worked out for the longest time a day can have, so they don't
   * change with the data.
   */
  measure() {
    const card = this.renderRoot.querySelector("ha-card");
    if (!card || !card.offsetWidth) return;
    const narrow = card.offsetWidth < NARROW_PX;
    if (narrow !== this.narrow) this.narrow = narrow;
    const tiles = [...card.querySelectorAll(".tile")];
    if (tiles.length) {
      const room = Math.min(...tiles.map((tile) => tile.clientWidth)) - TILE_SIDES;
      const family = getComputedStyle(tiles[0]).fontFamily;
      const time = this.fit(TIME_FONT, 1, (size) => this.timeWidth(size, family) <= room);
      if (time !== this.timeFont) this.timeFont = time;
      const average = this.fit(AVERAGE_FONT, 0.5, (size) => this.averageWidth(size, family) <= room);
      if (average !== this.averageFont) this.averageFont = average;
    }
    const legend = card.querySelector(".look-legend");
    const plot = card.querySelector(".look-plot");
    const lowPlot = !!plot && plot.clientHeight < MESSAGE_PX;
    if (lowPlot !== this.lowPlot) this.lowPlot = lowPlot;
    if (legend && plot && plot.clientHeight) {
      const fits = legend.scrollWidth <= plot.clientWidth - SCALE_ROOM;
      if (fits !== this.legendFits) this.legendFits = fits;
      const headroom = fits ? Math.round(100 * (legend.offsetHeight + 2 * PLATE_GAP) / plot.clientHeight) / 100 : 0;
      if (headroom !== this.headroom) this.headroom = headroom;
    } else if (!legend && this.headroom) {
      this.headroom = 0;
    }
  }
  /** The largest size in steps of `step` from the most down to the least for which `fits` holds, the least when none does. */
  fit(range, step, fits) {
    for (let size = range.most; size > range.least; size -= step) if (fits(size)) return size;
    return range.least;
  }
  textWidth(text, weight, size, family) {
    this.measurer ?? (this.measurer = document.createElement("canvas").getContext("2d"));
    if (!this.measurer) return 0;
    this.measurer.font = `${weight} ${size}px ${family}`;
    return this.measurer.measureText(text).width;
  }
  /** The longest time drawn as a tile draws it: its numbers at `size`, its units smaller with their margins. */
  timeWidth(size, family) {
    const unit = unitSize(size);
    const { hours, minutes } = durationParts(WIDEST_HOURS);
    return this.textWidth(String(hours), 600, size, family) + this.textWidth(this.text("card.hours"), 400, unit, family) + this.textWidth(String(minutes).padStart(2, "0"), 600, size, family) + this.textWidth(this.text("card.minutes"), 400, unit, family) + UNIT_MARGINS;
  }
  averageWidth(size, family) {
    return this.textWidth(`${this.text("card.average_short")} `, 400, size, family) + this.textWidth(this.duration(WIDEST_HOURS), 500, size, family);
  }
  /** Asks the recorder for the chosen day's history when the stored changes don't reach it, for its timeline. */
  async loadDay() {
    const hass = this.hass;
    const config = this.config;
    const selected = this.selected;
    const timeZone = hass?.config?.time_zone;
    const day = selected?.day.day;
    if (!hass?.callWS || !config || !selected || this.dayChanges?.day === day || this.fetchingDay === day) return;
    const start = startOfDay(selected.day.time, timeZone);
    if (covers(this.changes, start)) return;
    this.fetchingDay = day;
    try {
      const changes = await fetchChanges(hass, config.entity, start, endOfDay(start, timeZone));
      if (this.selected === selected && this.config === config) this.dayChanges = { day: selected.day.day, changes };
    } catch (error) {
      console.error("state-time-card: the recorder didn't answer", error);
    } finally {
      if (this.fetchingDay === day) this.fetchingDay = void 0;
    }
  }
  /** Asks the recorder for what the range needs, unless the last answers already cover it. Forced, it asks again. */
  async load(force = false) {
    const hass = this.hass;
    const config = this.config;
    if (!hass?.callWS || !config || !hass.states[config.entity] || this.fetching) return;
    const timeZone = hass.config?.time_zone;
    const range = this.range;
    const states = statesOf(config);
    if (!states.length) return;
    const counters = states.map((entry) => entry.counter).filter((id) => Boolean(id));
    const now = Date.now();
    const days = lastDays(range, now, timeZone);
    const wanted = {
      key: `${config.entity}|${counters.join(",")}`,
      from: startOfDay(days[0].time, timeZone),
      day: dayFormatter(timeZone)(now - STATISTICS_DELAY)
    };
    if (!force && !needsFetch(this.asked, wanted)) return;
    this.fetching = true;
    try {
      const counterRows = await fetchCounters(hass, counters, wanted.from, now);
      const counterDays = states.map(
        (entry) => entry.counter ? hoursFromCounter(counterRows[entry.counter] ?? [], days, null, timeZone) : null
      );
      const changes = await fetchChanges(hass, config.entity, historyStart(counterDays, days, timeZone), now);
      if (this.config === config) {
        const merged = mergeChanges(changes, this.changes ?? []);
        const entity = this.hass?.states[config.entity];
        const last = merged.at(-1);
        if (entity && last && Date.parse(entity.last_changed) > last.time && entity.state !== last.state) {
          merged.push({ time: Date.parse(entity.last_changed), state: entity.state });
        }
        this.changes = merged;
        this.counterRows = counterRows;
        this.now = Date.now();
        this.asked = wanted;
        this.failed = false;
      }
    } catch (error) {
      if (this.config === config) this.failed = true;
      console.error("state-time-card: the recorder didn't answer", error);
    } finally {
      this.fetching = false;
    }
    if (this.config !== config || this.range !== range) this.load();
  }
  render() {
    const hass = this.hass;
    const config = this.config;
    if (!hass || !config) return A;
    const entity = hass.states[config.entity];
    const narrow = this.narrow ? "narrow" : "";
    const trouble = this.trouble(entity);
    if (trouble) {
      if (this.layoutName === "line")
        return b2`<ha-card class="line" style="height: ${heightOf(1)}px"
                    ><div class="look-line look-line-inset">${trouble}</div></ha-card
                >`;
      return b2`<ha-card class="full ${narrow}" style="height: ${this.heightPx}px"
                >${this.troubleHeader(entity)} ${trouble}</ha-card
            >`;
    }
    const { days, series } = this.counted ?? (this.counted = this.count(entity));
    if (this.layoutName === "line") return this.renderLine(entity, series, days);
    const chosen = this.selected ? days.findIndex((day) => day.day === this.selected?.day.day) : -1;
    const shown = chosen === -1 ? days.length - 1 : chosen;
    const parts = partsOf(config);
    let spread = "";
    if (!parts.includes("chart")) {
      const heights = partHeights(config, 0);
      const content = contentHeight(config, 0);
      const { gap, edge } = spareOf(this.heightPx - content - (this.narrow ? -8 : 0), heights.length);
      spread = `--spare-gap: ${gap}px; --spare-edge: ${edge}px;`;
    }
    return b2`
            <ha-card class="full ${narrow}" style="height: ${this.heightPx}px; ${spread}">
                ${this.renderHeader(entity, days, shown)}
                ${parts.includes("figures") ? this.renderFigures(series, shown, days.length) : A}
                ${parts.includes("timeline") ? this.renderTimeline(series, days[shown], shown === days.length - 1) : A}
                ${parts.includes("chart") ? b2`${this.renderPills()} ${this.renderChart(series, days, shown)}` : A}
                ${this.renderTip()}
            </ha-card>
        `;
  }
  /** What keeps the card from showing anything, or nothing when all is well. */
  trouble(entity) {
    const config = this.config;
    const beside = this.layoutName === "line";
    if (!config.entity) return problem("setup", this.text("common.no_entity"), { beside });
    if (!entity) return problem("missing", this.text("common.unknown_entity"), { ids: [config.entity], beside });
    if (!statesOf(config).length) return problem("setup", this.text("common.no_states"), { beside });
    return void 0;
  }
  /** The icon and the title over a problem, each only if there is one. A missing entity has no name to show. */
  troubleHeader(entity) {
    const title = titleOf(this.config, entity ? this.entityName(entity) : "");
    if (!title && !iconOf(this.config)) return A;
    return b2`<div class="look-header">${this.disc()} <span class="look-title">${title}</span></div>`;
  }
  /** The icon in its disc, in the line in the first state's colour, or nothing. */
  disc(color) {
    const icon = iconOf(this.config);
    if (!icon) return A;
    return b2`<div class="look-disc" style=${color ? `--look-state: ${color}` : A}><ha-icon icon=${icon}></ha-icon></div>`;
  }
  count(entity) {
    const days = lastDays(this.range, this.now, this.hass?.config?.time_zone);
    return { days, series: this.series(entity, days) };
  }
  /** The counters that don't exist. Their states' days come from the history alone, as far as it reaches. */
  missing(entries) {
    return entries.flatMap(({ counter }) => counter && !this.hass?.states[counter] ? [counter] : []);
  }
  missingInfo(entries) {
    const missing = this.missing(entries);
    return missing.length ? idsInfo(missing) : A;
  }
  /** Each counted state's hours per day: from its counter where it has one, and from the history for the days it has not. */
  series(entity, days) {
    const hass = this.hass;
    const timeZone = hass.config?.time_zone;
    const entries = statesOf(this.config);
    const changes = this.changes;
    const hoursOf = (state, of) => changes ? hoursFromHistory(changes, state, of, this.now, timeZone) : of.map(() => null);
    const key = JSON.stringify([timeZone, days.map((day) => day.day), entries]);
    let past = this.past;
    if (!past || past.key !== key || past.counterRows !== this.counterRows || !onlyAdded(past.changes, changes)) {
      past = {
        key,
        changes,
        counterRows: this.counterRows,
        history: entries.map((entry) => hoursOf(entry.state, days.slice(0, -1))),
        counters: entries.map(
          (entry) => entry.counter ? hoursFromCounter(this.counterRows[entry.counter] ?? [], days, null, timeZone) : null
        )
      };
      this.past = past;
    }
    const { history, counters } = past;
    return entries.map((entry, index) => {
      const hours = [...history[index], ...hoursOf(entry.state, days.slice(-1))];
      const counter = counters[index];
      const live = entry.counter ? counterNow(hass, entry.counter) : null;
      return {
        ...entry,
        name: this.stateName(entity, entry),
        hours: counter ? filled(live === null ? counter : [...counter.slice(0, -1), live], hours) : hours
      };
    });
  }
  /** The header: the title, which opens the entity, and the day shown, between arrows that step through the days when asked for. */
  renderHeader(entity, days, shown) {
    const config = this.config;
    const title = titleOf(config, this.entityName(entity));
    const isToday = shown === days.length - 1;
    const date = this.dateText(days[shown].time, { weekday: "short", day: "numeric", month: "numeric" });
    const arrows = config.day_arrows && partsOf(config).includes("figures");
    const step = (by) => {
      const next = shown + by;
      if (next < 0 || next >= days.length) return;
      this.selected = next === days.length - 1 ? void 0 : { day: days[next], on: days.at(-1).day };
    };
    return b2`<div class="look-header">
            ${this.disc()}
            ${title ? this.tappable(config.entity, b2`<span class="look-title">${title}</span>`, "title") : b2`<span class="look-title"></span>`}
            ${arrows ? b2`<div class="stepper">
                          <button
                              class="arrow"
                              ?disabled=${shown === 0}
                              aria-label=${this.text("card.earlier")}
                              title=${this.text("card.earlier")}
                              @click=${() => step(-1)}
                          >
                              <ha-icon icon="mdi:chevron-left"></ha-icon>
                          </button>
                          <span class="date ${isToday ? "" : "chosen"}">${isToday ? this.text("card.today") : date}</span>
                          <button
                              class="arrow"
                              ?disabled=${isToday}
                              aria-label=${this.text("card.later")}
                              title=${this.text("card.later")}
                              @click=${() => step(1)}
                          >
                              <ha-icon icon="mdi:chevron-right"></ha-icon>
                          </button>
                      </div>` : b2`<span class="date ${isToday ? "" : "chosen"}">${date}</span>`}
        </div>`;
  }
  /** The day's figures, tiles or a list, the largest time first. */
  renderFigures(series, index, range) {
    const config = this.config;
    const day = series.map((entry) => entry.hours[index] ?? null);
    const counted = day.reduce((sum, value) => sum + (value ?? 0), 0);
    const order = orderOf(day);
    const withShare = config.show_share !== false && series.length > 1;
    const withAverage = config.show_average !== false;
    const share = (value) => counted > 0 && value !== null ? `${Math.round(100 * value / counted)} %` : "\u2013";
    const average = (entry) => averageOf(entry.hours);
    if (config.figures === "list") {
      const columns = ["minmax(0, 1fr)", "auto", ...withShare ? ["auto"] : [], ...withAverage ? ["auto"] : []].join(" ");
      return b2`<div class="list" style="grid-template-columns: ${columns}">
                <span class="head"></span><span class="head">${this.text(index === range - 1 ? "card.today" : "card.day")}</span>
                ${withShare ? b2`<span class="head">${this.text("card.share")}</span>` : A}
                ${withAverage ? b2`<span class="head">${this.text("card.average")}</span>` : A}
                ${order.map((at) => {
        const entry = series[at];
        const mean = average(entry);
        return this.tappable(
          this.missing([entry]).length ? void 0 : entry.counter ?? config.entity,
          b2`<span class="name"
                                ><i class="swatch" style="background: ${fillOf(entry)}"></i
                                ><span title=${entry.name}>${entry.name}</span>${this.missingInfo([entry])}</span
                            >
                            <span class="time">${day[at] === null ? "\u2013" : this.duration(day[at] ?? 0)}</span>
                            ${withShare ? b2`<span class="share">${share(day[at] ?? null)}</span>` : A}
                            ${withAverage ? b2`<span class="average">${mean === null ? "\u2013" : this.duration(mean)}</span>` : A}`,
          "row"
        );
      })}
            </div>`;
    }
    let next = 0;
    const fill = (value) => value === null ? 0 : series.length > 1 ? counted > 0 ? 100 * value / counted : 0 : 100 * value / 24;
    return b2`<div
            class="tiles ${withShare ? "with-share" : ""}"
            style="--time-font: ${this.timeFont}px; --unit-font: ${unitSize(this.timeFont)}px; --average-font: ${this.averageFont}px"
        >
            ${tileLines(series.length).map(
      (count) => b2`<div class="tile-line ${count === 1 ? "half" : ""}" style="--per: ${count}">
                        ${order.slice(next, next += count).map((at) => {
        const entry = series[at];
        const mean = average(entry);
        return this.tappable(
          this.missing([entry]).length ? void 0 : entry.counter ?? config.entity,
          b2`<span
                                        class="fill"
                                        style="height: ${fill(day[at] ?? null).toFixed(2)}%; background: ${fillOf(entry, 22)}"
                                    ></span>
                                    <span class="tile-name"
                                        ><i class="swatch" style="background: ${fillOf(entry)}"></i
                                        ><span title=${entry.name}>${entry.name}</span>${this.missingInfo([entry])}</span
                                    >
                                    <span class="tile-time">${day[at] === null ? "\u2013" : this.largeDuration(day[at] ?? 0)}</span>
                                    ${withAverage ? b2`<span class="tile-average"
                                                  >${this.text("card.average_short")}
                                                  <b>${mean === null ? "\u2013" : this.duration(mean)}</b></span
                                              >` : A}
                                    ${withShare ? b2`<span class="tile-share">${share(day[at] ?? null)}</span>` : A}`,
          "tile",
          `--state: ${entry.color}`
        );
      })}
                    </div>`
    )}
        </div>`;
  }
  /**
   * The day's timeline from midnight, up to now for today. A past day's comes from the stored changes when they reach
   * it, otherwise from its own history, asked for when the day was chosen.
   */
  renderTimeline(series, day, isToday, slim = false) {
    const timeZone = this.hass?.config?.time_zone;
    const start = startOfDay(day.time, timeZone);
    const end = endOfDay(start, timeZone);
    const until = isToday ? this.now : end;
    const stored = isToday || covers(this.changes, start);
    const own = this.dayChanges?.day === day.day ? this.dayChanges.changes : void 0;
    const changes = stored ? this.changes ?? [] : own ?? [];
    const gone = !stored && own?.length === 0;
    const byState = new Map(series.map((entry) => [entry.state, entry]));
    const segments = segmentsOf(
      changes,
      start,
      until,
      series.map((entry) => entry.state)
    );
    const share = (milliseconds) => `${(100 * milliseconds / (end - start)).toFixed(3)}%`;
    const other = { name: this.text("card.other"), value: "" };
    return b2`
            <div class="timeline ${slim ? "slim" : ""}">
                <div class="track">
                    <div
                        class="past"
                        style="width: ${share(until - start)}"
                        @pointermove=${(event) => this.showTip(event, { lines: [other] })}
                        @pointerleave=${this.hideTip}
                    ></div>
                    ${gone ? b2`<span class="gone">${this.text("card.no_history")}</span>` : A}
                    ${segments.map((segment) => {
      const value = `${this.clock(segment.start)}\u2013${this.clock(segment.end)}`;
      const place = `left: ${share(segment.start - start)}; width: ${share(segment.end - segment.start)}`;
      if (segment.state === null) {
        return b2`<div
                                class="segment other"
                                style=${place}
                                @pointermove=${(event) => this.showTip(event, { lines: [{ ...other, value }] })}
                                @pointerleave=${this.hideTip}
                            ></div>`;
      }
      const entry = byState.get(segment.state);
      const line = { fill: fillOf(entry), name: entry.name, value };
      return b2`<div
                            class="segment"
                            style="${place}; background: ${fillOf(entry)}; --state: ${entry.color}"
                            @pointermove=${(event) => this.showTip(event, { lines: [line] })}
                            @pointerleave=${this.hideTip}
                        ></div>`;
    })}
                </div>
                ${slim ? A : b2`<div class="ticks">${[0, 6, 12, 18, 24].map((hour) => b2`<span style="left: ${100 * hour / 24}%">${hour}</span>`)}</div>`}
            </div>
        `;
  }
  renderPills() {
    return b2`<div class="look-pills" role="group" aria-label=${this.text("card.range")}>
            ${RANGES.map(
      (range) => b2`<button
                        class="look-pill ${range === this.range ? "on" : ""}"
                        aria-pressed=${range === this.range}
                        @click=${() => this.range = range}
                    >
                        ${this.text("card.days").replace("{count}", String(range))}
                    </button>`
    )}
        </div>`;
  }
  /** The bars, each a button that shows its day, or today again when it is already shown. */
  renderChart(series, days, shown) {
    const today = days.at(-1).day;
    const totals = days.map((_2, index) => series.reduce((sum, entry) => sum + (entry.hours[index] ?? 0), 0));
    const clear = Math.min(this.headroom, LEGEND_SHARE);
    const top = Math.max(GRID_HOURS, Math.ceil(Math.max(...totals) / (1 - clear) / GRID_HOURS) * GRID_HOURS);
    const gap = days.length > 30 ? 1 : days.length > 14 ? 2 : 3;
    const every = LABEL_EVERY[days.length] ?? 5;
    const step = Math.ceil(top / GRID_HOURS / 4) * GRID_HOURS;
    const grid = [];
    const numbers = [];
    for (let hours = GRID_HOURS; hours < top; hours += GRID_HOURS) {
      const at = 100 * hours / top;
      grid.push(b2`<i class="grid" style="bottom: ${at}%"></i>`);
      if ((top - hours) % step === 0)
        numbers.push(b2`<span class="look-plate scale" style="bottom: ${at}%">${hours} ${this.text("card.hours")}</span>`);
    }
    const dayText = (day) => this.dateText(day.time, { weekday: "short", day: "numeric", month: "numeric" });
    const drawn = series.some((entry) => entry.hours.some((value) => value !== null));
    return b2`
            <div class="chart">
                ${drawn ? b2`<div class="look-plot">
                              <div class="bars" style="gap: ${gap}px">
                                  ${grid}
                                  ${days.map((day, index) => {
      const known = series.some((entry) => entry.hours[index] !== null);
      const lines = known ? series.map((entry) => ({
        fill: fillOf(entry),
        name: entry.name,
        value: entry.hours[index] === null ? "\u2013" : this.duration(entry.hours[index] ?? 0)
      })) : [{ name: this.text("card.no_data"), value: "" }];
      const label = [dayText(day), ...lines.map((line) => `${line.name} ${line.value}`)].join(", ");
      return b2`<button
                                          class="day ${index === shown ? "shown" : ""}"
                                          aria-label=${label}
                                          aria-pressed=${index === shown}
                                          @click=${() => this.choose(day, today)}
                                          @pointermove=${(event) => this.showTip(event, { heading: dayText(day), lines })}
                                          @pointerleave=${this.hideTip}
                                      >
                                          <span class="stack" style="height: ${100 * totals[index] / top}%">
                                              ${series.map(
        (entry) => entry.hours[index] ? b2`<span
                                                            style="height: ${100 * entry.hours[index] / (totals[index] || 1)}%; background: ${fillOf(entry)}; --state: ${entry.color}"
                                                        ></span>` : A
      )}
                                          </span>
                                      </button>`;
    })}
                              </div>
                              ${numbers}
                              ${series.length > 1 ? b2`<span class="look-plate look-legend ${this.legendFits ? "" : "hidden"}">
                                            ${series.map((entry) => b2`<span class="key"><i class="swatch" style="background: ${fillOf(entry)}"></i>${entry.name}</span>`)}
                                        </span>` : A}
                          </div>` : b2`<div class="look-plot">${this.emptyPlot()}</div>`}
                <div class="dates" style="gap: ${gap}px">
                    ${days.map(
      (day, index) => b2`<span class=${index === days.length - 1 ? "last" : index === 0 ? "first" : ""}
                                >${(days.length - 1 - index) % every === 0 ? this.dateText(day.time, { day: "numeric", month: "numeric" }) : ""}</span
                            >`
    )}
                </div>
            </div>
        `;
  }
  /** What a chart without a single day says: that the recorder didn't answer, or that it has nothing. Before its answer, nothing. */
  emptyPlot() {
    const beside = this.lowPlot;
    if (this.failed) return problem("unavailable", this.text("common.fetch_failed"), { beside });
    if (!this.changes) return A;
    return nothingToShow("mdi:chart-bar", this.text("common.no_data"), { middle: true, beside });
  }
  choose(day, today) {
    const next = nextSelection(this.selected?.day.day, day.day, today);
    this.selected = next ? { day, on: today } : void 0;
  }
  /** The line: the first state's time today with the title and its share under it, and today's timeline at the right. */
  renderLine(entity, series, days) {
    const config = this.config;
    const first = series[0];
    const today = series.map((entry) => entry.hours.at(-1) ?? null);
    const counted = today.reduce((sum, value) => sum + (value ?? 0), 0);
    const share = series.length > 1 && counted > 0 ? ` \xB7 ${Math.round(100 * (today[0] ?? 0) / counted)} %` : "";
    const title = titleOf(config, this.entityName(entity));
    const width = this.narrow ? LINE_TIMELINE_PX.narrow : LINE_TIMELINE_PX.wide;
    const content = b2`${this.disc(first.color)}
            <div class="line-text">
                <span class="look-line-main">${today[0] === null ? "\u2013" : this.duration(today[0] ?? 0)} <small>${first.name}</small></span>
                <span class="line-sub">${title}${share}</span>
            </div>
            ${this.missingInfo(series)}
            <div class="line-timeline" style="width: ${width}px">${this.renderTimeline(series, days.at(-1), true, true)}</div>`;
    return b2`<ha-card class="line ${this.narrow ? "narrow" : ""}" style="height: ${heightOf(1)}px">
            ${this.tappable(config.entity, content, "look-line look-line-inset")} ${this.renderTip()}
        </ha-card>`;
  }
  /** A part that stands for an entity, which takes tap, hold and double tap, or the part alone with no tap. */
  tappable(entity, content, part2, style = "") {
    if (!entity || !isTappable(this.config)) return b2`<div class=${part2} style=${style}>${content}</div>`;
    const gestures = this.gesturesFor(entity);
    return b2`<div
            class="${part2} tap"
            style=${style}
            role="button"
            tabindex="0"
            @pointerdown=${(event) => {
      if (!event.target.closest(".look-ids-button, .look-ids")) gestures.pointerDown(event);
    }}
            @pointerup=${() => gestures.pointerUp()}
            @pointercancel=${() => gestures.pointerUp()}
            @pointerleave=${() => gestures.pointerUp()}
            @click=${() => gestures.click()}
            @keydown=${(event) => {
      if (event.target !== event.currentTarget || event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      gestures.click();
    }}
        >
            ${content}
        </div>`;
  }
  gesturesFor(entity) {
    let detector = this.gestures.get(entity);
    if (!detector) {
      detector = new GestureDetector(
        () => this.config,
        (gesture) => this.act(entity, gesture)
      );
      this.gestures.set(entity, detector);
    }
    return detector;
  }
  act(entity, gesture) {
    const { tap_action, hold_action, double_tap_action } = this.config ?? {};
    this.dispatchEvent(
      new CustomEvent("hass-action", {
        detail: { config: { entity, tap_action, hold_action, double_tap_action }, action: gesture },
        bubbles: true,
        composed: true
      })
    );
  }
  /** A popup by a mouse's pointer, kept inside the card. A touch has none, as a bar's tap shows its day. */
  showTip(event, tip) {
    if (event.pointerType !== "mouse") return;
    const card = this.renderRoot.querySelector("ha-card");
    if (!card) return;
    const box = card.getBoundingClientRect();
    this.tipAt = { x: event.clientX - box.left, y: event.clientY - box.top };
    const shown = this.renderRoot.querySelector(".look-tip");
    if (shown && JSON.stringify(tip) === JSON.stringify(this.tip)) shown.setAttribute("style", this.tipStyle(card));
    else this.tip = tip;
  }
  tipStyle(card) {
    const { x: x2, y: y3 } = this.tipAt;
    const width = card?.clientWidth ?? 0;
    const side = x2 > width / 2 ? `right: ${width - x2 + 12}px` : `left: ${x2 + 12}px`;
    return `${side}; bottom: ${(card?.clientHeight ?? 0) - y3 + 10}px`;
  }
  renderTip() {
    const tip = this.tip;
    if (!tip) return A;
    return b2`<div class="look-tip" style=${this.tipStyle(this.renderRoot.querySelector("ha-card"))}>
            ${tip.heading ? b2`<div class="tip-heading">${tip.heading}</div>` : A}
            ${tip.lines.map(
      (line) => b2`<div class="tip-line">
                        ${line.fill ? b2`<i class="swatch" style="background: ${line.fill}"></i>` : b2`<i class="swatch other"></i>`}
                        <span class="tip-name">${line.name}</span><b>${line.value}</b>
                    </div>`
    )}
        </div>`;
  }
  /** Hours as hours and minutes. */
  duration(hours) {
    const { hours: whole, minutes } = durationParts(hours);
    const h3 = this.text("card.hours");
    const min = this.text("card.minutes");
    return whole ? `${whole} ${h3} ${String(minutes).padStart(2, "0")} ${min}` : `${minutes} ${min}`;
  }
  /** A tile's time: its numbers large and its units small. */
  largeDuration(hours) {
    const { hours: whole, minutes } = durationParts(hours);
    const h3 = this.text("card.hours");
    const min = this.text("card.minutes");
    return whole ? b2`${whole}<small>${h3}</small>${String(minutes).padStart(2, "0")}<small>${min}</small>` : b2`${minutes}<small>${min}</small>`;
  }
  dateText(time, options) {
    return formatterOf(this.language(), this.hass?.config?.time_zone, options).format(new Date(time));
  }
  clock(time) {
    return this.dateText(time, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  }
  entityName(entity) {
    const name = this.hass?.formatEntityName?.(entity, [{ type: "device" }, { type: "entity" }]);
    return name || String(entity.attributes.friendly_name ?? entity.entity_id);
  }
  stateName(entity, entry) {
    return entry.name || this.hass?.formatEntityState?.(entity, entry.state) || entry.state;
  }
  text(key) {
    return translate(this.language(), key);
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
StateTimeCard.styles = [
  lookHeader,
  lookPills,
  lookPlot,
  lookTip,
  lookMessage,
  lookLine,
  i`
            :host {
                --plot-grid: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            ha-card {
                display: flex;
                flex-direction: column;
                box-sizing: border-box;
                position: relative;
                padding: calc(16px + var(--spare-edge, 0px)) 16px;
                gap: calc(${PART_GAP}px + var(--spare-gap, 0px));
                overflow: hidden;
                transition: none;
            }
            ha-card.narrow {
                padding-left: 12px;
                padding-right: 12px;
                padding-top: calc(12px + var(--spare-edge, 0px));
                padding-bottom: calc(12px + var(--spare-edge, 0px));
            }
            /* A popup over the line rises above the card, as a row has no room for it inside. */
            ha-card.line {
                padding: 0;
                gap: 0;
                overflow: visible;
            }
            .swatch {
                flex: none;
                display: inline-block;
                width: 8px;
                height: 8px;
                border-radius: 2px;
            }
            .swatch.other {
                background: repeating-linear-gradient(
                    135deg,
                    color-mix(in srgb, var(--secondary-text-color) 60%, transparent) 0 1.5px,
                    transparent 1.5px 4px
                );
                box-shadow: inset 0 0 0 1px var(--divider-color);
            }
            .tap {
                cursor: pointer;
            }
            .tap:focus-visible {
                outline: 2px solid var(--primary-color);
                outline-offset: 1px;
            }

            /* The header: a title that opens the entity, and the day at its right. */
            .title {
                flex: 1 1 auto;
                min-width: 0;
                display: flex;
                margin: 0 -6px;
                padding: 0 6px;
                border-radius: 8px;
            }
            .date {
                flex: none;
                font-size: 13px;
                color: var(--secondary-text-color);
                white-space: nowrap;
            }
            .date.chosen {
                color: var(--primary-color);
            }
            .stepper {
                flex: none;
                display: flex;
                align-items: center;
                margin-inline-end: -6px;
            }
            /* Centred on its capitals rather than its line box, so it is level with the chevrons. */
            .stepper .date {
                min-width: 56px;
                text-align: center;
                text-box: trim-both cap alphabetic;
            }
            .arrow {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 32px;
                height: 32px;
                padding: 0;
                border: none;
                border-radius: 50%;
                background: none;
                color: var(--secondary-text-color);
                cursor: pointer;
                --mdc-icon-size: 20px;
            }
            .arrow:disabled {
                opacity: 0.3;
                cursor: default;
            }
            .arrow:focus-visible {
                outline: 2px solid var(--primary-color);
                outline-offset: 1px;
            }

            /* Tiles: lines of three or two, each tile filled from the bottom by its share. */
            .tiles {
                flex: none;
                display: flex;
                flex-direction: column;
                gap: 8px;
            }
            .tile-line {
                display: grid;
                grid-template-columns: repeat(var(--per), minmax(0, 1fr));
                gap: 8px;
            }
            .tile-line.half {
                grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            }
            .tile {
                position: relative;
                overflow: hidden;
                display: flex;
                flex-direction: column;
                min-width: 0;
                box-sizing: border-box;
                padding: ${TILE.top}px 10px ${TILE.bottomBare}px;
                border: 1px solid color-mix(in srgb, var(--state) 45%, transparent);
                border-radius: 12px;
                background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            }
            .with-share .tile {
                padding-bottom: ${TILE.bottom}px;
            }
            .fill {
                position: absolute;
                inset: auto 0 0;
                pointer-events: none;
            }
            .tile > :not(.fill) {
                position: relative;
            }
            .tile-name {
                display: flex;
                align-items: center;
                gap: 5px;
                font-size: 12px;
                line-height: ${TILE.name}px;
                color: var(--secondary-text-color);
                white-space: nowrap;
            }
            .tile-name span,
            .list .name span {
                min-width: 0;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            /* The info button keeps the name's line as high as without it. */
            .tile-name .look-ids-button {
                margin: -4px 0;
            }
            .tile-time {
                height: ${TILE.time}px;
                text-align: center;
                font-size: var(--time-font);
                line-height: ${TILE.time}px;
                font-weight: 600;
                white-space: nowrap;
                font-variant-numeric: tabular-nums;
            }
            /* Its own line height, or the small units stretch the time's line. */
            .tile-time small {
                margin: 0 ${UNIT_MARGIN.after}px 0 ${UNIT_MARGIN.before}px;
                font-size: var(--unit-font);
                line-height: 1;
                font-weight: 400;
                color: var(--secondary-text-color);
            }
            .tile-time small:last-child {
                margin-inline-end: 0;
            }
            .tile-average {
                text-align: center;
                font-size: var(--average-font);
                line-height: ${TILE.average}px;
                color: var(--secondary-text-color);
                white-space: nowrap;
            }
            .tile-average b,
            .tip-line b {
                font-weight: 500;
                color: var(--primary-text-color);
            }
            .tile-share {
                margin-top: ${TILE.shareGap}px;
                text-align: center;
                font-size: 12px;
                line-height: ${TILE.share}px;
                font-weight: 600;
                font-variant-numeric: tabular-nums;
            }

            /* The list: a row a state under its headings. */
            .list {
                flex: none;
                display: grid;
                column-gap: 14px;
                font-size: 14px;
                line-height: 22px;
            }
            .list .head {
                font-size: 11px;
                line-height: 16px;
                color: var(--secondary-text-color);
                text-align: right;
            }
            .list .row {
                display: contents;
            }
            .list .name {
                display: flex;
                align-items: center;
                gap: 6px;
                min-width: 0;
                white-space: nowrap;
            }
            .list .time,
            .list .share,
            .list .average {
                text-align: right;
                white-space: nowrap;
                font-variant-numeric: tabular-nums;
            }
            .list .time {
                font-weight: 500;
            }
            .list .share,
            .list .average {
                color: var(--secondary-text-color);
            }
            .list .average {
                font-size: 12px;
            }

            /* The timeline. Time before now that no counted state covers is thin grey lines at 135°, against the stripes at 45° of a colour's second round. */
            .timeline {
                flex: none;
            }
            .track {
                position: relative;
                height: 14px;
                box-sizing: border-box;
                overflow: hidden;
                border: 1px solid var(--plot-border, color-mix(in srgb, var(--secondary-text-color) 22%, transparent));
                border-radius: 4px;
                background: var(--plot-ground, color-mix(in srgb, var(--secondary-text-color) 6%, transparent));
            }
            .slim .track {
                height: 12px;
                border-radius: 3px;
            }
            .past {
                position: absolute;
                inset: 0 auto 0 0;
                background: repeating-linear-gradient(
                    135deg,
                    color-mix(in srgb, var(--secondary-text-color) 32%, transparent) 0 1.5px,
                    transparent 1.5px 5px
                );
            }
            .segment {
                position: absolute;
                top: 0;
                bottom: 0;
                box-shadow: inset 0 0 0 1px var(--state);
                pointer-events: auto;
            }
            .segment.other {
                box-shadow: none;
            }
            .gone {
                position: absolute;
                inset: 0;
                padding: 0 6px;
                text-align: center;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                font-size: 10px;
                line-height: 12px;
                color: var(--secondary-text-color);
                pointer-events: none;
            }
            .ticks {
                position: relative;
                height: 18px;
                font-size: 10.5px;
                line-height: 18px;
                color: var(--secondary-text-color);
            }
            .ticks span {
                position: absolute;
                transform: translateX(-50%);
            }
            .ticks span:first-child {
                transform: none;
            }
            .ticks span:last-child {
                transform: translateX(-100%);
            }

            /* The chart takes what the rows leave. */
            .chart {
                flex: 1 1 auto;
                min-height: 0;
                display: flex;
                flex-direction: column;
            }
            .look-plot {
                flex: 1 1 auto;
                min-height: 0;
            }
            .bars {
                position: absolute;
                inset: 0;
                display: flex;
                padding: 0 4px;
            }
            .day {
                position: relative;
                flex: 1;
                min-width: 0;
                display: flex;
                flex-direction: column-reverse;
                padding: 0;
                border: none;
                border-radius: 2px;
                background: none;
                font: inherit;
                cursor: pointer;
            }
            .stack {
                display: flex;
                flex-direction: column-reverse;
                overflow: hidden;
                border-radius: 2px 2px 0 0;
            }
            /* Each part framed in its own colour, so a striped one keeps its edge against its neighbours. */
            .stack > span {
                flex: none;
                box-shadow: inset 0 0 0 1px var(--state);
            }
            /* The day the figures and the timeline show: the hover's tint, fainter. */
            .day.shown {
                background: color-mix(in srgb, var(--secondary-text-color) 7%, transparent);
            }
            .day:focus-visible {
                outline: 2px solid var(--primary-color);
                outline-offset: -2px;
            }
            .grid {
                position: absolute;
                left: 0;
                right: 0;
                border-top: 1px solid var(--plot-grid);
                pointer-events: none;
            }
            .scale {
                left: ${PLATE_GAP}px;
                transform: translateY(50%);
                font-variant-numeric: tabular-nums;
            }
            .look-legend {
                top: ${PLATE_GAP}px;
                right: ${PLATE_GAP}px;
                white-space: nowrap;
            }
            /* Measured while hidden, so it comes back once it fits. */
            .look-legend.hidden {
                visibility: hidden;
            }
            .key {
                display: inline-flex;
                align-items: center;
                gap: 5px;
            }
            .dates {
                position: relative;
                display: flex;
                height: 18px;
                padding: 0 5px;
                font-size: 10.5px;
                line-height: 18px;
                color: var(--secondary-text-color);
            }
            .dates span {
                flex: 1;
                min-width: 0;
                display: flex;
                justify-content: center;
                white-space: nowrap;
            }
            .dates .first {
                justify-content: flex-start;
            }
            .dates .last {
                justify-content: flex-end;
            }

            /* The popup: a line a state with its colour. */
            .look-tip {
                white-space: nowrap;
            }
            .tip-heading {
                font-weight: 600;
            }
            .tip-line {
                display: flex;
                align-items: center;
                gap: 6px;
            }
            .tip-name {
                flex: 1;
                margin-inline-end: 10px;
            }
            .tip-line b {
                font-variant-numeric: tabular-nums;
            }

            /* The line. Its focus ring stays inside the card's corners, as the card no longer clips it. */
            .look-line.tap:focus-visible {
                outline-offset: -2px;
                border-radius: calc(var(--ha-card-border-radius, 12px) - 1px);
            }
            .line-text {
                flex: 0 1 auto;
                min-width: 0;
                display: flex;
                flex-direction: column;
            }
            .line .look-line-main {
                line-height: 16px;
                font-weight: 500;
            }
            .look-line-main small {
                font-size: 13px;
                font-weight: 400;
                color: var(--secondary-text-color);
            }
            .line-sub {
                font-size: 12px;
                line-height: 14px;
                color: var(--secondary-text-color);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .line-timeline {
                flex: none;
                margin-inline-start: auto;
            }

            @media (hover: hover) {
                .title.tap:hover,
                .arrow:not(:disabled):hover {
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }
                .arrow:not(:disabled):hover {
                    color: var(--primary-text-color);
                }
                /* A tile is filled already, so it answers with its border. */
                .tile.tap:hover {
                    border-color: var(--secondary-text-color);
                }
                .list .row.tap:hover > * {
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }
                .day:hover {
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }
            }
        `
];
__decorateClass([
  n4({ attribute: false })
], StateTimeCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], StateTimeCard.prototype, "layout", 2);
__decorateClass([
  r5()
], StateTimeCard.prototype, "config", 2);
__decorateClass([
  r5()
], StateTimeCard.prototype, "range", 2);
__decorateClass([
  r5()
], StateTimeCard.prototype, "changes", 2);
__decorateClass([
  r5()
], StateTimeCard.prototype, "counterRows", 2);
__decorateClass([
  r5()
], StateTimeCard.prototype, "now", 2);
__decorateClass([
  r5()
], StateTimeCard.prototype, "selected", 2);
__decorateClass([
  r5()
], StateTimeCard.prototype, "dayChanges", 2);
__decorateClass([
  r5()
], StateTimeCard.prototype, "failed", 2);
__decorateClass([
  r5()
], StateTimeCard.prototype, "narrow", 2);
__decorateClass([
  r5()
], StateTimeCard.prototype, "lowPlot", 2);
__decorateClass([
  r5()
], StateTimeCard.prototype, "headroom", 2);
__decorateClass([
  r5()
], StateTimeCard.prototype, "legendFits", 2);
__decorateClass([
  r5()
], StateTimeCard.prototype, "timeFont", 2);
__decorateClass([
  r5()
], StateTimeCard.prototype, "averageFont", 2);
__decorateClass([
  r5()
], StateTimeCard.prototype, "tip", 2);
if (!customElements.get("state-time-card")) {
  customElements.define("state-time-card", StateTimeCard);
  const registry = window;
  registry.customCards = registry.customCards ?? [];
  registry.customCards.push({
    type: "state-time-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/state-time-card",
    preview: true
  });
  console.info(
    `%c  STATE-TIME-CARD 
%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray"
  );
}
export {
  StateTimeCard,
  averageOf,
  durationParts,
  orderOf,
  stubConfig,
  titleOf
};
