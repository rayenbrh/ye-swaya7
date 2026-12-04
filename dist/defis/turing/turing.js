function Xg(s) {
  return s && s.__esModule && Object.prototype.hasOwnProperty.call(s, "default") ? s.default : s;
}
var Rr = { exports: {} }, du = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var z0;
function Zg() {
  if (z0) return du;
  z0 = 1;
  var s = Symbol.for("react.transitional.element"), d = Symbol.for("react.fragment");
  function m(r, b, z) {
    var q = null;
    if (z !== void 0 && (q = "" + z), b.key !== void 0 && (q = "" + b.key), "key" in b) {
      z = {};
      for (var C in b)
        C !== "key" && (z[C] = b[C]);
    } else z = b;
    return b = z.ref, {
      $$typeof: s,
      type: r,
      key: q,
      ref: b !== void 0 ? b : null,
      props: z
    };
  }
  return du.Fragment = d, du.jsx = m, du.jsxs = m, du;
}
var E0;
function Jg() {
  return E0 || (E0 = 1, Rr.exports = Zg()), Rr.exports;
}
var f = Jg(), Dr = { exports: {} }, mu = {}, qr = { exports: {} }, Ur = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var _0;
function Kg() {
  return _0 || (_0 = 1, (function(s) {
    function d(w, ee) {
      var te = w.length;
      w.push(ee);
      e: for (; 0 < te; ) {
        var _e = te - 1 >>> 1, Te = w[_e];
        if (0 < b(Te, ee))
          w[_e] = ee, w[te] = Te, te = _e;
        else break e;
      }
    }
    function m(w) {
      return w.length === 0 ? null : w[0];
    }
    function r(w) {
      if (w.length === 0) return null;
      var ee = w[0], te = w.pop();
      if (te !== ee) {
        w[0] = te;
        e: for (var _e = 0, Te = w.length, ot = Te >>> 1; _e < ot; ) {
          var qe = 2 * (_e + 1) - 1, It = w[qe], g = qe + 1, D = w[g];
          if (0 > b(It, te))
            g < Te && 0 > b(D, It) ? (w[_e] = D, w[g] = te, _e = g) : (w[_e] = It, w[qe] = te, _e = qe);
          else if (g < Te && 0 > b(D, te))
            w[_e] = D, w[g] = te, _e = g;
          else break e;
        }
      }
      return ee;
    }
    function b(w, ee) {
      var te = w.sortIndex - ee.sortIndex;
      return te !== 0 ? te : w.id - ee.id;
    }
    if (s.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var z = performance;
      s.unstable_now = function() {
        return z.now();
      };
    } else {
      var q = Date, C = q.now();
      s.unstable_now = function() {
        return q.now() - C;
      };
    }
    var x = [], R = [], A = 1, v = null, N = 3, U = !1, Y = !1, L = !1, H = !1, G = typeof setTimeout == "function" ? setTimeout : null, Q = typeof clearTimeout == "function" ? clearTimeout : null, V = typeof setImmediate < "u" ? setImmediate : null;
    function F(w) {
      for (var ee = m(R); ee !== null; ) {
        if (ee.callback === null) r(R);
        else if (ee.startTime <= w)
          r(R), ee.sortIndex = ee.expirationTime, d(x, ee);
        else break;
        ee = m(R);
      }
    }
    function ie(w) {
      if (L = !1, F(w), !Y)
        if (m(x) !== null)
          Y = !0, X || (X = !0, Ye());
        else {
          var ee = m(R);
          ee !== null && Ge(ie, ee.startTime - w);
        }
    }
    var X = !1, Z = -1, ne = 5, Ce = -1;
    function Xe() {
      return H ? !0 : !(s.unstable_now() - Ce < ne);
    }
    function ke() {
      if (H = !1, X) {
        var w = s.unstable_now();
        Ce = w;
        var ee = !0;
        try {
          e: {
            Y = !1, L && (L = !1, Q(Z), Z = -1), U = !0;
            var te = N;
            try {
              t: {
                for (F(w), v = m(x); v !== null && !(v.expirationTime > w && Xe()); ) {
                  var _e = v.callback;
                  if (typeof _e == "function") {
                    v.callback = null, N = v.priorityLevel;
                    var Te = _e(
                      v.expirationTime <= w
                    );
                    if (w = s.unstable_now(), typeof Te == "function") {
                      v.callback = Te, F(w), ee = !0;
                      break t;
                    }
                    v === m(x) && r(x), F(w);
                  } else r(x);
                  v = m(x);
                }
                if (v !== null) ee = !0;
                else {
                  var ot = m(R);
                  ot !== null && Ge(
                    ie,
                    ot.startTime - w
                  ), ee = !1;
                }
              }
              break e;
            } finally {
              v = null, N = te, U = !1;
            }
            ee = void 0;
          }
        } finally {
          ee ? Ye() : X = !1;
        }
      }
    }
    var Ye;
    if (typeof V == "function")
      Ye = function() {
        V(ke);
      };
    else if (typeof MessageChannel < "u") {
      var Ut = new MessageChannel(), Kt = Ut.port2;
      Ut.port1.onmessage = ke, Ye = function() {
        Kt.postMessage(null);
      };
    } else
      Ye = function() {
        G(ke, 0);
      };
    function Ge(w, ee) {
      Z = G(function() {
        w(s.unstable_now());
      }, ee);
    }
    s.unstable_IdlePriority = 5, s.unstable_ImmediatePriority = 1, s.unstable_LowPriority = 4, s.unstable_NormalPriority = 3, s.unstable_Profiling = null, s.unstable_UserBlockingPriority = 2, s.unstable_cancelCallback = function(w) {
      w.callback = null;
    }, s.unstable_forceFrameRate = function(w) {
      0 > w || 125 < w ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : ne = 0 < w ? Math.floor(1e3 / w) : 5;
    }, s.unstable_getCurrentPriorityLevel = function() {
      return N;
    }, s.unstable_next = function(w) {
      switch (N) {
        case 1:
        case 2:
        case 3:
          var ee = 3;
          break;
        default:
          ee = N;
      }
      var te = N;
      N = ee;
      try {
        return w();
      } finally {
        N = te;
      }
    }, s.unstable_requestPaint = function() {
      H = !0;
    }, s.unstable_runWithPriority = function(w, ee) {
      switch (w) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          w = 3;
      }
      var te = N;
      N = w;
      try {
        return ee();
      } finally {
        N = te;
      }
    }, s.unstable_scheduleCallback = function(w, ee, te) {
      var _e = s.unstable_now();
      switch (typeof te == "object" && te !== null ? (te = te.delay, te = typeof te == "number" && 0 < te ? _e + te : _e) : te = _e, w) {
        case 1:
          var Te = -1;
          break;
        case 2:
          Te = 250;
          break;
        case 5:
          Te = 1073741823;
          break;
        case 4:
          Te = 1e4;
          break;
        default:
          Te = 5e3;
      }
      return Te = te + Te, w = {
        id: A++,
        callback: ee,
        priorityLevel: w,
        startTime: te,
        expirationTime: Te,
        sortIndex: -1
      }, te > _e ? (w.sortIndex = te, d(R, w), m(x) === null && w === m(R) && (L ? (Q(Z), Z = -1) : L = !0, Ge(ie, te - _e))) : (w.sortIndex = Te, d(x, w), Y || U || (Y = !0, X || (X = !0, Ye()))), w;
    }, s.unstable_shouldYield = Xe, s.unstable_wrapCallback = function(w) {
      var ee = N;
      return function() {
        var te = N;
        N = ee;
        try {
          return w.apply(this, arguments);
        } finally {
          N = te;
        }
      };
    };
  })(Ur)), Ur;
}
var A0;
function Ig() {
  return A0 || (A0 = 1, qr.exports = Kg()), qr.exports;
}
var Hr = { exports: {} }, ue = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var N0;
function $g() {
  if (N0) return ue;
  N0 = 1;
  var s = Symbol.for("react.transitional.element"), d = Symbol.for("react.portal"), m = Symbol.for("react.fragment"), r = Symbol.for("react.strict_mode"), b = Symbol.for("react.profiler"), z = Symbol.for("react.consumer"), q = Symbol.for("react.context"), C = Symbol.for("react.forward_ref"), x = Symbol.for("react.suspense"), R = Symbol.for("react.memo"), A = Symbol.for("react.lazy"), v = Symbol.for("react.activity"), N = Symbol.for("react.view_transition"), U = Symbol.iterator;
  function Y(g) {
    return g === null || typeof g != "object" ? null : (g = U && g[U] || g["@@iterator"], typeof g == "function" ? g : null);
  }
  var L = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, H = Object.assign, G = {};
  function Q(g, D, $) {
    this.props = g, this.context = D, this.refs = G, this.updater = $ || L;
  }
  Q.prototype.isReactComponent = {}, Q.prototype.setState = function(g, D) {
    if (typeof g != "object" && typeof g != "function" && g != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, g, D, "setState");
  }, Q.prototype.forceUpdate = function(g) {
    this.updater.enqueueForceUpdate(this, g, "forceUpdate");
  };
  function V() {
  }
  V.prototype = Q.prototype;
  function F(g, D, $) {
    this.props = g, this.context = D, this.refs = G, this.updater = $ || L;
  }
  var ie = F.prototype = new V();
  ie.constructor = F, H(ie, Q.prototype), ie.isPureReactComponent = !0;
  var X = Array.isArray;
  function Z() {
  }
  var ne = { H: null, A: null, T: null, S: null }, Ce = Object.prototype.hasOwnProperty;
  function Xe(g, D, $) {
    var W = $.ref;
    return {
      $$typeof: s,
      type: g,
      key: D,
      ref: W !== void 0 ? W : null,
      props: $
    };
  }
  function ke(g, D) {
    return Xe(g.type, D, g.props);
  }
  function Ye(g) {
    return typeof g == "object" && g !== null && g.$$typeof === s;
  }
  function Ut(g) {
    var D = { "=": "=0", ":": "=2" };
    return "$" + g.replace(/[=:]/g, function($) {
      return D[$];
    });
  }
  var Kt = /\/+/g;
  function Ge(g, D) {
    return typeof g == "object" && g !== null && g.key != null ? Ut("" + g.key) : D.toString(36);
  }
  function w(g) {
    switch (g.status) {
      case "fulfilled":
        return g.value;
      case "rejected":
        throw g.reason;
      default:
        switch (typeof g.status == "string" ? g.then(Z, Z) : (g.status = "pending", g.then(
          function(D) {
            g.status === "pending" && (g.status = "fulfilled", g.value = D);
          },
          function(D) {
            g.status === "pending" && (g.status = "rejected", g.reason = D);
          }
        )), g.status) {
          case "fulfilled":
            return g.value;
          case "rejected":
            throw g.reason;
        }
    }
    throw g;
  }
  function ee(g, D, $, W, ge) {
    var ye = typeof g;
    (ye === "undefined" || ye === "boolean") && (g = null);
    var be = !1;
    if (g === null) be = !0;
    else
      switch (ye) {
        case "bigint":
        case "string":
        case "number":
          be = !0;
          break;
        case "object":
          switch (g.$$typeof) {
            case s:
            case d:
              be = !0;
              break;
            case A:
              return be = g._init, ee(
                be(g._payload),
                D,
                $,
                W,
                ge
              );
          }
      }
    if (be)
      return ge = ge(g), be = W === "" ? "." + Ge(g, 0) : W, X(ge) ? ($ = "", be != null && ($ = be.replace(Kt, "$&/") + "/"), ee(ge, D, $, "", function(J) {
        return J;
      })) : ge != null && (Ye(ge) && (ge = ke(
        ge,
        $ + (ge.key == null || g && g.key === ge.key ? "" : ("" + ge.key).replace(
          Kt,
          "$&/"
        ) + "/") + be
      )), D.push(ge)), 1;
    be = 0;
    var k = W === "" ? "." : W + ":";
    if (X(g))
      for (var ae = 0; ae < g.length; ae++)
        W = g[ae], ye = k + Ge(W, ae), be += ee(
          W,
          D,
          $,
          ye,
          ge
        );
    else if (ae = Y(g), typeof ae == "function")
      for (g = ae.call(g), ae = 0; !(W = g.next()).done; )
        W = W.value, ye = k + Ge(W, ae++), be += ee(
          W,
          D,
          $,
          ye,
          ge
        );
    else if (ye === "object") {
      if (typeof g.then == "function")
        return ee(
          w(g),
          D,
          $,
          W,
          ge
        );
      throw D = String(g), Error(
        "Objects are not valid as a React child (found: " + (D === "[object Object]" ? "object with keys {" + Object.keys(g).join(", ") + "}" : D) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return be;
  }
  function te(g, D, $) {
    if (g == null) return g;
    var W = [], ge = 0;
    return ee(g, W, "", "", function(ye) {
      return D.call($, ye, ge++);
    }), W;
  }
  function _e(g) {
    if (g._status === -1) {
      var D = g._result, $ = D();
      $.then(
        function(W) {
          (g._status === 0 || g._status === -1) && (g._status = 1, g._result = W, $.status === void 0 && ($.status = "fulfilled", $.value = W));
        },
        function(W) {
          (g._status === 0 || g._status === -1) && (g._status = 2, g._result = W, $.status === void 0 && ($.status = "rejected", $.reason = W));
        }
      ), g._status === -1 && (g._status = 0, g._result = $);
    }
    if (g._status === 1) return g._result.default;
    throw g._result;
  }
  var Te = typeof reportError == "function" ? reportError : function(g) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var D = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof g == "object" && g !== null && typeof g.message == "string" ? String(g.message) : String(g),
        error: g
      });
      if (!window.dispatchEvent(D)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", g);
      return;
    }
    console.error(g);
  };
  function ot(g) {
    var D = ne.T, $ = {};
    $.types = D !== null ? D.types : null, ne.T = $;
    try {
      var W = g(), ge = ne.S;
      ge !== null && ge($, W), typeof W == "object" && W !== null && typeof W.then == "function" && W.then(Z, Te);
    } catch (ye) {
      Te(ye);
    } finally {
      D !== null && $.types !== null && (D.types = $.types), ne.T = D;
    }
  }
  function qe(g) {
    var D = ne.T;
    if (D !== null) {
      var $ = D.types;
      $ === null ? D.types = [g] : $.indexOf(g) === -1 && $.push(g);
    } else ot(qe.bind(null, g));
  }
  var It = {
    map: te,
    forEach: function(g, D, $) {
      te(
        g,
        function() {
          D.apply(this, arguments);
        },
        $
      );
    },
    count: function(g) {
      var D = 0;
      return te(g, function() {
        D++;
      }), D;
    },
    toArray: function(g) {
      return te(g, function(D) {
        return D;
      }) || [];
    },
    only: function(g) {
      if (!Ye(g))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return g;
    }
  };
  return ue.Activity = v, ue.Children = It, ue.Component = Q, ue.Fragment = m, ue.Profiler = b, ue.PureComponent = F, ue.StrictMode = r, ue.Suspense = x, ue.ViewTransition = N, ue.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ne, ue.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(g) {
      return ne.H.useMemoCache(g);
    }
  }, ue.addTransitionType = qe, ue.cache = function(g) {
    return function() {
      return g.apply(null, arguments);
    };
  }, ue.cacheSignal = function() {
    return null;
  }, ue.cloneElement = function(g, D, $) {
    if (g == null)
      throw Error(
        "The argument must be a React element, but you passed " + g + "."
      );
    var W = H({}, g.props), ge = g.key;
    if (D != null)
      for (ye in D.key !== void 0 && (ge = "" + D.key), D)
        !Ce.call(D, ye) || ye === "key" || ye === "__self" || ye === "__source" || ye === "ref" && D.ref === void 0 || (W[ye] = D[ye]);
    var ye = arguments.length - 2;
    if (ye === 1) W.children = $;
    else if (1 < ye) {
      for (var be = Array(ye), k = 0; k < ye; k++)
        be[k] = arguments[k + 2];
      W.children = be;
    }
    return Xe(g.type, ge, W);
  }, ue.createContext = function(g) {
    return g = {
      $$typeof: q,
      _currentValue: g,
      _currentValue2: g,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, g.Provider = g, g.Consumer = {
      $$typeof: z,
      _context: g
    }, g;
  }, ue.createElement = function(g, D, $) {
    var W, ge = {}, ye = null;
    if (D != null)
      for (W in D.key !== void 0 && (ye = "" + D.key), D)
        Ce.call(D, W) && W !== "key" && W !== "__self" && W !== "__source" && (ge[W] = D[W]);
    var be = arguments.length - 2;
    if (be === 1) ge.children = $;
    else if (1 < be) {
      for (var k = Array(be), ae = 0; ae < be; ae++)
        k[ae] = arguments[ae + 2];
      ge.children = k;
    }
    if (g && g.defaultProps)
      for (W in be = g.defaultProps, be)
        ge[W] === void 0 && (ge[W] = be[W]);
    return Xe(g, ye, ge);
  }, ue.createRef = function() {
    return { current: null };
  }, ue.forwardRef = function(g) {
    return { $$typeof: C, render: g };
  }, ue.isValidElement = Ye, ue.lazy = function(g) {
    return {
      $$typeof: A,
      _payload: { _status: -1, _result: g },
      _init: _e
    };
  }, ue.memo = function(g, D) {
    return {
      $$typeof: R,
      type: g,
      compare: D === void 0 ? null : D
    };
  }, ue.startTransition = ot, ue.unstable_useCacheRefresh = function() {
    return ne.H.useCacheRefresh();
  }, ue.use = function(g) {
    return ne.H.use(g);
  }, ue.useActionState = function(g, D, $) {
    return ne.H.useActionState(g, D, $);
  }, ue.useCallback = function(g, D) {
    return ne.H.useCallback(g, D);
  }, ue.useContext = function(g) {
    return ne.H.useContext(g);
  }, ue.useDebugValue = function() {
  }, ue.useDeferredValue = function(g, D) {
    return ne.H.useDeferredValue(g, D);
  }, ue.useEffect = function(g, D) {
    return ne.H.useEffect(g, D);
  }, ue.useEffectEvent = function(g) {
    return ne.H.useEffectEvent(g);
  }, ue.useId = function() {
    return ne.H.useId();
  }, ue.useImperativeHandle = function(g, D, $) {
    return ne.H.useImperativeHandle(g, D, $);
  }, ue.useInsertionEffect = function(g, D) {
    return ne.H.useInsertionEffect(g, D);
  }, ue.useLayoutEffect = function(g, D) {
    return ne.H.useLayoutEffect(g, D);
  }, ue.useMemo = function(g, D) {
    return ne.H.useMemo(g, D);
  }, ue.useOptimistic = function(g, D) {
    return ne.H.useOptimistic(g, D);
  }, ue.useReducer = function(g, D, $) {
    return ne.H.useReducer(g, D, $);
  }, ue.useRef = function(g) {
    return ne.H.useRef(g);
  }, ue.useState = function(g) {
    return ne.H.useState(g);
  }, ue.useSyncExternalStore = function(g, D, $) {
    return ne.H.useSyncExternalStore(
      g,
      D,
      $
    );
  }, ue.useTransition = function() {
    return ne.H.useTransition();
  }, ue.version = "19.3.1", ue;
}
var x0;
function Jr() {
  return x0 || (x0 = 1, Hr.exports = $g()), Hr.exports;
}
var Br = { exports: {} }, rt = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var O0;
function Fg() {
  if (O0) return rt;
  O0 = 1;
  var s = Jr();
  function d(A) {
    var v = "https://react.dev/errors/" + A;
    if (1 < arguments.length) {
      v += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var N = 2; N < arguments.length; N++)
        v += "&args[]=" + encodeURIComponent(arguments[N]);
    }
    return "Minified React error #" + A + "; visit " + v + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function m() {
  }
  var r = {
    d: {
      f: m,
      r: function() {
        throw Error(d(522));
      },
      D: m,
      C: m,
      L: m,
      m,
      X: m,
      S: m,
      M: m
    },
    p: 0,
    findDOMNode: null
  }, b = Symbol.for("react.portal"), z = Symbol.for("react.recoverable"), q = Symbol.for("react.optimistic_key");
  function C(A, v, N) {
    var U = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: b,
      key: U == null ? null : U === q ? q : "" + U,
      children: A,
      containerInfo: v,
      implementation: N
    };
  }
  var x = s.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function R(A, v) {
    if (A === "font") return "";
    if (typeof v == "string")
      return v === "use-credentials" ? v : "";
  }
  return rt.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = r, rt.browser = function(A) {
    return { $$typeof: z, _reason: A };
  }, rt.createPortal = function(A, v) {
    var N = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!v || v.nodeType !== 1 && v.nodeType !== 9 && v.nodeType !== 11)
      throw Error(d(299));
    return C(A, v, null, N);
  }, rt.flushSync = function(A) {
    var v = x.T, N = r.p;
    try {
      if (x.T = null, r.p = 2, A) return A();
    } finally {
      x.T = v, r.p = N, r.d.f();
    }
  }, rt.preconnect = function(A, v) {
    typeof A == "string" && (v ? (v = v.crossOrigin, v = typeof v == "string" ? v === "use-credentials" ? v : "" : void 0) : v = null, r.d.C(A, v));
  }, rt.prefetchDNS = function(A) {
    typeof A == "string" && r.d.D(A);
  }, rt.preinit = function(A, v) {
    if (typeof A == "string" && v && typeof v.as == "string") {
      var N = v.as, U = R(N, v.crossOrigin), Y = typeof v.integrity == "string" ? v.integrity : void 0, L = typeof v.fetchPriority == "string" ? v.fetchPriority : void 0;
      N === "style" ? r.d.S(
        A,
        typeof v.precedence == "string" ? v.precedence : void 0,
        {
          crossOrigin: U,
          integrity: Y,
          fetchPriority: L
        }
      ) : N === "script" && r.d.X(A, {
        crossOrigin: U,
        integrity: Y,
        fetchPriority: L,
        nonce: typeof v.nonce == "string" ? v.nonce : void 0
      });
    }
  }, rt.preinitModule = function(A, v) {
    if (typeof A == "string")
      if (typeof v == "object" && v !== null) {
        if (v.as == null || v.as === "script") {
          var N = R(
            v.as,
            v.crossOrigin
          );
          r.d.M(A, {
            crossOrigin: N,
            integrity: typeof v.integrity == "string" ? v.integrity : void 0,
            nonce: typeof v.nonce == "string" ? v.nonce : void 0,
            fetchPriority: typeof v.fetchPriority == "string" ? v.fetchPriority : void 0
          });
        }
      } else v == null && r.d.M(A);
  }, rt.preload = function(A, v) {
    if (typeof A == "string" && typeof v == "object" && v !== null && typeof v.as == "string") {
      var N = v.as, U = R(N, v.crossOrigin);
      r.d.L(A, N, {
        crossOrigin: U,
        integrity: typeof v.integrity == "string" ? v.integrity : void 0,
        nonce: typeof v.nonce == "string" ? v.nonce : void 0,
        type: typeof v.type == "string" ? v.type : void 0,
        fetchPriority: typeof v.fetchPriority == "string" ? v.fetchPriority : void 0,
        referrerPolicy: typeof v.referrerPolicy == "string" ? v.referrerPolicy : void 0,
        imageSrcSet: typeof v.imageSrcSet == "string" ? v.imageSrcSet : void 0,
        imageSizes: typeof v.imageSizes == "string" ? v.imageSizes : void 0,
        media: typeof v.media == "string" ? v.media : void 0
      });
    }
  }, rt.preloadModule = function(A, v) {
    if (typeof A == "string")
      if (v) {
        var N = R(v.as, v.crossOrigin);
        r.d.m(A, {
          as: typeof v.as == "string" && v.as !== "script" ? v.as : void 0,
          crossOrigin: N,
          integrity: typeof v.integrity == "string" ? v.integrity : void 0,
          nonce: typeof v.nonce == "string" ? v.nonce : void 0,
          fetchPriority: typeof v.fetchPriority == "string" ? v.fetchPriority : void 0
        });
      } else r.d.m(A);
  }, rt.requestFormReset = function(A) {
    r.d.r(A);
  }, rt.unstable_batchedUpdates = function(A, v) {
    return A(v);
  }, rt.useFormState = function(A, v, N) {
    return x.H.useFormState(A, v, N);
  }, rt.useFormStatus = function() {
    return x.H.useHostTransitionStatus();
  }, rt.version = "19.3.1", rt;
}
var j0;
function kg() {
  if (j0) return Br.exports;
  j0 = 1;
  function s() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(s);
      } catch (d) {
        console.error(d);
      }
  }
  return s(), Br.exports = Fg(), Br.exports;
}
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var M0;
function Wg() {
  if (M0) return mu;
  M0 = 1;
  var s = Ig(), d = Jr(), m = kg();
  function r(e) {
    var t = "https://react.dev/errors/" + e;
    if (1 < arguments.length) {
      t += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var l = 2; l < arguments.length; l++)
        t += "&args[]=" + encodeURIComponent(arguments[l]);
    }
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function b(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
  }
  function z(e) {
    for (var t = e, l = t; l && !l.alternate; )
      t = l, (t.flags & 4098) !== 0 && (e = t.return), l = t.return;
    for (; t.return; ) t = t.return;
    return t.tag === 3 ? e : null;
  }
  function q(e) {
    if (e.tag === 13) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function C(e) {
    if (e.tag === 31) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function x(e) {
    if (z(e) !== e)
      throw Error(r(188));
  }
  function R(e) {
    var t = e.alternate;
    if (!t) {
      if (t = z(e), t === null) throw Error(r(188));
      return t !== e ? null : e;
    }
    for (var l = e, a = t; ; ) {
      var n = l.return;
      if (n === null) break;
      var u = n.alternate;
      if (u === null) {
        if (a = n.return, a !== null) {
          l = a;
          continue;
        }
        break;
      }
      if (n.child === u.child) {
        for (u = n.child; u; ) {
          if (u === l) return x(n), e;
          if (u === a) return x(n), t;
          u = u.sibling;
        }
        throw Error(r(188));
      }
      if (l.return !== a.return) l = n, a = u;
      else {
        for (var i = !1, c = n.child; c; ) {
          if (c === l) {
            i = !0, l = n, a = u;
            break;
          }
          if (c === a) {
            i = !0, a = n, l = u;
            break;
          }
          c = c.sibling;
        }
        if (!i) {
          for (c = u.child; c; ) {
            if (c === l) {
              i = !0, l = u, a = n;
              break;
            }
            if (c === a) {
              i = !0, a = u, l = n;
              break;
            }
            c = c.sibling;
          }
          if (!i) throw Error(r(189));
        }
      }
      if (l.alternate !== a) throw Error(r(190));
    }
    if (l.tag !== 3) throw Error(r(188));
    return l.stateNode.current === l ? e : t;
  }
  function A(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e;
    for (e = e.child; e !== null; ) {
      if (t = A(e), t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  function v(e, t, l, a, n, u) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && l(e, a, n, u) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && v(
        e.child,
        t,
        l,
        a,
        n,
        u
      ))
        return !0;
      e = e.sibling;
    }
    return !1;
  }
  function N(e) {
    for (e = e.return; e !== null; ) {
      if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
      e = e.return;
    }
    return null;
  }
  function U(e) {
    var t = !1;
    for (e = e.return; e !== null && (e.tag === 4 && (t = !0), !(e.tag === 3 || e.tag === 5 || e.tag === 27)); )
      e = e.return;
    return t;
  }
  function Y(e) {
    var t = [null, null], l = N(e);
    return l === null || L(
      t,
      e,
      l.child,
      { foundSelf: !1 }
    ), t;
  }
  function L(e, t, l, a) {
    for (; l !== null; ) {
      if (l === t) a.foundSelf = !0;
      else if (l.tag === 5 || l.tag === 27 || l.tag === 6) {
        if (a.foundSelf) return e[1] = l, !0;
        e[0] = l;
      } else if ((l.tag !== 22 || l.memoizedState === null) && L(
        e,
        t,
        l.child,
        a
      ))
        return !0;
      l = l.sibling;
    }
    return !1;
  }
  function H(e) {
    switch (e.tag) {
      case 5:
      case 27:
      case 6:
        return e.stateNode;
      case 3:
        return e.stateNode.containerInfo;
      default:
        throw Error(r(559));
    }
  }
  var G = null, Q = null;
  function V(e, t, l) {
    return e === l ? !0 : e === t ? (G = e, !0) : !1;
  }
  function F(e, t, l) {
    return e === l ? (Q = e, !1) : e === t ? (Q !== null && (G = e), !0) : !1;
  }
  function ie(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function X(e, t, l) {
    for (var a = 0, n = e; n; n = l(n)) a++;
    n = 0;
    for (var u = t; u; u = l(u)) n++;
    for (; 0 < a - n; ) e = l(e), a--;
    for (; 0 < n - a; ) t = l(t), n--;
    for (; a--; ) {
      if (e === t || t !== null && e === t.alternate)
        return e;
      e = l(e), t = l(t);
    }
    return null;
  }
  var Z = Object.assign, ne = Symbol.for("react.element"), Ce = Symbol.for("react.transitional.element"), Xe = Symbol.for("react.portal"), ke = Symbol.for("react.fragment"), Ye = Symbol.for("react.strict_mode"), Ut = Symbol.for("react.profiler"), Kt = Symbol.for("react.consumer"), Ge = Symbol.for("react.context"), w = Symbol.for("react.forward_ref"), ee = Symbol.for("react.suspense"), te = Symbol.for("react.suspense_list"), _e = Symbol.for("react.memo"), Te = Symbol.for("react.lazy"), ot = Symbol.for("react.activity"), qe = Symbol.for("react.legacy_hidden"), It = Symbol.for("react.memo_cache_sentinel"), g = Symbol.for("react.view_transition"), D = Symbol.for("react.recoverable"), $ = Symbol.iterator;
  function W(e) {
    return e === null || typeof e != "object" ? null : (e = $ && e[$] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var ge = Symbol.for("react.client.reference");
  function ye(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === ge ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case ke:
        return "Fragment";
      case Ut:
        return "Profiler";
      case Ye:
        return "StrictMode";
      case ee:
        return "Suspense";
      case te:
        return "SuspenseList";
      case ot:
        return "Activity";
      case g:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case Xe:
          return "Portal";
        case Ge:
          return e.displayName || "Context";
        case Kt:
          return (e._context.displayName || "Context") + ".Consumer";
        case w:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case _e:
          return t = e.displayName || null, t !== null ? t : ye(e.type) || "Memo";
        case Te:
          t = e._payload, e = e._init;
          try {
            return ye(e(t));
          } catch {
          }
      }
    return null;
  }
  var be = Array.isArray, k = d.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ae = m.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, J = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, pe = [], Ue = -1;
  function Je(e) {
    return { current: e };
  }
  function He(e) {
    0 > Ue || (e.current = pe[Ue], pe[Ue] = null, Ue--);
  }
  function se(e, t) {
    Ue++, pe[Ue] = e.current, e.current = t;
  }
  var we = Je(null), Ht = Je(null), gt = Je(null), Na = Je(null);
  function xa(e, t) {
    switch (se(gt, t), se(Ht, e), se(we, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? Cm(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = Cm(t), e = Rm(t, e);
        else
          switch (e) {
            case "svg":
              e = 1;
              break;
            case "math":
              e = 2;
              break;
            default:
              e = 0;
          }
    }
    He(we), se(we, e);
  }
  function Bt() {
    He(we), He(Ht), He(gt);
  }
  function Wi(e) {
    var t = e.memoizedState;
    t !== null && (hn._currentValue = t.memoizedState, se(Na, e)), t = we.current;
    var l = Rm(t, e.type);
    t !== l && (se(Ht, e), se(we, l));
  }
  function gu(e) {
    Ht.current === e && (He(we), He(Ht)), Na.current === e && (He(Na), hn._currentValue = J);
  }
  var Pi, Fr;
  function Ol(e) {
    if (Pi === void 0)
      try {
        throw Error();
      } catch (l) {
        var t = l.stack.trim().match(/\n( *(at )?)/);
        Pi = t && t[1] || "", Fr = -1 < l.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < l.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + Pi + e + Fr;
  }
  var es = !1;
  function ts(e, t) {
    if (!e || es) return "";
    es = !0;
    var l = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var a = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var j = function() {
                throw Error();
              };
              if (Object.defineProperty(j.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(j, []);
                } catch (B) {
                  var p = B;
                }
                Reflect.construct(e, [], j);
              } else {
                try {
                  j.call();
                } catch (B) {
                  p = B;
                }
                j = !1;
                try {
                  var E = Object.getOwnPropertyDescriptor(
                    e.prototype,
                    "props"
                  );
                  Object.defineProperty(e.prototype, "props", {
                    configurable: !0,
                    set: function() {
                      throw Error();
                    }
                  }), j = !0, new e();
                } finally {
                  j && (E !== void 0 ? Object.defineProperty(e.prototype, "props", E) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (B) {
                p = B;
              }
              (j = e()) && typeof j.catch == "function" && j.catch(function() {
              });
            }
          } catch (B) {
            if (B && p && typeof B.stack == "string")
              return [B.stack, p.stack];
          }
          return [null, null];
        }
      };
      a.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var n = Object.getOwnPropertyDescriptor(
        a.DetermineComponentFrameRoot,
        "name"
      );
      n && n.configurable && Object.defineProperty(
        a.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var u = a.DetermineComponentFrameRoot(), i = u[0], c = u[1];
      if (i && c) {
        var o = i.split(`
`), S = c.split(`
`);
        for (n = a = 0; a < o.length && !o[a].includes("DetermineComponentFrameRoot"); )
          a++;
        for (; n < S.length && !S[n].includes(
          "DetermineComponentFrameRoot"
        ); )
          n++;
        if (a === o.length || n === S.length)
          for (a = o.length - 1, n = S.length - 1; 1 <= a && 0 <= n && o[a] !== S[n]; )
            n--;
        for (; 1 <= a && 0 <= n; a--, n--)
          if (o[a] !== S[n]) {
            if (a !== 1 || n !== 1)
              do
                if (a--, n--, 0 > n || o[a] !== S[n]) {
                  var _ = `
` + o[a].replace(" at new ", " at ");
                  return e.displayName && _.includes("<anonymous>") && (_ = _.replace("<anonymous>", e.displayName)), _;
                }
              while (1 <= a && 0 <= n);
            break;
          }
      }
    } finally {
      es = !1, Error.prepareStackTrace = l;
    }
    return (l = e ? e.displayName || e.name : "") ? Ol(l) : "";
  }
  function I0(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return Ol(e.type);
      case 16:
        return Ol("Lazy");
      case 13:
        return e.child !== t && t !== null ? Ol("Suspense Fallback") : Ol("Suspense");
      case 19:
        return Ol("SuspenseList");
      case 0:
      case 15:
        return ts(e.type, !1);
      case 11:
        return ts(e.type.render, !1);
      case 1:
        return ts(e.type, !0);
      case 31:
        return Ol("Activity");
      case 30:
        return Ol("ViewTransition");
      default:
        return "";
    }
  }
  function kr(e) {
    try {
      var t = "", l = null;
      do
        t += I0(e, l), l = e, e = e.return;
      while (e);
      return t;
    } catch (a) {
      return `
Error generating stack: ` + a.message + `
` + a.stack;
    }
  }
  var ls = Object.prototype.hasOwnProperty, as = s.unstable_scheduleCallback, ns = s.unstable_cancelCallback, $0 = s.unstable_shouldYield, F0 = s.unstable_requestPaint, Et = s.unstable_now, k0 = s.unstable_getCurrentPriorityLevel, Wr = s.unstable_ImmediatePriority, Pr = s.unstable_UserBlockingPriority, pu = s.unstable_NormalPriority, W0 = s.unstable_LowPriority, ef = s.unstable_IdlePriority, P0 = s.log, ev = s.unstable_setDisableYieldValue, Sn = null, _t = null;
  function jl(e) {
    if (typeof P0 == "function" && ev(e), _t && typeof _t.setStrictMode == "function")
      try {
        _t.setStrictMode(Sn, e);
      } catch {
      }
  }
  var At = Math.clz32 ? Math.clz32 : av, tv = Math.log, lv = Math.LN2;
  function av(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (tv(e) / lv | 0) | 0;
  }
  var yu = 256, Su = 262144, bu = 4194304;
  function la(e) {
    var t = e & 42;
    if (t !== 0) return t;
    switch (e & -e) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
        return 64;
      case 128:
        return 128;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
        return e & -e;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return e & 62914560;
      case 67108864:
        return 67108864;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 0;
      default:
        return e;
    }
  }
  function Tu(e, t, l) {
    var a = e.pendingLanes;
    if (a === 0) return 0;
    var n = 0, u = e.suspendedLanes, i = e.pingedLanes;
    e = e.warmLanes;
    var c = a & 134217727;
    return c !== 0 ? (a = c & ~u, a !== 0 ? n = la(a) : (i &= c, i !== 0 ? n = la(i) : l || (l = c & ~e, l !== 0 && (n = la(l))))) : (c = a & ~u, c !== 0 ? n = la(c) : i !== 0 ? n = la(i) : l || (l = a & ~e, l !== 0 && (n = la(l)))), n === 0 ? 0 : t !== 0 && t !== n && (t & u) === 0 && (u = n & -n, l = t & -t, u >= l || u === 32 && (l & 4194048) !== 0) ? t : n;
  }
  function bn(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function tf(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var l = e.entangledLanes;
    if (l !== 0)
      for (e = e.entanglements, l &= t; 0 < l; ) {
        var a = 31 - At(l), n = 1 << a;
        t |= e[a], l &= ~n;
      }
    return t;
  }
  function nv(e, t) {
    switch (e) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return t + 250;
      case 16:
      case 32:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return -1;
      case 67108864:
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function lf() {
    var e = bu;
    return bu <<= 1, (bu & 62914560) === 0 && (bu = 4194304), e;
  }
  function us(e) {
    for (var t = [], l = 0; 31 > l; l++) t.push(e);
    return t;
  }
  function Tn(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function uv(e, t, l, a, n, u) {
    var i = e.pendingLanes;
    e.pendingLanes = l, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= l, e.entangledLanes &= l, e.errorRecoveryDisabledLanes &= l, e.shellSuspendCounter = 0;
    var c = e.entanglements, o = e.expirationTimes, S = e.hiddenUpdates;
    for (l = i & ~l; 0 < l; ) {
      var _ = 31 - At(l), j = 1 << _;
      c[_] = 0, o[_] = -1;
      var p = S[_];
      if (p !== null)
        for (S[_] = null, _ = 0; _ < p.length; _++) {
          var E = p[_];
          E !== null && (E.lane &= -536870913);
        }
      l &= ~j;
    }
    a !== 0 && af(e, a, 0), u !== 0 && n === 0 && e.tag !== 0 && (e.suspendedLanes |= u & ~(i & ~t));
  }
  function af(e, t, l) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var a = 31 - At(t);
    e.entangledLanes |= t, e.entanglements[a] = e.entanglements[a] | 1073741824 | l & 261930;
  }
  function nf(e, t) {
    var l = e.entangledLanes |= t;
    for (e = e.entanglements; l; ) {
      var a = 31 - At(l), n = 1 << a;
      n & t | e[a] & t && (e[a] |= t), l &= ~n;
    }
  }
  function uf(e, t) {
    var l = t & -t;
    return l = (l & 42) !== 0 ? 1 : is(l), (l & (e.suspendedLanes | t)) !== 0 ? 0 : l;
  }
  function is(e) {
    switch (e) {
      case 2:
        e = 1;
        break;
      case 8:
        e = 4;
        break;
      case 32:
        e = 16;
        break;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        e = 128;
        break;
      case 268435456:
        e = 134217728;
        break;
      default:
        e = 0;
    }
    return e;
  }
  function ss(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function sf() {
    var e = ae.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : h0(e.type));
  }
  function cf(e, t) {
    var l = ae.p;
    try {
      return ae.p = e, t();
    } finally {
      ae.p = l;
    }
  }
  var dl = Math.random().toString(36).slice(2), at = "__reactFiber$" + dl, pt = "__reactProps$" + dl, Oa = "__reactContainer$" + dl, rf = "__reactEvents$" + dl, iv = "__reactListeners$" + dl, sv = "__reactHandles$" + dl, ff = "__reactResources$" + dl, zn = "__reactMarker$" + dl, zu = "__reactLoad$" + dl;
  function Eu(e) {
    delete e[at], delete e[pt], delete e[iv], delete e[sv];
  }
  function aa(e) {
    var t;
    if (t = e[at]) return t;
    for (var l = e.parentNode; l; ) {
      if (t = l[Oa] || l[at]) {
        if (l = t.alternate, t.child !== null || l !== null && l.child !== null)
          for (e = $m(e); e !== null; ) {
            if (l = e[at]) return l;
            e = $m(e);
          }
        return t;
      }
      e = l, l = e.parentNode;
    }
    return null;
  }
  function ja(e) {
    if (e = e[at] || e[Oa]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function En(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(r(33));
  }
  function Ma(e) {
    var t = e[ff];
    return t || (t = e[ff] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function Pe(e) {
    e[zn] = !0;
  }
  function of(e) {
    e[zu] = void 0;
  }
  var df = /* @__PURE__ */ new Set(), mf = {};
  function na(e, t) {
    Ca(e, t), Ca(e + "Capture", t);
  }
  function Ca(e, t) {
    for (mf[e] = t, e = 0; e < t.length; e++)
      df.add(t[e]);
  }
  var cv = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), vf = {}, hf = {};
  function rv(e) {
    return ls.call(hf, e) ? !0 : ls.call(vf, e) ? !1 : cv.test(e) ? hf[e] = !0 : (vf[e] = !0, !1);
  }
  var ze = !1;
  function gf() {
    var e = ze;
    return ze = !1, e;
  }
  function _u(e, t, l) {
    if (rv(t))
      if (l === null) e.removeAttribute(t);
      else {
        switch (typeof l) {
          case "undefined":
          case "function":
          case "symbol":
            e.removeAttribute(t);
            return;
          case "boolean":
            var a = t.toLowerCase().slice(0, 5);
            if (a !== "data-" && a !== "aria-") {
              e.removeAttribute(t);
              return;
            }
        }
        e.setAttribute(t, l);
      }
  }
  function Au(e, t, l) {
    if (l === null) e.removeAttribute(t);
    else {
      switch (typeof l) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(t);
          return;
      }
      e.setAttribute(t, l);
    }
  }
  function ml(e, t, l, a) {
    if (a === null) e.removeAttribute(l);
    else {
      switch (typeof a) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(l);
          return;
      }
      e.setAttributeNS(t, l, a);
    }
  }
  function Nt(e) {
    switch (typeof e) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return e;
      case "object":
        return e;
      default:
        return "";
    }
  }
  function pf(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function fv(e, t, l) {
    var a = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof a < "u" && typeof a.get == "function" && typeof a.set == "function") {
      var n = a.get, u = a.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return n.call(this);
        },
        set: function(i) {
          l = "" + i, u.call(this, i);
        }
      }), Object.defineProperty(e, t, {
        enumerable: a.enumerable
      }), {
        getValue: function() {
          return l;
        },
        setValue: function(i) {
          l = "" + i;
        },
        stopTracking: function() {
          e._valueTracker = null, delete e[t];
        }
      };
    }
  }
  function cs(e) {
    if (!e._valueTracker) {
      var t = pf(e) ? "checked" : "value";
      e._valueTracker = fv(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function yf(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var l = t.getValue(), a = "";
    return e && (a = pf(e) ? e.checked ? "true" : "false" : e.value), e = a, e !== l ? (t.setValue(e), !0) : !1;
  }
  var ov = /[\n"\\]/g;
  function Lt(e) {
    return e.replace(
      ov,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function rs(e, t, l, a, n, u, i, c) {
    e.name = "", i != null && typeof i != "function" && typeof i != "symbol" && typeof i != "boolean" ? e.type = i : e.removeAttribute("type"), t != null ? i === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + Nt(t)) : e.value !== "" + Nt(t) && (e.value = "" + Nt(t)) : i !== "submit" && i !== "reset" || e.removeAttribute("value"), t != null ? i === "number" && e.value == t ? fs(e, Nt(e.value)) : fs(e, Nt(t)) : l != null ? fs(e, Nt(l)) : a != null && e.removeAttribute("value"), n == null && u != null && (e.defaultChecked = !!u), n != null && (e.checked = n && typeof n != "function" && typeof n != "symbol"), c != null && typeof c != "function" && typeof c != "symbol" && typeof c != "boolean" ? e.name = "" + Nt(c) : e.removeAttribute("name");
  }
  function Sf(e, t, l, a, n, u, i, c) {
    if (u != null && typeof u != "function" && typeof u != "symbol" && typeof u != "boolean" && (e.type = u), t != null || l != null) {
      if (!(u !== "submit" && u !== "reset" || t != null)) {
        cs(e);
        return;
      }
      l = l != null ? "" + Nt(l) : "", t = t != null ? "" + Nt(t) : l, c || t === e.value || (e.value = t), e.defaultValue = t;
    }
    a = a ?? n, a = typeof a != "function" && typeof a != "symbol" && !!a, e.checked = c ? e.checked : !!a, e.defaultChecked = !!a, i != null && typeof i != "function" && typeof i != "symbol" && typeof i != "boolean" && (e.name = i), cs(e);
  }
  function fs(e, t) {
    e.defaultValue !== "" + t && (e.defaultValue = "" + t);
  }
  function Ra(e, t, l, a) {
    if (e = e.options, t) {
      t = {};
      for (var n = 0; n < l.length; n++)
        t["$" + l[n]] = !0;
      for (l = 0; l < e.length; l++)
        n = t.hasOwnProperty("$" + e[l].value), e[l].selected !== n && (e[l].selected = n), n && a && (e[l].defaultSelected = !0);
    } else {
      for (l = "" + Nt(l), t = null, n = 0; n < e.length; n++) {
        if (e[n].value === l) {
          e[n].selected = !0, a && (e[n].defaultSelected = !0);
          return;
        }
        t !== null || e[n].disabled || (t = e[n]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function bf(e, t, l) {
    if (t != null && (t = "" + Nt(t), t !== e.value && (e.value = t), l == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = l != null ? "" + Nt(l) : "";
  }
  function Tf(e, t, l, a) {
    if (t == null) {
      if (a != null) {
        if (l != null) throw Error(r(92));
        if (be(a)) {
          if (1 < a.length) throw Error(r(93));
          a = a[0];
        }
        l = a;
      }
      l == null && (l = ""), t = l;
    }
    l = Nt(t), e.defaultValue = l, a = e.textContent, a === l && a !== "" && a !== null && (e.value = a), cs(e);
  }
  function Da(e, t) {
    if (t) {
      var l = e.firstChild;
      if (l && l === e.lastChild && l.nodeType === 3) {
        l.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var dv = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function zf(e, t, l) {
    var a = t.indexOf("--") === 0;
    l == null || typeof l == "boolean" || l === "" ? a ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : a ? e.setProperty(t, l) : typeof l != "number" || l === 0 || dv.has(t) ? t === "float" ? e.cssFloat = l : e[t] = ("" + l).trim() : e[t] = l + "px";
  }
  function Ef(e, t, l) {
    if (t != null && typeof t != "object")
      throw Error(r(62));
    if (e = e.style, l != null) {
      for (var a in l)
        !l.hasOwnProperty(a) || t != null && t.hasOwnProperty(a) || (a.indexOf("--") === 0 ? e.setProperty(a, "") : a === "float" ? e.cssFloat = "" : e[a] = "", ze = !0);
      for (var n in t)
        a = t[n], t.hasOwnProperty(n) && l[n] !== a && (zf(e, n, a), ze = !0);
    } else
      for (var u in t)
        t.hasOwnProperty(u) && zf(e, u, t[u]);
  }
  function os(e) {
    if (e.indexOf("-") === -1) return !1;
    switch (e) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return !1;
      default:
        return !0;
    }
  }
  var mv = /* @__PURE__ */ new Map([
    ["acceptCharset", "accept-charset"],
    ["htmlFor", "for"],
    ["httpEquiv", "http-equiv"],
    ["crossOrigin", "crossorigin"],
    ["accentHeight", "accent-height"],
    ["alignmentBaseline", "alignment-baseline"],
    ["arabicForm", "arabic-form"],
    ["baselineShift", "baseline-shift"],
    ["capHeight", "cap-height"],
    ["clipPath", "clip-path"],
    ["clipRule", "clip-rule"],
    ["colorInterpolation", "color-interpolation"],
    ["colorInterpolationFilters", "color-interpolation-filters"],
    ["colorProfile", "color-profile"],
    ["colorRendering", "color-rendering"],
    ["dominantBaseline", "dominant-baseline"],
    ["enableBackground", "enable-background"],
    ["fillOpacity", "fill-opacity"],
    ["fillRule", "fill-rule"],
    ["floodColor", "flood-color"],
    ["floodOpacity", "flood-opacity"],
    ["fontFamily", "font-family"],
    ["fontSize", "font-size"],
    ["fontSizeAdjust", "font-size-adjust"],
    ["fontStretch", "font-stretch"],
    ["fontStyle", "font-style"],
    ["fontVariant", "font-variant"],
    ["fontWeight", "font-weight"],
    ["glyphName", "glyph-name"],
    ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
    ["glyphOrientationVertical", "glyph-orientation-vertical"],
    ["horizAdvX", "horiz-adv-x"],
    ["horizOriginX", "horiz-origin-x"],
    ["imageRendering", "image-rendering"],
    ["letterSpacing", "letter-spacing"],
    ["lightingColor", "lighting-color"],
    ["markerEnd", "marker-end"],
    ["markerMid", "marker-mid"],
    ["markerStart", "marker-start"],
    ["maskType", "mask-type"],
    ["overlinePosition", "overline-position"],
    ["overlineThickness", "overline-thickness"],
    ["paintOrder", "paint-order"],
    ["panose-1", "panose-1"],
    ["pointerEvents", "pointer-events"],
    ["renderingIntent", "rendering-intent"],
    ["shapeRendering", "shape-rendering"],
    ["stopColor", "stop-color"],
    ["stopOpacity", "stop-opacity"],
    ["strikethroughPosition", "strikethrough-position"],
    ["strikethroughThickness", "strikethrough-thickness"],
    ["strokeDasharray", "stroke-dasharray"],
    ["strokeDashoffset", "stroke-dashoffset"],
    ["strokeLinecap", "stroke-linecap"],
    ["strokeLinejoin", "stroke-linejoin"],
    ["strokeMiterlimit", "stroke-miterlimit"],
    ["strokeOpacity", "stroke-opacity"],
    ["strokeWidth", "stroke-width"],
    ["textAnchor", "text-anchor"],
    ["textDecoration", "text-decoration"],
    ["textRendering", "text-rendering"],
    ["transformOrigin", "transform-origin"],
    ["underlinePosition", "underline-position"],
    ["underlineThickness", "underline-thickness"],
    ["unicodeBidi", "unicode-bidi"],
    ["unicodeRange", "unicode-range"],
    ["unitsPerEm", "units-per-em"],
    ["vAlphabetic", "v-alphabetic"],
    ["vHanging", "v-hanging"],
    ["vIdeographic", "v-ideographic"],
    ["vMathematical", "v-mathematical"],
    ["vectorEffect", "vector-effect"],
    ["vertAdvY", "vert-adv-y"],
    ["vertOriginX", "vert-origin-x"],
    ["vertOriginY", "vert-origin-y"],
    ["wordSpacing", "word-spacing"],
    ["writingMode", "writing-mode"],
    ["xmlnsXlink", "xmlns:xlink"],
    ["xHeight", "x-height"]
  ]), vv = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function Nu(e) {
    return vv.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function tl() {
  }
  var ds = null;
  function ms(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var qa = null, Ua = null;
  function _f(e) {
    var t = ja(e);
    if (t && (e = t.stateNode)) {
      var l = e[pt] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (rs(
            e,
            l.value,
            l.defaultValue,
            l.defaultValue,
            l.checked,
            l.defaultChecked,
            l.type,
            l.name
          ), t = l.name, l.type === "radio" && t != null) {
            for (l = e; l.parentNode; ) l = l.parentNode;
            for (l = l.querySelectorAll(
              'input[name="' + Lt(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < l.length; t++) {
              var a = l[t];
              if (a !== e && a.form === e.form) {
                var n = a[pt] || null;
                if (!n) throw Error(r(90));
                rs(
                  a,
                  n.value,
                  n.defaultValue,
                  n.defaultValue,
                  n.checked,
                  n.defaultChecked,
                  n.type,
                  n.name
                );
              }
            }
            for (t = 0; t < l.length; t++)
              a = l[t], a.form === e.form && yf(a);
          }
          break e;
        case "textarea":
          bf(e, l.value, l.defaultValue);
          break e;
        case "select":
          t = l.value, t != null && Ra(e, !!l.multiple, t, !1);
      }
    }
  }
  var vs = !1;
  function Af(e, t, l) {
    if (vs) return e(t, l);
    vs = !0;
    try {
      var a = e(t);
      return a;
    } finally {
      if (vs = !1, (qa !== null || Ua !== null) && (Ni(), qa && (t = qa, e = Ua, Ua = qa = null, _f(t), e)))
        for (t = 0; t < e.length; t++) _f(e[t]);
    }
  }
  function _n(e, t) {
    var l = e.stateNode;
    if (l === null) return null;
    var a = l[pt] || null;
    if (a === null) return null;
    l = a[t];
    e: switch (t) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        (a = !a.disabled) || (e = e.type, a = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !a;
        break e;
      default:
        e = !1;
    }
    if (e) return null;
    if (l && typeof l != "function")
      throw Error(
        r(231, t, typeof l)
      );
    return l;
  }
  var vl = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), hs = !1;
  if (vl)
    try {
      var An = {};
      Object.defineProperty(An, "passive", {
        get: function() {
          hs = !0;
        }
      }), window.addEventListener("test", An, An), window.removeEventListener("test", An, An);
    } catch {
      hs = !1;
    }
  var Ml = null, gs = null, xu = null;
  function Nf() {
    if (xu) return xu;
    var e, t = gs, l = t.length, a, n = "value" in Ml ? Ml.value : Ml.textContent, u = n.length;
    for (e = 0; e < l && t[e] === n[e]; e++) ;
    var i = l - e;
    for (a = 1; a <= i && t[l - a] === n[u - a]; a++) ;
    return xu = n.slice(e, 1 < a ? 1 - a : void 0);
  }
  function Ou(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function ju() {
    return !0;
  }
  function xf() {
    return !1;
  }
  function dt(e) {
    function t(l, a, n, u, i) {
      this._reactName = l, this._targetInst = n, this.type = a, this.nativeEvent = u, this.target = i, this.currentTarget = null;
      for (var c in e)
        e.hasOwnProperty(c) && (l = e[c], this[c] = l ? l(u) : u[c]);
      return this.isDefaultPrevented = (u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === !1) ? ju : xf, this.isPropagationStopped = xf, this;
    }
    return Z(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var l = this.nativeEvent;
        l && (l.preventDefault ? l.preventDefault() : typeof l.returnValue != "unknown" && (l.returnValue = !1), this.isDefaultPrevented = ju);
      },
      stopPropagation: function() {
        var l = this.nativeEvent;
        l && (l.stopPropagation ? l.stopPropagation() : typeof l.cancelBubble != "unknown" && (l.cancelBubble = !0), this.isPropagationStopped = ju);
      },
      persist: function() {
      },
      isPersistent: ju
    }), t;
  }
  var Cl = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, Mu = dt(Cl), Nn = Z({}, Cl, { view: 0, detail: 0 }), hv = dt(Nn), ps, ys, xn, Cu = Z({}, Nn, {
    screenX: 0,
    screenY: 0,
    clientX: 0,
    clientY: 0,
    pageX: 0,
    pageY: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    getModifierState: bs,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== xn && (xn && e.type === "mousemove" ? (ps = e.screenX - xn.screenX, ys = e.screenY - xn.screenY) : ys = ps = 0, xn = e), ps);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : ys;
    }
  }), Of = dt(Cu), gv = Z({}, Cu, { dataTransfer: 0 }), pv = dt(gv), yv = Z({}, Nn, { relatedTarget: 0 }), Ss = dt(yv), Sv = Z({}, Cl, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), bv = dt(Sv), Tv = Z({}, Cl, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), zv = dt(Tv), Ev = Z({}, Cl, { data: 0 }), jf = dt(Ev), _v = {
    Esc: "Escape",
    Spacebar: " ",
    Left: "ArrowLeft",
    Up: "ArrowUp",
    Right: "ArrowRight",
    Down: "ArrowDown",
    Del: "Delete",
    Win: "OS",
    Menu: "ContextMenu",
    Apps: "ContextMenu",
    Scroll: "ScrollLock",
    MozPrintableKey: "Unidentified"
  }, Av = {
    8: "Backspace",
    9: "Tab",
    12: "Clear",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    19: "Pause",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    45: "Insert",
    46: "Delete",
    112: "F1",
    113: "F2",
    114: "F3",
    115: "F4",
    116: "F5",
    117: "F6",
    118: "F7",
    119: "F8",
    120: "F9",
    121: "F10",
    122: "F11",
    123: "F12",
    144: "NumLock",
    145: "ScrollLock",
    224: "Meta"
  }, Nv = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function xv(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = Nv[e]) ? !!t[e] : !1;
  }
  function bs() {
    return xv;
  }
  var Ov = Z({}, Nn, {
    key: function(e) {
      if (e.key) {
        var t = _v[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = Ou(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? Av[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: bs,
    charCode: function(e) {
      return e.type === "keypress" ? Ou(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? Ou(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), jv = dt(Ov), Mv = Z({}, Cu, {
    pointerId: 0,
    width: 0,
    height: 0,
    pressure: 0,
    tangentialPressure: 0,
    tiltX: 0,
    tiltY: 0,
    twist: 0,
    pointerType: 0,
    isPrimary: 0
  }), Mf = dt(Mv), Cv = Z({}, Cl, { submitter: 0 }), Rv = dt(Cv), Dv = Z({}, Nn, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: bs
  }), qv = dt(Dv), Uv = Z({}, Cl, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), Hv = dt(Uv), Bv = Z({}, Cu, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), Lv = dt(Bv), Yv = Z({}, Cl, {
    newState: 0,
    oldState: 0,
    source: 0
  }), Gv = dt(Yv), wv = [9, 13, 27, 32], Ts = vl && "CompositionEvent" in window, On = null;
  vl && "documentMode" in document && (On = document.documentMode);
  var Vv = vl && "TextEvent" in window && !On, Cf = vl && (!Ts || On && 8 < On && 11 >= On), Rf = " ", Df = !1;
  function qf(e, t) {
    switch (e) {
      case "keyup":
        return wv.indexOf(t.keyCode) !== -1;
      case "keydown":
        return t.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function Uf(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var Ha = !1;
  function Qv(e, t) {
    switch (e) {
      case "compositionend":
        return Uf(t);
      case "keypress":
        return t.which !== 32 ? null : (Df = !0, Rf);
      case "textInput":
        return e = t.data, e === Rf && Df ? null : e;
      default:
        return null;
    }
  }
  function Xv(e, t) {
    if (Ha)
      return e === "compositionend" || !Ts && qf(e, t) ? (e = Nf(), xu = gs = Ml = null, Ha = !1, e) : null;
    switch (e) {
      case "paste":
        return null;
      case "keypress":
        if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
          if (t.char && 1 < t.char.length)
            return t.char;
          if (t.which) return String.fromCharCode(t.which);
        }
        return null;
      case "compositionend":
        return Cf && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var Zv = {
    color: !0,
    date: !0,
    datetime: !0,
    "datetime-local": !0,
    email: !0,
    month: !0,
    number: !0,
    password: !0,
    range: !0,
    search: !0,
    tel: !0,
    text: !0,
    time: !0,
    url: !0,
    week: !0
  };
  function Hf(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!Zv[e.type] : t === "textarea";
  }
  function Bf(e, t, l, a) {
    qa ? Ua ? Ua.push(a) : Ua = [a] : qa = a, t = Ri(t, "onChange"), 0 < t.length && (l = new Mu(
      "onChange",
      "change",
      null,
      l,
      a
    ), e.push({ event: l, listeners: t }));
  }
  var jn = null, Mn = null;
  function Jv(e) {
    Am(e, 0);
  }
  function Ru(e) {
    var t = En(e);
    if (yf(t)) return e;
  }
  function Lf(e, t) {
    if (e === "change") return t;
  }
  var Yf = !1;
  if (vl) {
    var zs;
    if (vl) {
      var Es = "oninput" in document;
      if (!Es) {
        var Gf = document.createElement("div");
        Gf.setAttribute("oninput", "return;"), Es = typeof Gf.oninput == "function";
      }
      zs = Es;
    } else zs = !1;
    Yf = zs && (!document.documentMode || 9 < document.documentMode);
  }
  function wf() {
    jn && (jn.detachEvent("onpropertychange", Vf), Mn = jn = null);
  }
  function Vf(e) {
    if (e.propertyName === "value" && Ru(Mn)) {
      var t = [];
      Bf(
        t,
        Mn,
        e,
        ms(e)
      ), Af(Jv, t);
    }
  }
  function Kv(e, t, l) {
    e === "focusin" ? (wf(), jn = t, Mn = l, jn.attachEvent("onpropertychange", Vf)) : e === "focusout" && wf();
  }
  function Iv(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return Ru(Mn);
  }
  function $v(e, t) {
    if (e === "click") return Ru(t);
  }
  function Fv(e, t) {
    if (e === "input" || e === "change")
      return Ru(t);
  }
  function kv(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var xt = typeof Object.is == "function" ? Object.is : kv;
  function Cn(e, t) {
    if (xt(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var l = Object.keys(e), a = Object.keys(t);
    if (l.length !== a.length) return !1;
    for (a = 0; a < l.length; a++) {
      var n = l[a];
      if (!ls.call(t, n) || !xt(e[n], t[n]))
        return !1;
    }
    return !0;
  }
  function _s(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function Qf(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function Xf(e, t) {
    var l = Qf(e);
    e = 0;
    for (var a; l; ) {
      if (l.nodeType === 3) {
        if (a = e + l.textContent.length, e <= t && a >= t)
          return { node: l, offset: t - e };
        e = a;
      }
      e: {
        for (; l; ) {
          if (l.nextSibling) {
            l = l.nextSibling;
            break e;
          }
          l = l.parentNode;
        }
        l = void 0;
      }
      l = Qf(l);
    }
  }
  function Zf(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Zf(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function Jf(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = _s(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var l = typeof t.contentWindow.location.href == "string";
      } catch {
        l = !1;
      }
      if (l) e = t.contentWindow;
      else break;
      t = _s(e.document);
    }
    return t;
  }
  function As(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var Wv = vl && "documentMode" in document && 11 >= document.documentMode, Ba = null, Ns = null, Rn = null, xs = !1;
  function Kf(e, t, l) {
    var a = l.window === l ? l.document : l.nodeType === 9 ? l : l.ownerDocument;
    xs || Ba == null || Ba !== _s(a) || (a = Ba, "selectionStart" in a && As(a) ? a = { start: a.selectionStart, end: a.selectionEnd } : (a = (a.ownerDocument && a.ownerDocument.defaultView || window).getSelection(), a = {
      anchorNode: a.anchorNode,
      anchorOffset: a.anchorOffset,
      focusNode: a.focusNode,
      focusOffset: a.focusOffset
    }), Rn && Cn(Rn, a) || (Rn = a, a = Ri(Ns, "onSelect"), 0 < a.length && (t = new Mu(
      "onSelect",
      "select",
      null,
      t,
      l
    ), e.push({ event: t, listeners: a }), t.target = Ba)));
  }
  function ua(e, t) {
    var l = {};
    return l[e.toLowerCase()] = t.toLowerCase(), l["Webkit" + e] = "webkit" + t, l["Moz" + e] = "moz" + t, l;
  }
  var La = {
    animationend: ua("Animation", "AnimationEnd"),
    animationiteration: ua("Animation", "AnimationIteration"),
    animationstart: ua("Animation", "AnimationStart"),
    transitionrun: ua("Transition", "TransitionRun"),
    transitionstart: ua("Transition", "TransitionStart"),
    transitioncancel: ua("Transition", "TransitionCancel"),
    transitionend: ua("Transition", "TransitionEnd")
  }, Os = {}, If = {};
  vl && (If = document.createElement("div").style, "AnimationEvent" in window || (delete La.animationend.animation, delete La.animationiteration.animation, delete La.animationstart.animation), "TransitionEvent" in window || delete La.transitionend.transition);
  function ia(e) {
    if (Os[e]) return Os[e];
    if (!La[e]) return e;
    var t = La[e], l;
    for (l in t)
      if (t.hasOwnProperty(l) && l in If)
        return Os[e] = t[l];
    return e;
  }
  var $f = ia("animationend"), Ff = ia("animationiteration"), kf = ia("animationstart"), Pv = ia("transitionrun"), eh = ia("transitionstart"), th = ia("transitioncancel"), Wf = ia("transitionend"), Pf = /* @__PURE__ */ new Map(), js = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  js.push("scrollEnd");
  function $t(e, t) {
    Pf.set(e, t), na(t, [e]);
  }
  var lh = 0;
  function hl(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = Pt.identifierPrefix;
    var l = lh++;
    return e = "_" + e + "t_" + l.toString(32) + "_", t.autoName = e;
  }
  function eo(e) {
    if (e == null || typeof e == "string")
      return e;
    var t = null, l = nn;
    if (l !== null)
      for (var a = 0; a < l.length; a++) {
        var n = e[l[a]];
        if (n != null) {
          if (n === "none") return "none";
          t = t == null ? n : t + (" " + n);
        }
      }
    return t ?? e.default;
  }
  function gl(e, t) {
    return e = eo(e), t = eo(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
  }
  var Du = typeof reportError == "function" ? reportError : function(e) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var t = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof e == "object" && e !== null && typeof e.message == "string" ? String(e.message) : String(e),
        error: e
      });
      if (!window.dispatchEvent(t)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", e);
      return;
    }
    console.error(e);
  }, Yt = [], Ya = 0, Ms = 0;
  function qu() {
    for (var e = Ya, t = Ms = Ya = 0; t < e; ) {
      var l = Yt[t];
      Yt[t++] = null;
      var a = Yt[t];
      Yt[t++] = null;
      var n = Yt[t];
      Yt[t++] = null;
      var u = Yt[t];
      if (Yt[t++] = null, a !== null && n !== null) {
        var i = a.pending;
        i === null ? n.next = n : (n.next = i.next, i.next = n), a.pending = n;
      }
      u !== 0 && to(l, n, u);
    }
  }
  function Uu(e, t, l, a) {
    Yt[Ya++] = e, Yt[Ya++] = t, Yt[Ya++] = l, Yt[Ya++] = a, Ms |= a, e.lanes |= a, e = e.alternate, e !== null && (e.lanes |= a);
  }
  function Cs(e, t, l, a) {
    return Uu(e, t, l, a), Hu(e);
  }
  function sa(e, t) {
    return Uu(e, null, null, t), Hu(e);
  }
  function to(e, t, l) {
    e.lanes |= l;
    var a = e.alternate;
    a !== null && (a.lanes |= l);
    for (var n = !1, u = e.return; u !== null; )
      u.childLanes |= l, a = u.alternate, a !== null && (a.childLanes |= l), u.tag === 22 && (e = u.stateNode, e === null || e._visibility & 1 || (n = !0)), e = u, u = u.return;
    return e.tag === 3 ? (u = e.stateNode, n && t !== null && (n = 31 - At(l), e = u.hiddenUpdates, a = e[n], a === null ? e[n] = [t] : a.push(t), t.lane = l | 536870912), u) : null;
  }
  function Hu(e) {
    if (50 < eu)
      throw eu = 0, Ai = null, Error(r(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var Ga = {};
  function ah(e, t, l, a) {
    this.tag = e, this.key = l, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = a, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function yt(e, t, l, a) {
    return new ah(e, t, l, a);
  }
  function Rs(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function pl(e, t) {
    var l = e.alternate;
    return l === null ? (l = yt(
      e.tag,
      t,
      e.key,
      e.mode
    ), l.elementType = e.elementType, l.type = e.type, l.stateNode = e.stateNode, l.alternate = e, e.alternate = l) : (l.pendingProps = t, l.type = e.type, l.flags = 0, l.subtreeFlags = 0, l.deletions = null), l.flags = e.flags & 1206910976, l.childLanes = e.childLanes, l.lanes = e.lanes, l.child = e.child, l.memoizedProps = e.memoizedProps, l.memoizedState = e.memoizedState, l.updateQueue = e.updateQueue, t = e.dependencies, l.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, l.sibling = e.sibling, l.index = e.index, l.ref = e.ref, l.refCleanup = e.refCleanup, l;
  }
  function lo(e, t) {
    e.flags &= 1206910978;
    var l = e.alternate;
    return l === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = l.childLanes, e.lanes = l.lanes, e.child = l.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = l.memoizedProps, e.memoizedState = l.memoizedState, e.updateQueue = l.updateQueue, e.type = l.type, t = l.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function Bu(e, t, l, a, n, u) {
    var i = 0;
    if (a = e, typeof a == "function") Rs(a) && (i = 1);
    else if (typeof a == "string")
      i = Cg(
        e,
        l,
        we.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (a) {
        case ot:
          return e = yt(31, l, t, n), e.elementType = ot, e.lanes = u, e;
        case ke:
          return ca(l.children, n, u, t);
        case Ye:
          i = 8, n |= 24;
          break;
        case Ut:
          return e = yt(12, l, t, n | 2), e.elementType = Ut, e.lanes = u, e;
        case ee:
          return e = yt(13, l, t, n), e.elementType = ee, e.lanes = u, e;
        case te:
          return e = yt(19, l, t, n), e.elementType = te, e.lanes = u, e;
        case qe:
        case g:
          return e = n | 32, e = yt(30, l, t, e), e.elementType = g, e.lanes = u, e.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, e;
        default:
          if (typeof a == "object" && a !== null)
            switch (a.$$typeof) {
              case Ge:
                i = 10;
                break e;
              case Kt:
                i = 9;
                break e;
              case w:
                i = 11;
                break e;
              case _e:
                i = 14;
                break e;
              case Te:
                i = 16, a = null;
                break e;
            }
          i = 29, l = Error(
            r(130, e === null ? "null" : typeof e, "")
          ), a = null;
      }
    return t = yt(i, l, t, n), t.elementType = e, t.type = a, t.lanes = u, t;
  }
  function ca(e, t, l, a) {
    return e = yt(7, e, a, t), e.lanes = l, e;
  }
  function Ds(e, t, l) {
    return e = yt(6, e, null, t), e.lanes = l, e;
  }
  function ao(e) {
    var t = yt(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function qs(e, t, l) {
    return t = yt(
      4,
      e.children !== null ? e.children : [],
      e.key,
      t
    ), t.lanes = l, t.stateNode = {
      containerInfo: e.containerInfo,
      pendingChildren: null,
      implementation: e.implementation
    }, t;
  }
  var no = /* @__PURE__ */ new WeakMap();
  function Gt(e, t) {
    if (typeof e == "object" && e !== null) {
      var l = no.get(e);
      return l !== void 0 ? l : (t = {
        value: e,
        source: t,
        stack: kr(t)
      }, no.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: kr(t)
    };
  }
  var wa = [], Va = 0, Lu = null, Dn = 0, wt = [], Vt = 0, Rl = null, ll = 1, al = "";
  function yl(e, t) {
    wa[Va++] = Dn, wa[Va++] = Lu, Lu = e, Dn = t;
  }
  function uo(e, t, l) {
    wt[Vt++] = ll, wt[Vt++] = al, wt[Vt++] = Rl, Rl = e;
    var a = ll;
    e = al;
    var n = 32 - At(a) - 1;
    a &= ~(1 << n), l += 1;
    var u = 32 - At(t) + n;
    if (30 < u) {
      var i = n - n % 5;
      u = (a & (1 << i) - 1).toString(32), a >>= i, n -= i, ll = 1 << 32 - At(t) + n | l << n | a, al = u + e;
    } else
      ll = 1 << u | l << n | a, al = e;
  }
  function Yu(e) {
    e.return !== null && (yl(e, 1), uo(e, 1, 0));
  }
  function Us(e) {
    for (; e === Lu; )
      Lu = wa[--Va], wa[Va] = null, Dn = wa[--Va], wa[Va] = null;
    for (; e === Rl; )
      Rl = wt[--Vt], wt[Vt] = null, al = wt[--Vt], wt[Vt] = null, ll = wt[--Vt], wt[Vt] = null;
  }
  function io(e, t) {
    wt[Vt++] = ll, wt[Vt++] = al, wt[Vt++] = Rl, ll = t.id, al = t.overflow, Rl = e;
  }
  var et = null, Re = null, fe = !1, Dl = null, Qt = !1, Hs = Error(r(519));
  function ql(e) {
    var t = Error(
      r(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw qn(Gt(t, e)), Hs;
  }
  function so(e) {
    var t = e.stateNode, l = e.type, a = e.memoizedProps;
    switch (t[at] = e, t[pt] = a, l) {
      case "dialog":
        me("cancel", t), me("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        me("load", t);
        break;
      case "video":
      case "audio":
        for (l = 0; l < lu.length; l++)
          me(lu[l], t);
        break;
      case "source":
        me("error", t);
        break;
      case "img":
      case "image":
      case "link":
        me("error", t), me("load", t);
        break;
      case "details":
        me("toggle", t);
        break;
      case "input":
        me("invalid", t), Sf(
          t,
          a.value,
          a.defaultValue,
          a.checked,
          a.defaultChecked,
          a.type,
          a.name,
          !0
        );
        break;
      case "select":
        me("invalid", t);
        break;
      case "textarea":
        me("invalid", t), Tf(t, a.value, a.defaultValue, a.children);
    }
    l = a.children, typeof l != "string" && typeof l != "number" && typeof l != "bigint" || t.textContent === "" + l || a.suppressHydrationWarning === !0 || jm(t.textContent, l) ? (a.popover != null && (me("beforetoggle", t), me("toggle", t)), a.onScroll != null && me("scroll", t), a.onScrollEnd != null && me("scrollend", t), a.onClick != null && (t.onclick = tl), t = !0) : t = !1, t || ql(e, !0);
  }
  function Gu(e) {
    for (et = e.return; et; )
      switch (et.tag) {
        case 5:
        case 31:
        case 13:
          Qt = !1;
          return;
        case 27:
        case 3:
          Qt = !0;
          return;
        default:
          et = et.return;
      }
  }
  function Qa(e) {
    if (e !== et) return !1;
    if (!fe) return Gu(e), fe = !0, !1;
    var t = e.tag, l;
    if ((l = t !== 3 && t !== 27) && ((l = t === 5) && (l = e.type, l = !(l !== "form" && l !== "button") || dr(e.type, e.memoizedProps)), l = !l), l && Re && ql(e), Gu(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(r(317));
      Re = Im(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(r(317));
      Re = Im(e);
    } else
      t === 27 ? (t = Re, Fl(e.type) ? (e = Tr, Tr = null, Re = e) : Re = t) : Re = et ? Zt(e.stateNode.nextSibling) : null;
    return !0;
  }
  function ra() {
    Re = et = null, fe = !1;
  }
  function Bs() {
    var e = Dl;
    return e !== null && (Tt === null ? Tt = e : Tt.push.apply(
      Tt,
      e
    ), Dl = null), e;
  }
  function qn(e) {
    Dl === null ? Dl = [e] : Dl.push(e);
  }
  var Ls = Je(null), fa = null, Sl = null;
  function Ul(e, t, l) {
    se(Ls, t._currentValue), t._currentValue = l;
  }
  function bl(e) {
    e._currentValue = Ls.current, He(Ls);
  }
  function wu(e, t, l) {
    for (; e !== null; ) {
      var a = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, a !== null && (a.childLanes |= t)) : a !== null && (a.childLanes & t) !== t && (a.childLanes |= t), e === l) break;
      e = e.return;
    }
  }
  function Ys(e, t, l, a) {
    var n = e.child;
    for (n !== null && (n.return = e); n !== null; ) {
      var u = n.dependencies;
      if (u !== null) {
        var i = n.child;
        u = u.firstContext;
        e: for (; u !== null; ) {
          var c = u;
          u = n;
          for (var o = 0; o < t.length; o++)
            if (c.context === t[o]) {
              u.lanes |= l, c = u.alternate, c !== null && (c.lanes |= l), wu(
                u.return,
                l,
                e
              ), a || (i = null);
              break e;
            }
          u = c.next;
        }
      } else if (n.tag === 18) {
        if (i = n.return, i === null) throw Error(r(341));
        i.lanes |= l, u = i.alternate, u !== null && (u.lanes |= l), wu(i, l, e), i = null;
      } else
        n.tag === 13 && n.memoizedState !== null && n.memoizedState.dehydrated === null ? (n.lanes |= l, i = n.alternate, i !== null && (i.lanes |= l), wu(
          n.return,
          l,
          e
        ), i = n.child, i = i !== null ? i.sibling : null) : i = n.child;
      if (i !== null) i.return = n;
      else
        for (i = n; i !== null; ) {
          if (i === e) {
            i = null;
            break;
          }
          if (n = i.sibling, n !== null) {
            n.return = i.return, i = n;
            break;
          }
          i = i.return;
        }
      n = i;
    }
  }
  function oa(e, t, l, a) {
    e = null;
    for (var n = t, u = !1; n !== null; ) {
      if (!u) {
        if ((n.flags & 524288) !== 0) u = !0;
        else if ((n.flags & 262144) !== 0) break;
      }
      if (n.tag === 10) {
        var i = n.alternate;
        if (i === null) throw Error(r(387));
        if (i = i.memoizedProps, i !== null) {
          var c = n.type;
          xt(n.pendingProps.value, i.value) || (e !== null ? e.push(c) : e = [c]);
        }
      } else if (n === Na.current) {
        if (i = n.alternate, i === null) throw Error(r(387));
        i.memoizedState.memoizedState !== n.memoizedState.memoizedState && (e !== null ? e.push(hn) : e = [hn]);
      }
      n = n.return;
    }
    return e !== null && Ys(
      t,
      e,
      l,
      a
    ), t.flags |= 262144, e !== null;
  }
  function Vu(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!xt(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function da(e) {
    fa = e, Sl = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function nt(e) {
    return co(fa, e);
  }
  function Qu(e, t) {
    return fa === null && da(e), co(e, t);
  }
  function co(e, t) {
    var l = t._currentValue;
    if (t = { context: t, memoizedValue: l, next: null }, Sl === null) {
      if (e === null) throw Error(r(308));
      Sl = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else Sl = Sl.next = t;
    return l;
  }
  var nh = typeof AbortController < "u" ? AbortController : function() {
    var e = [], t = this.signal = {
      aborted: !1,
      addEventListener: function(l, a) {
        e.push(a);
      }
    };
    this.abort = function() {
      t.aborted = !0, e.forEach(function(l) {
        return l();
      });
    };
  }, uh = s.unstable_scheduleCallback, ih = s.unstable_NormalPriority, Ke = {
    $$typeof: Ge,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function Gs() {
    return {
      controller: new nh(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function Un(e) {
    e.refCount--, e.refCount === 0 && uh(ih, function() {
      e.controller.abort();
    });
  }
  function ro(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var l = e.transitionTypes;
      for (l === null && (l = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var a = t[e];
        l.indexOf(a) === -1 && l.push(a);
      }
    }
  }
  var Hn = null;
  function sh(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var Bn = null, ws = 0, ma = 0, Xa = null;
  function ch(e, t) {
    if (Bn === null) {
      var l = Bn = [];
      ws = 0, ma = ar(), Xa = {
        status: "pending",
        value: void 0,
        then: function(a) {
          l.push(a);
        }
      };
    }
    return ws++, t.then(fo, fo), t;
  }
  function fo() {
    if (--ws === 0 && (Hn = null, Bn !== null)) {
      Xa !== null && (Xa.status = "fulfilled");
      var e = Bn;
      Bn = null, ma = 0, Xa = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function rh(e, t) {
    var l = [], a = {
      status: "pending",
      value: null,
      reason: null,
      then: function(n) {
        l.push(n);
      }
    };
    return e.then(
      function() {
        a.status = "fulfilled", a.value = t;
        for (var n = 0; n < l.length; n++) (0, l[n])(t);
      },
      function(n) {
        for (a.status = "rejected", a.reason = n, n = 0; n < l.length; n++)
          (0, l[n])(void 0);
      }
    ), a;
  }
  var oo = k.S;
  k.S = function(e, t) {
    if (nm = Et(), typeof t == "object" && t !== null && typeof t.then == "function" && ch(e, t), Hn !== null)
      for (var l = rn; l !== null; )
        ro(l, Hn), l = l.next;
    if (l = e.types, l !== null) {
      for (var a = rn; a !== null; )
        ro(a, l), a = a.next;
      if (ma !== 0) {
        a = Hn, a === null && (a = Hn = []);
        for (var n = 0; n < l.length; n++) {
          var u = l[n];
          a.indexOf(u) === -1 && a.push(u);
        }
      }
    }
    oo !== null && oo(e, t);
  };
  var va = Je(null);
  function Vs() {
    var e = va.current;
    return e !== null ? e : Me.pooledCache;
  }
  function Xu(e, t) {
    t === null ? se(va, va.current) : se(va, t.pool);
  }
  function mo() {
    var e = Vs();
    return e === null ? null : { parent: Ke._currentValue, pool: e };
  }
  var Za = Error(r(460)), Qs = Error(r(474)), Zu = Error(r(542)), Ju = { then: function() {
  } };
  function vo(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function ho(e, t, l) {
    switch (l = e[l], l === void 0 ? e.push(t) : l !== t && (t.then(tl, tl), t = l), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, po(e), e === void 0 && !("reason" in t) ? Error(r(600)) : e;
      default:
        if (typeof t.status == "string") t.then(tl, tl);
        else {
          if (e = Me, e !== null && 100 < e.shellSuspendCounter)
            throw Error(r(482));
          e = t, e.status = "pending", e.then(
            function(a) {
              if (t.status === "pending") {
                var n = t;
                n.status = "fulfilled", n.value = a;
              }
            },
            function(a) {
              if (t.status === "pending") {
                var n = t;
                n.status = "rejected", n.reason = a;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, po(e), e;
        }
        throw ga = t, Za;
    }
  }
  function ha(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (l) {
      throw l !== null && typeof l == "object" && typeof l.then == "function" ? (ga = l, Za) : l;
    }
  }
  var ga = null;
  function go() {
    if (ga === null) throw Error(r(459));
    var e = ga;
    return ga = null, e;
  }
  function po(e) {
    if (e === Za || e === Zu)
      throw Error(r(483));
  }
  var Ja = null, Ln = 0;
  function Ku(e) {
    var t = Ln;
    return Ln += 1, Ja === null && (Ja = []), ho(Ja, e, t);
  }
  function Hl(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function Iu(e, t) {
    throw t.$$typeof === ne ? Error(r(525)) : (e = Object.prototype.toString.call(t), Error(
      r(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function yo(e) {
    function t(y, h) {
      if (e) {
        var T = y.deletions;
        T === null ? (y.deletions = [h], y.flags |= 16) : T.push(h);
      }
    }
    function l(y, h) {
      if (!e) return null;
      for (; h !== null; )
        t(y, h), h = h.sibling;
      return null;
    }
    function a(y) {
      for (var h = /* @__PURE__ */ new Map(); y !== null; )
        y.key === null ? h.set(y.index, y) : h.set(y.key, y), y = y.sibling;
      return h;
    }
    function n(y, h) {
      return y = pl(y, h), y.index = 0, y.sibling = null, y;
    }
    function u(y, h, T) {
      return y.index = T, e ? (T = y.alternate, T !== null ? (T = T.index, T < h ? (y.flags |= 2, h) : T) : (y.flags |= 134217730, h)) : (y.flags |= 1048576, h);
    }
    function i(y) {
      return e && y.alternate === null && (y.flags |= 134217730), y;
    }
    function c(y, h, T, O) {
      return h === null || h.tag !== 6 ? (h = Ds(T, y.mode, O), h.return = y, h) : (h = n(h, T), h.return = y, h);
    }
    function o(y, h, T, O) {
      var K = T.type;
      return K === ke ? (y = _(
        y,
        h,
        T.props.children,
        O,
        T.key
      ), Hl(y, T), y) : h !== null && (h.elementType === K || typeof K == "object" && K !== null && K.$$typeof === Te && ha(K) === h.type) ? (h = n(h, T.props), Hl(h, T), h.return = y, h) : (h = Bu(
        T.type,
        T.key,
        T.props,
        null,
        y.mode,
        O
      ), Hl(h, T), h.return = y, h);
    }
    function S(y, h, T, O) {
      return h === null || h.tag !== 4 || h.stateNode.containerInfo !== T.containerInfo || h.stateNode.implementation !== T.implementation ? (h = qs(T, y.mode, O), h.return = y, h) : (h = n(h, T.children || []), h.return = y, h);
    }
    function _(y, h, T, O, K) {
      return h === null || h.tag !== 7 ? (h = ca(
        T,
        y.mode,
        O,
        K
      ), h.return = y, h) : (h = n(h, T), h.return = y, h);
    }
    function j(y, h, T) {
      if (typeof h == "string" && h !== "" || typeof h == "number" || typeof h == "bigint")
        return h = Ds(
          "" + h,
          y.mode,
          T
        ), h.return = y, h;
      if (typeof h == "object" && h !== null) {
        switch (h.$$typeof) {
          case Ce:
            return T = Bu(
              h.type,
              h.key,
              h.props,
              null,
              y.mode,
              T
            ), Hl(T, h), T.return = y, T;
          case Xe:
            return h = qs(
              h,
              y.mode,
              T
            ), h.return = y, h;
          case Te:
            return h = ha(h), j(y, h, T);
        }
        if (be(h) || W(h))
          return h = ca(
            h,
            y.mode,
            T,
            null
          ), h.return = y, h;
        if (typeof h.then == "function")
          return j(y, Ku(h), T);
        if (h.$$typeof === Ge)
          return j(
            y,
            Qu(y, h),
            T
          );
        Iu(y, h);
      }
      return null;
    }
    function p(y, h, T, O) {
      var K = h !== null ? h.key : null;
      if (typeof T == "string" && T !== "" || typeof T == "number" || typeof T == "bigint")
        return K !== null ? null : c(y, h, "" + T, O);
      if (typeof T == "object" && T !== null) {
        switch (T.$$typeof) {
          case Ce:
            return T.key === K ? o(y, h, T, O) : null;
          case Xe:
            return T.key === K ? S(y, h, T, O) : null;
          case Te:
            return T = ha(T), p(y, h, T, O);
        }
        if (be(T) || W(T))
          return K !== null ? null : _(y, h, T, O, null);
        if (typeof T.then == "function")
          return p(
            y,
            h,
            Ku(T),
            O
          );
        if (T.$$typeof === Ge)
          return p(
            y,
            h,
            Qu(y, T),
            O
          );
        Iu(y, T);
      }
      return null;
    }
    function E(y, h, T, O, K) {
      if (typeof O == "string" && O !== "" || typeof O == "number" || typeof O == "bigint")
        return y = y.get(T) || null, c(h, y, "" + O, K);
      if (typeof O == "object" && O !== null) {
        switch (O.$$typeof) {
          case Ce:
            return y = y.get(
              O.key === null ? T : O.key
            ) || null, o(h, y, O, K);
          case Xe:
            return y = y.get(
              O.key === null ? T : O.key
            ) || null, S(h, y, O, K);
          case Te:
            return O = ha(O), E(
              y,
              h,
              T,
              O,
              K
            );
        }
        if (be(O) || W(O))
          return y = y.get(T) || null, _(h, y, O, K, null);
        if (typeof O.then == "function")
          return E(
            y,
            h,
            T,
            Ku(O),
            K
          );
        if (O.$$typeof === Ge)
          return E(
            y,
            h,
            T,
            Qu(h, O),
            K
          );
        Iu(h, O);
      }
      return null;
    }
    function B(y, h, T, O) {
      for (var K = null, he = null, P = h, le = h = 0, Fe = null; P !== null && le < T.length; le++) {
        P.index > le ? (Fe = P, P = null) : Fe = P.sibling;
        var Se = p(
          y,
          P,
          T[le],
          O
        );
        if (Se === null) {
          P === null && (P = Fe);
          break;
        }
        e && P && Se.alternate === null && t(y, P), h = u(Se, h, le), he === null ? K = Se : he.sibling = Se, he = Se, P = Fe;
      }
      if (le === T.length)
        return l(y, P), fe && yl(y, le), K;
      if (P === null) {
        for (; le < T.length; le++)
          P = j(y, T[le], O), P !== null && (h = u(
            P,
            h,
            le
          ), he === null ? K = P : he.sibling = P, he = P);
        return fe && yl(y, le), K;
      }
      for (P = a(P); le < T.length; le++)
        Fe = E(
          P,
          y,
          le,
          T[le],
          O
        ), Fe !== null && (e && (Se = Fe.alternate, Se !== null && P.delete(Se.key === null ? le : Se.key)), h = u(
          Fe,
          h,
          le
        ), he === null ? K = Fe : he.sibling = Fe, he = Fe);
      return e && P.forEach(function(ta) {
        return t(y, ta);
      }), fe && yl(y, le), K;
    }
    function I(y, h, T, O) {
      if (T == null) throw Error(r(151));
      for (var K = null, he = null, P = h, le = h = 0, Fe = null, Se = T.next(); P !== null && !Se.done; le++, Se = T.next()) {
        P.index > le ? (Fe = P, P = null) : Fe = P.sibling;
        var ta = p(y, P, Se.value, O);
        if (ta === null) {
          P === null && (P = Fe);
          break;
        }
        e && P && ta.alternate === null && t(y, P), h = u(ta, h, le), he === null ? K = ta : he.sibling = ta, he = ta, P = Fe;
      }
      if (Se.done)
        return l(y, P), fe && yl(y, le), K;
      if (P === null) {
        for (; !Se.done; le++, Se = T.next())
          Se = j(y, Se.value, O), Se !== null && (h = u(Se, h, le), he === null ? K = Se : he.sibling = Se, he = Se);
        return fe && yl(y, le), K;
      }
      for (P = a(P); !Se.done; le++, Se = T.next())
        Se = E(P, y, le, Se.value, O), Se !== null && (e && (Fe = Se.alternate, Fe !== null && P.delete(
          Fe.key === null ? le : Fe.key
        )), h = u(Se, h, le), he === null ? K = Se : he.sibling = Se, he = Se);
      return e && P.forEach(function(Qg) {
        return t(y, Qg);
      }), fe && yl(y, le), K;
    }
    function re(y, h, T, O) {
      if (typeof T == "object" && T !== null && T.type === ke && T.key === null && T.props.ref === void 0 && (T = T.props.children), typeof T == "object" && T !== null) {
        switch (T.$$typeof) {
          case Ce:
            e: {
              for (var K = T.key; h !== null; ) {
                if (h.key === K) {
                  if (K = T.type, K === ke) {
                    if (h.tag === 7) {
                      l(
                        y,
                        h.sibling
                      ), O = n(
                        h,
                        T.props.children
                      ), Hl(O, T), O.return = y, y = O;
                      break e;
                    }
                  } else if (h.elementType === K || typeof K == "object" && K !== null && K.$$typeof === Te && ha(K) === h.type) {
                    l(
                      y,
                      h.sibling
                    ), O = n(h, T.props), Hl(O, T), O.return = y, y = O;
                    break e;
                  }
                  l(y, h);
                  break;
                } else t(y, h);
                h = h.sibling;
              }
              T.type === ke ? (O = ca(
                T.props.children,
                y.mode,
                O,
                T.key
              ), Hl(O, T), O.return = y, y = O) : (O = Bu(
                T.type,
                T.key,
                T.props,
                null,
                y.mode,
                O
              ), Hl(O, T), O.return = y, y = O);
            }
            return i(y);
          case Xe:
            e: {
              for (K = T.key; h !== null; ) {
                if (h.key === K)
                  if (h.tag === 4 && h.stateNode.containerInfo === T.containerInfo && h.stateNode.implementation === T.implementation) {
                    l(
                      y,
                      h.sibling
                    ), O = n(h, T.children || []), O.return = y, y = O;
                    break e;
                  } else {
                    l(y, h);
                    break;
                  }
                else t(y, h);
                h = h.sibling;
              }
              O = qs(T, y.mode, O), O.return = y, y = O;
            }
            return i(y);
          case Te:
            return T = ha(T), re(
              y,
              h,
              T,
              O
            );
        }
        if (be(T))
          return B(
            y,
            h,
            T,
            O
          );
        if (W(T)) {
          if (K = W(T), typeof K != "function") throw Error(r(150));
          return T = K.call(T), I(
            y,
            h,
            T,
            O
          );
        }
        if (typeof T.then == "function")
          return re(
            y,
            h,
            Ku(T),
            O
          );
        if (T.$$typeof === Ge)
          return re(
            y,
            h,
            Qu(y, T),
            O
          );
        Iu(y, T);
      }
      return typeof T == "string" && T !== "" || typeof T == "number" || typeof T == "bigint" ? (T = "" + T, h !== null && h.tag === 6 ? (l(y, h.sibling), O = n(h, T), O.return = y, y = O) : (l(y, h), O = Ds(T, y.mode, O), O.return = y, y = O), i(y)) : l(y, h);
    }
    return function(y, h, T, O) {
      try {
        Ln = 0;
        var K = re(
          y,
          h,
          T,
          O
        );
        return Ja = null, K;
      } catch (P) {
        if (P === Za || P === Zu) throw P;
        var he = yt(29, P, null, y.mode);
        return he.lanes = O, he.return = y, he;
      } finally {
      }
    };
  }
  var pa = yo(!0), So = yo(!1), Bl = !1;
  function Xs(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function Zs(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function Ll(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function Yl(e, t, l) {
    var a = e.updateQueue;
    if (a === null) return null;
    if (a = a.shared, (Ee & 2) !== 0) {
      var n = a.pending;
      return n === null ? t.next = t : (t.next = n.next, n.next = t), a.pending = t, t = Hu(e), to(e, null, l), t;
    }
    return Uu(e, a, t, l), Hu(e);
  }
  function Yn(e, t, l) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (l & 4194048) !== 0)) {
      var a = t.lanes;
      a &= e.pendingLanes, l |= a, t.lanes = l, nf(e, l);
    }
  }
  function Js(e, t) {
    var l = e.updateQueue, a = e.alternate;
    if (a !== null && (a = a.updateQueue, l === a)) {
      var n = null, u = null;
      if (l = l.firstBaseUpdate, l !== null) {
        do {
          var i = {
            lane: l.lane,
            tag: l.tag,
            payload: l.payload,
            callback: null,
            next: null
          };
          u === null ? n = u = i : u = u.next = i, l = l.next;
        } while (l !== null);
        u === null ? n = u = t : u = u.next = t;
      } else n = u = t;
      l = {
        baseState: a.baseState,
        firstBaseUpdate: n,
        lastBaseUpdate: u,
        shared: a.shared,
        callbacks: a.callbacks
      }, e.updateQueue = l;
      return;
    }
    e = l.lastBaseUpdate, e === null ? l.firstBaseUpdate = t : e.next = t, l.lastBaseUpdate = t;
  }
  var Ks = !1;
  function Gn() {
    if (Ks) {
      var e = Xa;
      if (e !== null) throw e;
    }
  }
  function wn(e, t, l, a) {
    Ks = !1;
    var n = e.updateQueue;
    Bl = !1;
    var u = n.firstBaseUpdate, i = n.lastBaseUpdate, c = n.shared.pending;
    if (c !== null) {
      n.shared.pending = null;
      var o = c, S = o.next;
      o.next = null, i === null ? u = S : i.next = S, i = o;
      var _ = e.alternate;
      _ !== null && (_ = _.updateQueue, c = _.lastBaseUpdate, c !== i && (c === null ? _.firstBaseUpdate = S : c.next = S, _.lastBaseUpdate = o));
    }
    if (u !== null) {
      var j = n.baseState;
      i = 0, _ = S = o = null, c = u;
      do {
        var p = c.lane & -536870913, E = p !== c.lane;
        if (E ? (ve & p) === p : (a & p) === p) {
          p !== 0 && p === ma && (Ks = !0), _ !== null && (_ = _.next = {
            lane: 0,
            tag: c.tag,
            payload: c.payload,
            callback: null,
            next: null
          });
          e: {
            var B = e, I = c;
            p = t;
            var re = l;
            switch (I.tag) {
              case 1:
                if (B = I.payload, typeof B == "function") {
                  j = B.call(re, j, p);
                  break e;
                }
                j = B;
                break e;
              case 3:
                B.flags = B.flags & -65537 | 128;
              case 0:
                if (B = I.payload, p = typeof B == "function" ? B.call(re, j, p) : B, p == null) break e;
                j = Z({}, j, p);
                break e;
              case 2:
                Bl = !0;
            }
          }
          p = c.callback, p !== null && (e.flags |= 64, E && (e.flags |= 8192), E = n.callbacks, E === null ? n.callbacks = [p] : E.push(p));
        } else
          E = {
            lane: p,
            tag: c.tag,
            payload: c.payload,
            callback: c.callback,
            next: null
          }, _ === null ? (S = _ = E, o = j) : _ = _.next = E, i |= p;
        if (c = c.next, c === null) {
          if (c = n.shared.pending, c === null)
            break;
          E = c, c = E.next, E.next = null, n.lastBaseUpdate = E, n.shared.pending = null;
        }
      } while (!0);
      _ === null && (o = j), n.baseState = o, n.firstBaseUpdate = S, n.lastBaseUpdate = _, u === null && (n.shared.lanes = 0), Jl |= i, e.lanes = i, e.memoizedState = j;
    }
  }
  function bo(e, t) {
    if (typeof e != "function")
      throw Error(r(191, e));
    e.call(t);
  }
  function To(e, t) {
    var l = e.callbacks;
    if (l !== null)
      for (e.callbacks = null, e = 0; e < l.length; e++)
        bo(l[e], t);
  }
  var Gl = Je(null), $u = Je(0);
  function zo(e, t) {
    e = Al, se($u, e), se(Gl, t), Al = e | t.baseLanes;
  }
  function Is() {
    se($u, Al), se(Gl, Gl.current);
  }
  function $s() {
    Al = $u.current, He(Gl), He($u);
  }
  var ut = Je(null), ft = null;
  function wl(e) {
    var t = e.alternate;
    se(it, it.current & 1), se(ut, e), ft === null && (t === null || Gl.current !== null || t.memoizedState !== null) && (ft = e);
  }
  function Fs(e) {
    se(it, it.current), se(ut, e), ft === null && (ft = e);
  }
  function Eo(e) {
    e.tag === 22 ? (se(it, it.current), se(ut, e), ft === null && (ft = e)) : Vl();
  }
  function Vl() {
    se(it, it.current), se(ut, ut.current);
  }
  function Ot(e) {
    He(ut), ft === e && (ft = null), He(it);
  }
  var it = Je(0);
  function Vn(e, t) {
    se(ut, ut.current), se(it, t);
  }
  function ks(e) {
    He(it), He(ut), ft === e && (ft = null);
  }
  function Fu(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var l = t.memoizedState;
        if (l !== null && (l = l.dehydrated, l === null || Sr(l) || br(l)))
          return t;
      } else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
        if ((t.flags & 128) !== 0) return t;
      } else if (t.child !== null) {
        t.child.return = t, t = t.child;
        continue;
      }
      if (t === e) break;
      for (; t.sibling === null; ) {
        if (t.return === null || t.return === e) return null;
        t = t.return;
      }
      t.sibling.return = t.return, t = t.sibling;
    }
    return null;
  }
  var Tl = 0, ce = null, je = null, Ie = null, ku = !1, Ka = !1, ya = !1, Wu = 0, Qn = 0, Ia = null, fh = 0;
  function Ve() {
    throw Error(r(321));
  }
  function Ws(e, t) {
    if (t === null) return !1;
    for (var l = 0; l < t.length && l < e.length; l++)
      if (!xt(e[l], t[l])) return !1;
    return !0;
  }
  function Ps(e, t, l, a, n, u) {
    return Tl = u, ce = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, k.H = e === null || e.memoizedState === null ? id : sd, ya = !1, u = l(a, n), ya = !1, Ka && (u = Ao(
      t,
      l,
      a,
      n
    )), _o(e), u;
  }
  function _o(e) {
    k.H = ui;
    var t = je !== null && je.next !== null;
    if (Tl = 0, Ie = je = ce = null, ku = !1, Qn = 0, Ia = null, t) throw Error(r(300));
    e === null || $e || (e = e.dependencies, e !== null && Vu(e) && ($e = !0));
  }
  function Ao(e, t, l, a) {
    ce = e;
    var n = 0;
    do {
      if (Ka && (Ia = null), Qn = 0, Ka = !1, 25 <= n) throw Error(r(301));
      if (n += 1, Ie = je = null, e.updateQueue != null) {
        var u = e.updateQueue;
        u.lastEffect = null, u.events = null, u.stores = null, u.memoCache != null && (u.memoCache.index = 0);
      }
      k.H = yh, u = t(l, a);
    } while (Ka);
    return u;
  }
  function oh() {
    var e = k.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? Xn(t) : t, e = e.useState()[0], (je !== null ? je.memoizedState : null) !== e && (ce.flags |= 1024), t;
  }
  function ec() {
    var e = Wu !== 0;
    return Wu = 0, e;
  }
  function tc(e, t, l) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~l;
  }
  function lc(e) {
    if (ku) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      ku = !1;
    }
    Tl = 0, Ie = je = ce = null, Ka = !1, Qn = Wu = 0, Ia = null;
  }
  function mt() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return Ie === null ? ce.memoizedState = Ie = e : Ie = Ie.next = e, Ie;
  }
  function Ze() {
    if (je === null) {
      var e = ce.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = je.next;
    var t = Ie === null ? ce.memoizedState : Ie.next;
    if (t !== null)
      Ie = t, je = e;
    else {
      if (e === null)
        throw ce.alternate === null ? Error(r(467)) : Error(r(310));
      je = e, e = {
        memoizedState: je.memoizedState,
        baseState: je.baseState,
        baseQueue: je.baseQueue,
        queue: je.queue,
        next: null
      }, Ie === null ? ce.memoizedState = Ie = e : Ie = Ie.next = e;
    }
    return Ie;
  }
  function Pu() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function Xn(e) {
    var t = Qn;
    return Qn += 1, Ia === null && (Ia = []), e = ho(Ia, e, t), t = ce, (Ie === null ? t.memoizedState : Ie.next) === null && (t = t.alternate, k.H = t === null || t.memoizedState === null ? id : sd), e;
  }
  function ei(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return Xn(e);
      if (e.$$typeof === D) return;
      if (e.$$typeof === Ge) return nt(e);
    }
    throw Error(r(438, String(e)));
  }
  function ac(e) {
    var t = null, l = ce.updateQueue;
    if (l !== null && (t = l.memoCache), t == null) {
      var a = ce.alternate;
      a !== null && (a = a.updateQueue, a !== null && (a = a.memoCache, a != null && (t = {
        data: a.data.map(function(n) {
          return n.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), l === null && (l = Pu(), ce.updateQueue = l), l.memoCache = t, l = t.data[t.index], l === void 0)
      for (l = t.data[t.index] = Array(e), a = 0; a < e; a++)
        l[a] = It;
    return t.index++, l;
  }
  function zl(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function ti(e) {
    var t = Ze();
    return nc(t, je, e);
  }
  function nc(e, t, l) {
    var a = e.queue;
    if (a === null) throw Error(r(311));
    a.lastRenderedReducer = l;
    var n = e.baseQueue, u = a.pending;
    if (u !== null) {
      if (n !== null) {
        var i = n.next;
        n.next = u.next, u.next = i;
      }
      t.baseQueue = n = u, a.pending = null;
    }
    if (u = e.baseState, n === null) e.memoizedState = u;
    else {
      t = n.next;
      var c = i = null, o = null, S = t, _ = !1;
      do {
        var j = S.lane & -536870913;
        if (j !== S.lane ? (ve & j) === j : (Tl & j) === j) {
          var p = S.revertLane;
          if (p === 0)
            o !== null && (o = o.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: S.action,
              hasEagerState: S.hasEagerState,
              eagerState: S.eagerState,
              next: null
            }), j === ma && (_ = !0);
          else if ((Tl & p) === p) {
            S = S.next, p === ma && (_ = !0);
            continue;
          } else
            j = {
              lane: 0,
              revertLane: S.revertLane,
              gesture: null,
              action: S.action,
              hasEagerState: S.hasEagerState,
              eagerState: S.eagerState,
              next: null
            }, o === null ? (c = o = j, i = u) : o = o.next = j, ce.lanes |= p, Jl |= p;
          j = S.action, ya && l(u, j), u = S.hasEagerState ? S.eagerState : l(u, j);
        } else
          p = {
            lane: j,
            revertLane: S.revertLane,
            gesture: S.gesture,
            action: S.action,
            hasEagerState: S.hasEagerState,
            eagerState: S.eagerState,
            next: null
          }, o === null ? (c = o = p, i = u) : o = o.next = p, ce.lanes |= j, Jl |= j;
        S = S.next;
      } while (S !== null && S !== t);
      if (o === null ? i = u : o.next = c, !xt(u, e.memoizedState) && ($e = !0, _ && (l = Xa, l !== null)))
        throw l;
      e.memoizedState = u, e.baseState = i, e.baseQueue = o, a.lastRenderedState = u;
    }
    return n === null && (a.lanes = 0), [e.memoizedState, a.dispatch];
  }
  function uc(e) {
    var t = Ze(), l = t.queue;
    if (l === null) throw Error(r(311));
    l.lastRenderedReducer = e;
    var a = l.dispatch, n = l.pending, u = t.memoizedState;
    if (n !== null) {
      l.pending = null;
      var i = n = n.next;
      do
        u = e(u, i.action), i = i.next;
      while (i !== n);
      xt(u, t.memoizedState) || ($e = !0), t.memoizedState = u, t.baseQueue === null && (t.baseState = u), l.lastRenderedState = u;
    }
    return [u, a];
  }
  function No(e, t, l) {
    var a = ce, n = Ze(), u = fe;
    if (u) {
      if (l === void 0) throw Error(r(407));
      l = l();
    } else l = t();
    var i = !xt(
      (je || n).memoizedState,
      l
    );
    if (i && (n.memoizedState = l, $e = !0), n = n.queue, cc(jo.bind(null, a, n, e), [
      e
    ]), e = n.getSnapshot !== t || i || Ie !== null && (Ie.memoizedState.tag & 1) !== 0, $a(
      e ? 9 : 8,
      { destroy: void 0 },
      Oo.bind(null, a, n, l, t),
      null
    ), e) {
      if (a.flags |= 2048, Me === null) throw Error(r(349));
      u || (Tl & 127) !== 0 || xo(a, t, l);
    }
    return l;
  }
  function xo(e, t, l) {
    e.flags |= 16384, e = { getSnapshot: t, value: l }, t = ce.updateQueue, t === null ? (t = Pu(), ce.updateQueue = t, t.stores = [e]) : (l = t.stores, l === null ? t.stores = [e] : l.push(e));
  }
  function Oo(e, t, l, a) {
    t.value = l, t.getSnapshot = a, Mo(t) && Co(e);
  }
  function jo(e, t, l) {
    return l(function() {
      Mo(t) && Co(e);
    });
  }
  function Mo(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var l = t();
      return !xt(e, l);
    } catch {
      return !0;
    }
  }
  function Co(e) {
    var t = sa(e, 2);
    t !== null && zt(t, e, 2);
  }
  function ic(e) {
    var t = mt();
    if (typeof e == "function") {
      var l = e;
      if (e = l(), ya) {
        jl(!0);
        try {
          l();
        } finally {
          jl(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: zl,
      lastRenderedState: e
    }, t;
  }
  function Ro(e, t, l, a) {
    return e.baseState = l, nc(
      e,
      je,
      typeof a == "function" ? a : zl
    );
  }
  function dh(e, t, l, a, n) {
    if (ni(e)) throw Error(r(485));
    if (e = t.action, e !== null) {
      var u = {
        payload: n,
        action: e,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(i) {
          u.listeners.push(i);
        }
      };
      k.T !== null ? l(!0) : u.isTransition = !1, a(u), l = t.pending, l === null ? (u.next = t.pending = u, Do(t, u)) : (u.next = l.next, t.pending = l.next = u);
    }
  }
  function Do(e, t) {
    var l = t.action, a = t.payload, n = e.state;
    if (t.isTransition) {
      var u = k.T, i = {};
      i.types = u !== null ? u.types : null, k.T = i;
      try {
        var c = l(n, a), o = k.S;
        o !== null && o(i, c), qo(e, t, c);
      } catch (S) {
        sc(e, t, S);
      } finally {
        u !== null && i.types !== null && (u.types = i.types), k.T = u;
      }
    } else
      try {
        u = l(n, a), qo(e, t, u);
      } catch (S) {
        sc(e, t, S);
      }
  }
  function qo(e, t, l) {
    l !== null && typeof l == "object" && typeof l.then == "function" ? l.then(
      function(a) {
        Uo(e, t, a);
      },
      function(a) {
        return sc(e, t, a);
      }
    ) : Uo(e, t, l);
  }
  function Uo(e, t, l) {
    t.status = "fulfilled", t.value = l, Ho(t), e.state = l, t = e.pending, t !== null && (l = t.next, l === t ? e.pending = null : (l = l.next, t.next = l, Do(e, l)));
  }
  function sc(e, t, l) {
    var a = e.pending;
    if (e.pending = null, a !== null) {
      a = a.next;
      do
        t.status = "rejected", t.reason = l, Ho(t), t = t.next;
      while (t !== a);
    }
    e.action = null;
  }
  function Ho(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function Bo(e, t) {
    return t;
  }
  function Lo(e, t) {
    if (fe) {
      var l = Me.formState;
      if (l !== null) {
        e: {
          var a = ce;
          if (fe) {
            if (Re) {
              t: {
                for (var n = Re, u = Qt; n.nodeType !== 8; ) {
                  if (!u) {
                    n = null;
                    break t;
                  }
                  if (n = Zt(
                    n.nextSibling
                  ), n === null) {
                    n = null;
                    break t;
                  }
                }
                u = n.data, n = u === "F!" || u === "F" ? n : null;
              }
              if (n) {
                Re = Zt(
                  n.nextSibling
                ), a = n.data === "F!";
                break e;
              }
            }
            ql(a);
          }
          a = !1;
        }
        a && (t = l[0]);
      }
    }
    return l = mt(), l.memoizedState = l.baseState = t, a = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Bo,
      lastRenderedState: t
    }, l.queue = a, l = ad.bind(
      null,
      ce,
      a
    ), a.dispatch = l, a = ic(!1), u = mc.bind(
      null,
      ce,
      !1,
      a.queue
    ), a = mt(), n = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, a.queue = n, l = dh.bind(
      null,
      ce,
      n,
      u,
      l
    ), n.dispatch = l, a.memoizedState = e, [t, l, !1];
  }
  function Yo(e) {
    var t = Ze();
    return Go(t, je, e);
  }
  function Go(e, t, l) {
    if (t = nc(
      e,
      t,
      Bo
    )[0], e = ti(zl)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var a = Xn(t);
      } catch (i) {
        throw i === Za ? Zu : i;
      }
    else a = t;
    t = Ze();
    var n = t.queue, u = n.dispatch;
    return l !== t.memoizedState && (ce.flags |= 2048, $a(
      9,
      { destroy: void 0 },
      mh.bind(null, n, l),
      null
    )), [a, u, e];
  }
  function mh(e, t) {
    e.action = t;
  }
  function wo(e) {
    var t = Ze(), l = je;
    if (l !== null)
      return Go(t, l, e);
    Ze(), t = t.memoizedState, l = Ze();
    var a = l.queue.dispatch;
    return l.memoizedState = e, [t, a, !1];
  }
  function $a(e, t, l, a) {
    return e = { tag: e, create: l, deps: a, inst: t, next: null }, t = ce.updateQueue, t === null && (t = Pu(), ce.updateQueue = t), l = t.lastEffect, l === null ? t.lastEffect = e.next = e : (a = l.next, l.next = e, e.next = a, t.lastEffect = e), e;
  }
  function Vo() {
    return Ze().memoizedState;
  }
  function li(e, t, l, a) {
    var n = mt();
    ce.flags |= e, n.memoizedState = $a(
      1 | t,
      { destroy: void 0 },
      l,
      a === void 0 ? null : a
    );
  }
  function ai(e, t, l, a) {
    var n = Ze();
    a = a === void 0 ? null : a;
    var u = n.memoizedState.inst;
    je !== null && a !== null && Ws(a, je.memoizedState.deps) ? n.memoizedState = $a(t, u, l, a) : (ce.flags |= e, n.memoizedState = $a(
      1 | t,
      u,
      l,
      a
    ));
  }
  function Qo(e, t) {
    li(8390656, 8, e, t);
  }
  function cc(e, t) {
    ai(2048, 8, e, t);
  }
  function vh(e) {
    ce.flags |= 4;
    var t = ce.updateQueue;
    if (t === null)
      t = Pu(), ce.updateQueue = t, t.events = [e];
    else {
      var l = t.events;
      l === null ? t.events = [e] : l.push(e);
    }
  }
  function Xo(e) {
    var t = Ze().memoizedState;
    return vh({ ref: t, nextImpl: e }), function() {
      if ((Ee & 2) !== 0) throw Error(r(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function Zo(e, t) {
    return ai(4, 2, e, t);
  }
  function Jo(e, t) {
    return ai(4, 4, e, t);
  }
  function Ko(e, t) {
    if (typeof t == "function") {
      e = e();
      var l = t(e);
      return function() {
        typeof l == "function" ? l() : t(null);
      };
    }
    if (t != null)
      return e = e(), t.current = e, function() {
        t.current = null;
      };
  }
  function Io(e, t, l) {
    l = l != null ? l.concat([e]) : null, ai(4, 4, Ko.bind(null, t, e), l);
  }
  function rc() {
  }
  function $o(e, t) {
    var l = Ze();
    t = t === void 0 ? null : t;
    var a = l.memoizedState;
    return t !== null && Ws(t, a[1]) ? a[0] : (l.memoizedState = [e, t], e);
  }
  function Fo(e, t) {
    var l = Ze();
    t = t === void 0 ? null : t;
    var a = l.memoizedState;
    if (t !== null && Ws(t, a[1]))
      return a[0];
    if (a = e(), ya) {
      jl(!0);
      try {
        e();
      } finally {
        jl(!1);
      }
    }
    return l.memoizedState = [a, t], a;
  }
  function fc(e, t, l) {
    return l === void 0 || (Tl & 1073741824) !== 0 && (ve & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = l, e = im(), ce.lanes |= e, Jl |= e, l);
  }
  function ko(e, t, l, a) {
    return xt(l, t) ? l : Gl.current !== null ? (e = fc(e, l, a), xt(e, t) || ($e = !0), e) : (Tl & 106) === 0 || (Tl & 1073741824) !== 0 && (ve & 261930) === 0 ? ($e = !0, e.memoizedState = l) : (e = im(), ce.lanes |= e, Jl |= e, t);
  }
  function Wo(e, t, l, a, n) {
    var u = ae.p;
    ae.p = u !== 0 && 8 > u ? u : 8;
    var i = k.T, c = {};
    c.types = i !== null ? i.types : null, k.T = c, mc(e, !1, t, l);
    try {
      var o = n(), S = k.S;
      if (S !== null && S(c, o), o !== null && typeof o == "object" && typeof o.then == "function") {
        var _ = rh(
          o,
          a
        );
        Zn(
          e,
          t,
          _,
          Rt(e)
        );
      } else
        Zn(
          e,
          t,
          a,
          Rt(e)
        );
    } catch (j) {
      Zn(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: j },
        Rt()
      );
    } finally {
      ae.p = u, i !== null && c.types !== null && (i.types = c.types), k.T = i;
    }
  }
  function hh() {
  }
  function oc(e, t, l, a) {
    if (e.tag !== 5) throw Error(r(476));
    var n = Po(e).queue;
    Wo(
      e,
      n,
      t,
      J,
      l === null ? hh : function() {
        return ed(e), l(a);
      }
    );
  }
  function Po(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: J,
      baseState: J,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: zl,
        lastRenderedState: J
      },
      next: null
    };
    var l = {};
    return t.next = {
      memoizedState: l,
      baseState: l,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: zl,
        lastRenderedState: l
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function ed(e) {
    var t = Po(e);
    t.next === null && (t = e.alternate.memoizedState), Zn(
      e,
      t.next.queue,
      {},
      Rt()
    );
  }
  function dc() {
    return nt(hn);
  }
  function td() {
    return Ze().memoizedState;
  }
  function ld() {
    return Ze().memoizedState;
  }
  function gh(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var l = Rt();
          e = Ll(l);
          var a = Yl(t, e, l);
          a !== null && (zt(a, t, l), Yn(a, t, l)), t = { cache: Gs() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function ph(e, t, l) {
    var a = Rt();
    l = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: l,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, ni(e) ? nd(t, l) : (l = Cs(e, t, l, a), l !== null && (zt(l, e, a), ud(l, t, a)));
  }
  function ad(e, t, l) {
    var a = Rt();
    Zn(e, t, l, a);
  }
  function Zn(e, t, l, a) {
    var n = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: l,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (ni(e)) nd(t, n);
    else {
      var u = e.alternate;
      if (e.lanes === 0 && (u === null || u.lanes === 0) && (u = t.lastRenderedReducer, u !== null))
        try {
          var i = t.lastRenderedState, c = u(i, l);
          if (n.hasEagerState = !0, n.eagerState = c, xt(c, i))
            return Uu(e, t, n, 0), Me === null && qu(), !1;
        } catch {
        } finally {
        }
      if (l = Cs(e, t, n, a), l !== null)
        return zt(l, e, a), ud(l, t, a), !0;
    }
    return !1;
  }
  function mc(e, t, l, a) {
    if (a = {
      lane: 2,
      revertLane: ar(),
      gesture: null,
      action: a,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, ni(e)) {
      if (t) throw Error(r(479));
    } else
      t = Cs(
        e,
        l,
        a,
        2
      ), t !== null && zt(t, e, 2);
  }
  function ni(e) {
    var t = e.alternate;
    return e === ce || t !== null && t === ce;
  }
  function nd(e, t) {
    Ka = ku = !0;
    var l = e.pending;
    l === null ? t.next = t : (t.next = l.next, l.next = t), e.pending = t;
  }
  function ud(e, t, l) {
    if ((l & 4194048) !== 0) {
      var a = t.lanes;
      a &= e.pendingLanes, l |= a, t.lanes = l, nf(e, l);
    }
  }
  var ui = {
    readContext: nt,
    use: ei,
    useCallback: Ve,
    useContext: Ve,
    useEffect: Ve,
    useImperativeHandle: Ve,
    useLayoutEffect: Ve,
    useInsertionEffect: Ve,
    useMemo: Ve,
    useReducer: Ve,
    useRef: Ve,
    useState: Ve,
    useDebugValue: Ve,
    useDeferredValue: Ve,
    useTransition: Ve,
    useSyncExternalStore: Ve,
    useId: Ve,
    useHostTransitionStatus: Ve,
    useFormState: Ve,
    useActionState: Ve,
    useOptimistic: Ve,
    useMemoCache: Ve,
    useCacheRefresh: Ve,
    useEffectEvent: Ve
  }, id = {
    readContext: nt,
    use: ei,
    useCallback: function(e, t) {
      return mt().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: nt,
    useEffect: Qo,
    useImperativeHandle: function(e, t, l) {
      l = l != null ? l.concat([e]) : null, li(
        4194308,
        4,
        Ko.bind(null, t, e),
        l
      );
    },
    useLayoutEffect: function(e, t) {
      return li(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      li(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var l = mt();
      t = t === void 0 ? null : t;
      var a = e();
      if (ya) {
        jl(!0);
        try {
          e();
        } finally {
          jl(!1);
        }
      }
      return l.memoizedState = [a, t], a;
    },
    useReducer: function(e, t, l) {
      var a = mt();
      if (l !== void 0) {
        var n = l(t);
        if (ya) {
          jl(!0);
          try {
            l(t);
          } finally {
            jl(!1);
          }
        }
      } else n = t;
      return a.memoizedState = a.baseState = n, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: n
      }, a.queue = e, e = e.dispatch = ph.bind(
        null,
        ce,
        e
      ), [a.memoizedState, e];
    },
    useRef: function(e) {
      var t = mt();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = ic(e);
      var t = e.queue, l = ad.bind(null, ce, t);
      return t.dispatch = l, [e.memoizedState, l];
    },
    useDebugValue: rc,
    useDeferredValue: function(e, t) {
      var l = mt();
      return fc(l, e, t);
    },
    useTransition: function() {
      var e = ic(!1);
      return e = Wo.bind(
        null,
        ce,
        e.queue,
        !0,
        !1
      ), mt().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, l) {
      var a = ce, n = mt();
      if (fe) {
        if (l === void 0)
          throw Error(r(407));
        l = l();
      } else {
        if (l = t(), Me === null)
          throw Error(r(349));
        (ve & 127) !== 0 || xo(a, t, l);
      }
      n.memoizedState = l;
      var u = { value: l, getSnapshot: t };
      return n.queue = u, Qo(jo.bind(null, a, u, e), [
        e
      ]), a.flags |= 2048, $a(
        9,
        { destroy: void 0 },
        Oo.bind(
          null,
          a,
          u,
          l,
          t
        ),
        null
      ), l;
    },
    useId: function() {
      var e = mt(), t = Me.identifierPrefix;
      if (fe) {
        var l = al, a = ll;
        l = (a & ~(1 << 32 - At(a) - 1)).toString(32) + l, t = "_" + t + "R_" + l, l = Wu++, 0 < l && (t += "H" + l.toString(32)), t += "_";
      } else
        l = fh++, t = "_" + t + "r_" + l.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: dc,
    useFormState: Lo,
    useActionState: Lo,
    useOptimistic: function(e) {
      var t = mt();
      t.memoizedState = t.baseState = e;
      var l = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = l, t = mc.bind(
        null,
        ce,
        !0,
        l
      ), l.dispatch = t, [e, t];
    },
    useMemoCache: ac,
    useCacheRefresh: function() {
      return mt().memoizedState = gh.bind(
        null,
        ce
      );
    },
    useEffectEvent: function(e) {
      var t = mt(), l = { impl: e };
      return t.memoizedState = l, function() {
        if ((Ee & 2) !== 0)
          throw Error(r(440));
        return l.impl.apply(void 0, arguments);
      };
    }
  }, sd = {
    readContext: nt,
    use: ei,
    useCallback: $o,
    useContext: nt,
    useEffect: cc,
    useImperativeHandle: Io,
    useInsertionEffect: Zo,
    useLayoutEffect: Jo,
    useMemo: Fo,
    useReducer: ti,
    useRef: Vo,
    useState: function() {
      return ti(zl);
    },
    useDebugValue: rc,
    useDeferredValue: function(e, t) {
      var l = Ze();
      return ko(
        l,
        je.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = ti(zl)[0], t = Ze().memoizedState;
      return [
        typeof e == "boolean" ? e : Xn(e),
        t
      ];
    },
    useSyncExternalStore: No,
    useId: td,
    useHostTransitionStatus: dc,
    useFormState: Yo,
    useActionState: Yo,
    useOptimistic: function(e, t) {
      var l = Ze();
      return Ro(l, je, e, t);
    },
    useMemoCache: ac,
    useCacheRefresh: ld,
    useEffectEvent: Xo
  }, yh = {
    readContext: nt,
    use: ei,
    useCallback: $o,
    useContext: nt,
    useEffect: cc,
    useImperativeHandle: Io,
    useInsertionEffect: Zo,
    useLayoutEffect: Jo,
    useMemo: Fo,
    useReducer: uc,
    useRef: Vo,
    useState: function() {
      return uc(zl);
    },
    useDebugValue: rc,
    useDeferredValue: function(e, t) {
      var l = Ze();
      return je === null ? fc(l, e, t) : ko(
        l,
        je.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = uc(zl)[0], t = Ze().memoizedState;
      return [
        typeof e == "boolean" ? e : Xn(e),
        t
      ];
    },
    useSyncExternalStore: No,
    useId: td,
    useHostTransitionStatus: dc,
    useFormState: wo,
    useActionState: wo,
    useOptimistic: function(e, t) {
      var l = Ze();
      return je !== null ? Ro(l, je, e, t) : (l.baseState = e, [e, l.queue.dispatch]);
    },
    useMemoCache: ac,
    useCacheRefresh: ld,
    useEffectEvent: Xo
  };
  function vc(e, t, l, a) {
    t = e.memoizedState, l = l(a, t), l = l == null ? t : Z({}, t, l), e.memoizedState = l, e.lanes === 0 && (e.updateQueue.baseState = l);
  }
  var hc = {
    enqueueSetState: function(e, t, l) {
      e = e._reactInternals;
      var a = Rt(), n = Ll(a);
      n.payload = t, l != null && (n.callback = l), t = Yl(e, n, a), t !== null && (zt(t, e, a), Yn(t, e, a));
    },
    enqueueReplaceState: function(e, t, l) {
      e = e._reactInternals;
      var a = Rt(), n = Ll(a);
      n.tag = 1, n.payload = t, l != null && (n.callback = l), t = Yl(e, n, a), t !== null && (zt(t, e, a), Yn(t, e, a));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var l = Rt(), a = Ll(l);
      a.tag = 2, t != null && (a.callback = t), t = Yl(e, a, l), t !== null && (zt(t, e, l), Yn(t, e, l));
    }
  };
  function cd(e, t, l, a, n, u, i) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(a, u, i) : t.prototype && t.prototype.isPureReactComponent ? !Cn(l, a) || !Cn(n, u) : !0;
  }
  function rd(e, t, l, a) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(l, a), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(l, a), t.state !== e && hc.enqueueReplaceState(t, t.state, null);
  }
  function Sa(e, t) {
    var l = t;
    if ("ref" in t) {
      l = {};
      for (var a in t)
        a !== "ref" && (l[a] = t[a]);
    }
    if (e = e.defaultProps) {
      l === t && (l = Z({}, l));
      for (var n in e)
        l[n] === void 0 && (l[n] = e[n]);
    }
    return l;
  }
  function fd(e) {
    Du(e);
  }
  function od(e) {
    console.error(e);
  }
  function dd(e) {
    Du(e);
  }
  function ii(e, t) {
    try {
      var l = e.onUncaughtError;
      l(t.value, { componentStack: t.stack });
    } catch (a) {
      setTimeout(function() {
        throw a;
      });
    }
  }
  function md(e, t, l) {
    try {
      var a = e.onCaughtError;
      a(l.value, {
        componentStack: l.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (n) {
      setTimeout(function() {
        throw n;
      });
    }
  }
  function gc(e, t, l) {
    return l = Ll(l), l.tag = 3, l.payload = { element: null }, l.callback = function() {
      ii(e, t);
    }, l;
  }
  function vd(e) {
    return e = Ll(e), e.tag = 3, e;
  }
  function hd(e, t, l, a) {
    var n = l.type.getDerivedStateFromError;
    if (typeof n == "function") {
      var u = a.value;
      e.payload = function() {
        return n(u);
      }, e.callback = function() {
        md(t, l, a);
      };
    }
    var i = l.stateNode;
    i !== null && typeof i.componentDidCatch == "function" && (e.callback = function() {
      md(t, l, a), typeof n != "function" && (Kl === null ? Kl = /* @__PURE__ */ new Set([this]) : Kl.add(this));
      var c = a.stack;
      this.componentDidCatch(a.value, {
        componentStack: c !== null ? c : ""
      });
    });
  }
  function Sh(e, t, l, a, n) {
    if (l.flags |= 32768, a !== null && typeof a == "object" && typeof a.then == "function") {
      if (t = l.alternate, t !== null && oa(
        t,
        l,
        n,
        !0
      ), l = ut.current, l !== null) {
        switch (l.tag) {
          case 31:
          case 13:
          case 19:
            return ft === null ? xi() : l.alternate === null && Qe === 0 && (Qe = 3), l.flags &= -257, l.flags |= 65536, l.lanes = n, a === Ju ? l.flags |= 16384 : (t = l.updateQueue, t === null ? l.updateQueue = /* @__PURE__ */ new Set([a]) : t.add(a), er(e, a, n)), !1;
          case 22:
            return l.flags |= 65536, a === Ju ? l.flags |= 16384 : (t = l.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([a])
            }, l.updateQueue = t) : (l = t.retryQueue, l === null ? t.retryQueue = /* @__PURE__ */ new Set([a]) : l.add(a)), er(e, a, n)), !1;
        }
        throw Error(r(435, l.tag));
      }
      return er(e, a, n), xi(), !1;
    }
    if (fe)
      return t = ut.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = n, a !== Hs && (e = Error(r(422), { cause: a }), qn(Gt(e, l)))) : (a !== Hs && (t = Error(r(423), {
        cause: a
      }), qn(
        Gt(t, l)
      )), e = e.current.alternate, e.flags |= 65536, n &= -n, e.lanes |= n, a = Gt(a, l), n = gc(
        e.stateNode,
        a,
        n
      ), Js(e, n), Qe !== 4 && (Qe = 2)), !1;
    var u = Error(r(520), { cause: a });
    if (u = Gt(u, l), Pn === null ? Pn = [u] : Pn.push(u), Qe !== 4 && (Qe = 2), t === null) return !0;
    a = Gt(a, l), l = t;
    do {
      switch (l.tag) {
        case 3:
          return l.flags |= 65536, e = n & -n, l.lanes |= e, e = gc(l.stateNode, a, e), Js(l, e), !1;
        case 1:
          if (t = l.type, u = l.stateNode, (l.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || u !== null && typeof u.componentDidCatch == "function" && (Kl === null || !Kl.has(u))))
            return l.flags |= 65536, n &= -n, l.lanes |= n, n = vd(n), hd(
              n,
              e,
              l,
              a
            ), Js(l, n), !1;
          break;
        case 22:
          if (l.memoizedState !== null)
            return l.flags |= 65536, !1;
      }
      l = l.return;
    } while (l !== null);
    return !1;
  }
  var pc = Error(r(461)), $e = !1;
  function We(e, t, l, a) {
    t.child = e === null ? So(t, null, l, a) : pa(
      t,
      e.child,
      l,
      a
    );
  }
  function gd(e, t, l, a, n) {
    l = l.render;
    var u = t.ref;
    if ("ref" in a) {
      var i = {};
      for (var c in a)
        c !== "ref" && (i[c] = a[c]);
    } else i = a;
    return da(t), a = Ps(
      e,
      t,
      l,
      i,
      u,
      n
    ), c = ec(), e !== null && !$e ? (tc(e, t, n), El(e, t, n)) : (fe && c && Yu(t), t.flags |= 1, We(e, t, a, n), t.child);
  }
  function pd(e, t, l, a, n) {
    if (e === null) {
      var u = l.type;
      return typeof u == "function" && !Rs(u) && u.defaultProps === void 0 && l.compare === null ? (t.tag = 15, t.type = u, yd(
        e,
        t,
        u,
        a,
        n
      )) : (e = Bu(
        l.type,
        null,
        a,
        t,
        t.mode,
        n
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (u = e.child, !Ac(e, n)) {
      var i = u.memoizedProps;
      if (l = l.compare, l = l !== null ? l : Cn, l(i, a) && e.ref === t.ref)
        return El(e, t, n);
    }
    return t.flags |= 1, e = pl(u, a), e.ref = t.ref, e.return = t, t.child = e;
  }
  function yd(e, t, l, a, n) {
    if (e !== null) {
      var u = e.memoizedProps;
      if (Cn(u, a) && e.ref === t.ref)
        if ($e = !1, t.pendingProps = a = u, Ac(e, n))
          (e.flags & 131072) !== 0 && ($e = !0);
        else
          return t.lanes = e.lanes, El(e, t, n);
    }
    return yc(
      e,
      t,
      l,
      a,
      n
    );
  }
  function Sd(e, t, l, a) {
    var n = a.children, u = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), a.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (u = u !== null ? u.baseLanes | l : l, e !== null) {
          for (a = t.child = e.child, n = 0; a !== null; )
            n = n | a.lanes | a.childLanes, a = a.sibling;
          a = n & ~u;
        } else a = 0, t.child = null;
        return bd(
          e,
          t,
          u,
          l,
          a
        );
      }
      if ((l & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && Xu(
          t,
          u !== null ? u.cachePool : null
        ), u !== null ? zo(t, u) : Is(), Eo(t);
      else
        return a = t.lanes = 536870912, bd(
          e,
          t,
          u !== null ? u.baseLanes | l : l,
          l,
          a
        );
    } else
      u !== null ? (Xu(t, u.cachePool), zo(t, u), Vl(), t.memoizedState = null) : (e !== null && Xu(t, null), Is(), Vl());
    return We(e, t, n, l), t.child;
  }
  function Jn(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function bd(e, t, l, a, n) {
    var u = Vs();
    return u = u === null ? null : { parent: Ke._currentValue, pool: u }, t.memoizedState = {
      baseLanes: l,
      cachePool: u
    }, e !== null && Xu(t, null), Is(), Eo(t), e !== null && oa(e, t, a, !0), t.childLanes = n, null;
  }
  function si(e, t) {
    return t = ci(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function Td(e, t, l) {
    return pa(t, e.child, null, l), e = si(t, t.pendingProps), e.flags |= 2, Ot(t), t.memoizedState = null, e;
  }
  function bh(e, t, l) {
    var a = t.pendingProps, n = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (fe) {
        if (a.mode === "hidden")
          return e = si(t, a), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, Jn(null, e);
        if (Fs(t), (e = Re) ? (e = Km(
          e,
          Qt
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Rl !== null ? { id: ll, overflow: al } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, l = ao(e), l.return = t, t.child = l, et = t, Re = null)) : e = null, e === null) throw ql(t);
        return t.lanes = 536870912, null;
      }
      return si(t, a);
    }
    var u = e.memoizedState;
    if (u !== null) {
      var i = u.dehydrated;
      if (Fs(t), n)
        if (t.flags & 256)
          t.flags &= -257, t = Td(
            e,
            t,
            l
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(r(558));
      else if ($e || oa(e, t, l, !1), n = (l & e.childLanes) !== 0, $e || n) {
        if (Gl.current === null) {
          if (a = Me, a !== null && (i = uf(a, l), i !== 0 && i !== u.retryLane))
            throw u.retryLane = i, sa(e, i), zt(a, e, i), pc;
          xi();
        }
        t = Td(
          e,
          t,
          l
        );
      } else
        e = u.treeContext, Re = Zt(i.nextSibling), et = t, fe = !0, Dl = null, Qt = !1, e !== null && io(t, e), t = si(t, a), t.flags |= 134221824;
      return t;
    }
    return e = pl(e.child, {
      mode: a.mode,
      children: a.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function Fa(e, t) {
    var l = t.ref;
    if (l === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof l != "function" && typeof l != "object")
        throw Error(r(284));
      (e === null || e.ref !== l) && (t.flags |= 4194816);
    }
  }
  function yc(e, t, l, a, n) {
    return da(t), l = Ps(
      e,
      t,
      l,
      a,
      void 0,
      n
    ), a = ec(), e !== null && !$e ? (tc(e, t, n), El(e, t, n)) : (fe && a && Yu(t), t.flags |= 1, We(e, t, l, n), t.child);
  }
  function zd(e, t, l, a, n, u) {
    return da(t), t.updateQueue = null, l = Ao(
      t,
      a,
      l,
      n
    ), _o(e), a = ec(), e !== null && !$e ? (tc(e, t, u), El(e, t, u)) : (fe && a && Yu(t), t.flags |= 1, We(e, t, l, u), t.child);
  }
  function Ed(e, t, l, a, n) {
    if (da(t), t.stateNode === null) {
      var u = Ga, i = l.contextType;
      typeof i == "object" && i !== null && (u = nt(i)), u = new l(a, u), t.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null, u.updater = hc, t.stateNode = u, u._reactInternals = t, u = t.stateNode, u.props = a, u.state = t.memoizedState, u.refs = {}, Xs(t), i = l.contextType, u.context = typeof i == "object" && i !== null ? nt(i) : Ga, u.state = t.memoizedState, i = l.getDerivedStateFromProps, typeof i == "function" && (vc(
        t,
        l,
        i,
        a
      ), u.state = t.memoizedState), typeof l.getDerivedStateFromProps == "function" || typeof u.getSnapshotBeforeUpdate == "function" || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (i = u.state, typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount(), i !== u.state && hc.enqueueReplaceState(u, u.state, null), wn(t, a, u, n), Gn(), u.state = t.memoizedState), typeof u.componentDidMount == "function" && (t.flags |= 4194308), a = !0;
    } else if (e === null) {
      u = t.stateNode;
      var c = t.memoizedProps, o = Sa(l, c);
      u.props = o;
      var S = u.context, _ = l.contextType;
      i = Ga, typeof _ == "object" && _ !== null && (i = nt(_));
      var j = l.getDerivedStateFromProps;
      _ = typeof j == "function" || typeof u.getSnapshotBeforeUpdate == "function", c = t.pendingProps !== c, _ || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (c || S !== i) && rd(
        t,
        u,
        a,
        i
      ), Bl = !1;
      var p = t.memoizedState;
      u.state = p, wn(t, a, u, n), Gn(), S = t.memoizedState, c || p !== S || Bl ? (typeof j == "function" && (vc(
        t,
        l,
        j,
        a
      ), S = t.memoizedState), (o = Bl || cd(
        t,
        l,
        o,
        a,
        p,
        S,
        i
      )) ? (_ || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount()), typeof u.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = a, t.memoizedState = S), u.props = a, u.state = S, u.context = i, a = o) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), a = !1);
    } else {
      u = t.stateNode, Zs(e, t), i = t.memoizedProps, _ = Sa(l, i), u.props = _, j = t.pendingProps, p = u.context, S = l.contextType, o = Ga, typeof S == "object" && S !== null && (o = nt(S)), c = l.getDerivedStateFromProps, (S = typeof c == "function" || typeof u.getSnapshotBeforeUpdate == "function") || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (i !== j || p !== o) && rd(
        t,
        u,
        a,
        o
      ), Bl = !1, p = t.memoizedState, u.state = p, wn(t, a, u, n), Gn();
      var E = t.memoizedState;
      i !== j || p !== E || Bl || e !== null && e.dependencies !== null && Vu(e.dependencies) ? (typeof c == "function" && (vc(
        t,
        l,
        c,
        a
      ), E = t.memoizedState), (_ = Bl || cd(
        t,
        l,
        _,
        a,
        p,
        E,
        o
      ) || e !== null && e.dependencies !== null && Vu(e.dependencies)) ? (S || typeof u.UNSAFE_componentWillUpdate != "function" && typeof u.componentWillUpdate != "function" || (typeof u.componentWillUpdate == "function" && u.componentWillUpdate(a, E, o), typeof u.UNSAFE_componentWillUpdate == "function" && u.UNSAFE_componentWillUpdate(
        a,
        E,
        o
      )), typeof u.componentDidUpdate == "function" && (t.flags |= 4), typeof u.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof u.componentDidUpdate != "function" || i === e.memoizedProps && p === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || i === e.memoizedProps && p === e.memoizedState || (t.flags |= 1024), t.memoizedProps = a, t.memoizedState = E), u.props = a, u.state = E, u.context = o, a = _) : (typeof u.componentDidUpdate != "function" || i === e.memoizedProps && p === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || i === e.memoizedProps && p === e.memoizedState || (t.flags |= 1024), a = !1);
    }
    return u = a, Fa(e, t), a = (t.flags & 128) !== 0, u || a ? (u = t.stateNode, l = a && typeof l.getDerivedStateFromError != "function" ? null : u.render(), t.flags |= 1, e !== null && a ? (t.child = pa(
      t,
      e.child,
      null,
      n
    ), t.child = pa(
      t,
      null,
      l,
      n
    )) : We(e, t, l, n), t.memoizedState = u.state, e = t.child) : e = El(
      e,
      t,
      n
    ), e;
  }
  function _d(e, t, l, a) {
    return ra(), t.flags |= 256, We(e, t, l, a), t.child;
  }
  var Sc = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function bc(e) {
    return { baseLanes: e, cachePool: mo() };
  }
  function Tc(e, t, l) {
    return e = e !== null ? e.childLanes & ~l : 0, t && (e |= Ct), e;
  }
  function Ad(e, t, l) {
    var a = t.pendingProps, n = !1, u = (t.flags & 128) !== 0, i;
    if ((i = u) || (i = e !== null && e.memoizedState === null ? !1 : (it.current & 2) !== 0), i && (n = !0, t.flags &= -129), i = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (fe) {
        if (n ? wl(t) : Vl(), (e = Re) ? (e = Km(
          e,
          Qt
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Rl !== null ? { id: ll, overflow: al } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, l = ao(e), l.return = t, t.child = l, et = t, Re = null)) : e = null, e === null) throw ql(t);
        return br(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return u = a.children, a = a.fallback, n ? (Vl(), n = t.mode, u = ci(
        { mode: "hidden", children: u },
        n
      ), a = ca(
        a,
        n,
        l,
        null
      ), u.return = t, a.return = t, u.sibling = a, t.child = u, a = t.child, a.memoizedState = bc(l), a.childLanes = Tc(
        e,
        i,
        l
      ), t.memoizedState = Sc, Jn(null, a)) : (wl(t), zc(t, u));
    }
    var c = e.memoizedState;
    if (c !== null) {
      var o = c.dehydrated;
      if (o !== null)
        return Th(
          e,
          t,
          u,
          i,
          a,
          o,
          c,
          l
        );
    }
    return n ? (Vl(), n = a.fallback, u = t.mode, c = e.child, o = c.sibling, a = pl(c, {
      mode: "hidden",
      children: a.children
    }), a.subtreeFlags = c.subtreeFlags & 1206910976, o !== null ? n = pl(o, n) : (n = ca(
      n,
      u,
      l,
      null
    ), n.flags |= 2), n.return = t, a.return = t, a.sibling = n, t.child = a, Jn(null, a), a = t.child, n = e.child.memoizedState, n === null ? n = bc(l) : (u = n.cachePool, u !== null ? (c = Ke._currentValue, u = u.parent !== c ? { parent: c, pool: c } : u) : u = mo(), n = {
      baseLanes: n.baseLanes | l,
      cachePool: u
    }), a.memoizedState = n, a.childLanes = Tc(
      e,
      i,
      l
    ), t.memoizedState = Sc, Jn(e.child, a)) : (wl(t), l = e.child, e = l.sibling, l = pl(l, {
      mode: "visible",
      children: a.children
    }), l.return = t, l.sibling = null, e !== null && (i = t.deletions, i === null ? (t.deletions = [e], t.flags |= 16) : i.push(e)), t.child = l, t.memoizedState = null, l);
  }
  function zc(e, t) {
    return t = ci(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function ci(e, t) {
    return e = yt(22, e, null, t), e.lanes = 0, e;
  }
  function ri(e, t, l) {
    return pa(t, e.child, null, l), e = zc(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function Th(e, t, l, a, n, u, i, c) {
    if (l)
      return t.flags & 256 ? (wl(t), t.flags &= -257, ri(
        e,
        t,
        c
      )) : t.memoizedState !== null ? (Vl(), t.child = e.child, t.flags |= 128, null) : (Vl(), u = n.fallback, i = t.mode, n = ci(
        { mode: "visible", children: n.children },
        i
      ), u = ca(
        u,
        i,
        c,
        null
      ), u.flags |= 2, n.return = t, u.return = t, n.sibling = u, t.child = n, pa(t, e.child, null, c), n = t.child, n.memoizedState = bc(c), n.childLanes = Tc(
        e,
        a,
        c
      ), t.memoizedState = Sc, Jn(null, n));
    if (wl(t), br(u)) {
      if (a = u.nextSibling && u.nextSibling.dataset, a) var o = a.dgst;
      return a = o, a !== "" && (n = Error(r(419)), n.stack = "", n.digest = a, qn({ value: n, source: null, stack: null })), ri(
        e,
        t,
        c
      );
    }
    if ($e || oa(e, t, c, !1), a = (c & e.childLanes) !== 0, $e || a) {
      if (Gl.current !== null)
        return ri(
          e,
          t,
          c
        );
      if (a = Me, a !== null && (n = uf(
        a,
        c
      ), n !== 0 && n !== i.retryLane))
        throw i.retryLane = n, sa(e, n), zt(a, e, n), pc;
      return Sr(u) || xi(), ri(
        e,
        t,
        c
      );
    }
    return Sr(u) ? (t.flags |= 192, t.child = e.child, null) : (e = i.treeContext, Re = Zt(u.nextSibling), et = t, fe = !0, Dl = null, Qt = !1, e !== null && io(t, e), t = zc(
      t,
      n.children
    ), t.flags |= 134221824, t);
  }
  function Nd(e, t, l) {
    e.lanes |= t;
    var a = e.alternate;
    a !== null && (a.lanes |= t), wu(e.return, t, l);
  }
  function xd(e) {
    for (var t = null; e !== null; ) {
      var l = e.alternate;
      l !== null && Fu(l) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function fi(e, t, l, a, n, u) {
    var i = e.memoizedState;
    i === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: a,
      tail: l,
      tailMode: n,
      treeForkCount: u
    } : (i.isBackwards = t, i.rendering = null, i.renderingStartTime = 0, i.last = a, i.tail = l, i.tailMode = n, i.treeForkCount = u);
  }
  function Ec(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var l = t.sibling;
      t.sibling = e.child, e.child = t, t = l;
    }
  }
  function _c(e, t, l) {
    var a = t.pendingProps, n = a.revealOrder, u = a.tail;
    a = a.children;
    var i = it.current;
    if (t.flags & 128)
      return Vn(t, i), null;
    var c = (i & 2) !== 0;
    if (c ? (i = i & 1 | 2, t.flags |= 128) : i &= 1, Vn(t, i), n === "backwards" && e !== null ? (Ec(e), We(e, t, a, l), Ec(e)) : We(e, t, a, l), a = fe ? Dn : 0, !c && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && Nd(e, l, t);
        else if (e.tag === 19)
          Nd(e, l, t);
        else if (e.child !== null) {
          e.child.return = e, e = e.child;
          continue;
        }
        if (e === t) break e;
        for (; e.sibling === null; ) {
          if (e.return === null || e.return === t)
            break e;
          e = e.return;
        }
        e.sibling.return = e.return, e = e.sibling;
      }
    switch (n) {
      case "backwards":
        l = xd(t.child), l === null ? (n = t.child, t.child = null) : (n = l.sibling, l.sibling = null, Ec(t)), fi(
          t,
          !0,
          n,
          null,
          u,
          a
        );
        break;
      case "unstable_legacy-backwards":
        for (l = null, n = t.child, t.child = null; n !== null; ) {
          if (e = n.alternate, e !== null && Fu(e) === null) {
            t.child = n;
            break;
          }
          e = n.sibling, n.sibling = l, l = n, n = e;
        }
        fi(
          t,
          !0,
          l,
          null,
          u,
          a
        );
        break;
      case "together":
        fi(
          t,
          !1,
          null,
          null,
          void 0,
          a
        );
        break;
      case "independent":
        t.memoizedState = null;
        break;
      default:
        l = xd(t.child), l === null ? (n = t.child, t.child = null) : (n = l.sibling, l.sibling = null), fi(
          t,
          !1,
          n,
          l,
          u,
          a
        );
    }
    return t.child;
  }
  function Od(e, t, l) {
    var a = t.pendingProps;
    return Ul(t, t.type, a.value), We(e, t, a.children, l), t.child;
  }
  function El(e, t, l) {
    if (e !== null && (t.dependencies = e.dependencies), Jl |= t.lanes, (l & t.childLanes) === 0)
      if (e !== null) {
        if (oa(
          e,
          t,
          l,
          !1
        ), (l & t.childLanes) === 0)
          return null;
      } else return null;
    if (e !== null && t.child !== e.child)
      throw Error(r(153));
    if (t.child !== null) {
      for (e = t.child, l = pl(e, e.pendingProps), t.child = l, l.return = t; e.sibling !== null; )
        e = e.sibling, l = l.sibling = pl(e, e.pendingProps), l.return = t;
      l.sibling = null;
    }
    return t.child;
  }
  function Ac(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && Vu(e)));
  }
  function zh(e, t, l) {
    switch (t.tag) {
      case 3:
        xa(t, t.stateNode.containerInfo), Ul(t, Ke, e.memoizedState.cache), ra();
        break;
      case 27:
      case 5:
        Wi(t);
        break;
      case 4:
        xa(t, t.stateNode.containerInfo);
        break;
      case 10:
        Ul(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, Fs(t), null;
        break;
      case 13:
        var a = t.memoizedState;
        if (a !== null) {
          if (a.dehydrated !== null)
            return wl(t), t.flags |= 128, null;
          a = oa(
            e,
            t,
            l,
            !1
          );
          var n = t.child.childLanes;
          return a || (l & n) !== 0 ? Ad(e, t, l) : (wl(t), e = El(
            e,
            t,
            l
          ), e !== null ? e.sibling : null);
        }
        wl(t);
        break;
      case 19:
        if (t.flags & 128)
          return _c(
            e,
            t,
            l
          );
        if (n = (e.flags & 128) !== 0, a = (l & t.childLanes) !== 0, a || (oa(
          e,
          t,
          l,
          !1
        ), a = (l & t.childLanes) !== 0), n) {
          if (a)
            return _c(
              e,
              t,
              l
            );
          t.flags |= 128;
        }
        if (n = t.memoizedState, n !== null && (n.rendering = null, n.tail = null, n.lastEffect = null), Vn(t, it.current), a) break;
        return null;
      case 22:
        return t.lanes = 0, Sd(
          e,
          t,
          l,
          t.pendingProps
        );
      case 24:
        Ul(t, Ke, e.memoizedState.cache);
    }
    return El(e, t, l);
  }
  function jd(e, t, l) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        $e = !0;
      else {
        if (!Ac(e, l) && (t.flags & 128) === 0)
          return $e = !1, zh(
            e,
            t,
            l
          );
        $e = (e.flags & 131072) !== 0;
      }
    else
      $e = !1, fe && (t.flags & 1048576) !== 0 && uo(t, Dn, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var a = t.pendingProps;
          if (e = ha(t.elementType), t.type = e, typeof e == "function")
            Rs(e) ? (a = Sa(e, a), t.tag = 1, t = Ed(
              null,
              t,
              e,
              a,
              l
            )) : (t.tag = 0, t = yc(
              null,
              t,
              e,
              a,
              l
            ));
          else {
            if (e != null) {
              var n = e.$$typeof;
              if (n === w) {
                t.tag = 11, t = gd(
                  null,
                  t,
                  e,
                  a,
                  l
                );
                break e;
              } else if (n === _e) {
                t.tag = 14, t = pd(
                  null,
                  t,
                  e,
                  a,
                  l
                );
                break e;
              } else if (n === Ge) {
                t.tag = 10, t.type = e, t = Od(
                  null,
                  t,
                  l
                );
                break e;
              }
            }
            throw t = ye(e) || e, Error(r(306, t, ""));
          }
        }
        return t;
      case 0:
        return yc(
          e,
          t,
          t.type,
          t.pendingProps,
          l
        );
      case 1:
        return a = t.type, n = Sa(
          a,
          t.pendingProps
        ), Ed(
          e,
          t,
          a,
          n,
          l
        );
      case 3:
        e: {
          if (xa(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(r(387));
          a = t.pendingProps;
          var u = t.memoizedState;
          n = u.element, Zs(e, t), wn(t, a, null, l);
          var i = t.memoizedState;
          if (a = i.cache, Ul(t, Ke, a), a !== u.cache && Ys(
            t,
            [Ke],
            l,
            !0
          ), Gn(), a = i.element, u.isDehydrated)
            if (u = {
              element: a,
              isDehydrated: !1,
              cache: i.cache
            }, t.updateQueue.baseState = u, t.memoizedState = u, t.flags & 256) {
              t = _d(
                e,
                t,
                a,
                l
              );
              break e;
            } else if (a !== n) {
              n = Gt(
                Error(r(424)),
                t
              ), qn(n), t = _d(
                e,
                t,
                a,
                l
              );
              break e;
            } else {
              switch (e = t.stateNode.containerInfo, e.nodeType) {
                case 9:
                  e = e.body;
                  break;
                default:
                  e = e.nodeName === "HTML" ? e.ownerDocument.body : e;
              }
              for (Re = Zt(e.firstChild), et = t, fe = !0, Dl = null, Qt = !0, l = So(
                t,
                null,
                a,
                l
              ), t.child = l; l; )
                l.flags = l.flags & -3 | 134221824, l = l.sibling;
            }
          else {
            if (ra(), a === n) {
              t = El(
                e,
                t,
                l
              );
              break e;
            }
            We(e, t, a, l);
          }
          t = t.child;
        }
        return t;
      case 26:
        return Fa(e, t), e === null ? (l = e0(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = l : fe || (t.stateNode = Dm(
          t.type,
          t.pendingProps,
          gt.current,
          t
        )) : t.memoizedState = e0(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return Wi(t), e === null && fe && (a = t.stateNode = Fm(
          t.type,
          t.pendingProps,
          gt.current
        ), et = t, Qt = !0, n = Re, Fl(t.type) ? (Tr = n, Re = Zt(a.firstChild)) : Re = n), We(
          e,
          t,
          t.pendingProps.children,
          l
        ), Fa(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && fe && ((n = a = Re) && (a = gg(
          a,
          t.type,
          t.pendingProps,
          Qt
        ), a !== null ? (t.stateNode = a, et = t, Re = Zt(a.firstChild), Qt = !1, n = !0) : n = !1), n || ql(t)), Wi(t), n = t.type, u = t.pendingProps, i = e !== null ? e.memoizedProps : null, a = u.children, dr(n, u) ? a = null : i !== null && dr(n, i) && (t.flags |= 32), t.memoizedState !== null && (n = Ps(
          e,
          t,
          oh,
          null,
          null,
          l
        ), hn._currentValue = n), Fa(e, t), We(e, t, a, l), t.child;
      case 6:
        return e === null && fe && ((e = l = Re) && (l = pg(
          l,
          t.pendingProps,
          Qt
        ), l !== null ? (t.stateNode = l, et = t, Re = null, e = !0) : e = !1), e || ql(t)), null;
      case 13:
        return Ad(e, t, l);
      case 4:
        return xa(
          t,
          t.stateNode.containerInfo
        ), a = t.pendingProps, e === null ? t.child = pa(
          t,
          null,
          a,
          l
        ) : We(e, t, a, l), t.child;
      case 11:
        return gd(
          e,
          t,
          t.type,
          t.pendingProps,
          l
        );
      case 7:
        return a = t.pendingProps, Fa(e, t), We(e, t, a, l), t.child;
      case 8:
        return We(
          e,
          t,
          t.pendingProps.children,
          l
        ), t.child;
      case 12:
        return We(
          e,
          t,
          t.pendingProps.children,
          l
        ), t.child;
      case 10:
        return Od(e, t, l);
      case 9:
        return n = t.type._context, a = t.pendingProps.children, da(t), n = nt(n), a = a(n), t.flags |= 1, We(e, t, a, l), t.child;
      case 14:
        return pd(
          e,
          t,
          t.type,
          t.pendingProps,
          l
        );
      case 15:
        return yd(
          e,
          t,
          t.type,
          t.pendingProps,
          l
        );
      case 19:
        return _c(e, t, l);
      case 31:
        return bh(e, t, l);
      case 22:
        return Sd(
          e,
          t,
          l,
          t.pendingProps
        );
      case 24:
        return da(t), a = nt(Ke), e === null ? (n = Vs(), n === null && (n = Me, u = Gs(), n.pooledCache = u, u.refCount++, u !== null && (n.pooledCacheLanes |= l), n = u), t.memoizedState = { parent: a, cache: n }, Xs(t), Ul(t, Ke, n)) : ((e.lanes & l) !== 0 && (Zs(e, t), wn(t, null, null, l), Gn()), n = e.memoizedState, u = t.memoizedState, n.parent !== a ? (n = { parent: a, cache: a }, t.memoizedState = n, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = n), Ul(t, Ke, a)) : (a = u.cache, Ul(t, Ke, a), a !== n.cache && Ys(
          t,
          [Ke],
          l,
          !0
        ))), We(
          e,
          t,
          t.pendingProps.children,
          l
        ), t.child;
      case 30:
        return t.stateNode === null && (t.stateNode = {
          autoName: null,
          paired: null,
          clones: null,
          ref: null
        }), a = t.pendingProps, a.name != null && a.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : fe && Yu(t), e !== null && e.memoizedProps.name !== a.name ? t.flags |= 4194816 : Fa(e, t), We(e, t, a.children, l), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(r(156, t.tag));
  }
  function _l(e) {
    e.flags |= 4;
  }
  function Nc(e, t, l, a, n) {
    var u;
    if ((u = (e.mode & 32) !== 0) && (u = l === null ? n0(t, a) : n0(t, a) && (a.src !== l.src || a.srcSet !== l.srcSet)), u) {
      if (e.flags |= 16777216, (n & 335544128) === n)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (fm()) e.flags |= 8192;
        else
          throw ga = Ju, Qs;
    } else e.flags &= -16777217;
  }
  function Md(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !u0(t))
      if (fm()) e.flags |= 8192;
      else
        throw ga = Ju, Qs;
  }
  function oi(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? lf() : 536870912, e.lanes |= t, tn |= t);
  }
  function Kn(e, t) {
    if (!fe)
      switch (e.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var l = e.tail, a = null; l !== null; )
            l.alternate !== null && (a = l), l = l.sibling;
          a === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : a.sibling = null;
          break;
        default:
          for (t = e.tail, l = null; t !== null; )
            t.alternate !== null && (l = t), t = t.sibling;
          l === null ? e.tail = null : l.sibling = null;
      }
  }
  function De(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, l = 0, a = 0;
    if (t)
      for (var n = e.child; n !== null; )
        l |= n.lanes | n.childLanes, a |= n.subtreeFlags & 1206910976, a |= n.flags & 1206910976, n.return = e, n = n.sibling;
    else
      for (n = e.child; n !== null; )
        l |= n.lanes | n.childLanes, a |= n.subtreeFlags, a |= n.flags, n.return = e, n = n.sibling;
    return e.subtreeFlags |= a, e.childLanes = l, t;
  }
  function Eh(e, t, l) {
    var a = t.pendingProps;
    switch (Us(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return De(t), null;
      case 1:
        return De(t), null;
      case 3:
        return l = t.stateNode, a = null, e !== null && (a = e.memoizedState.cache), t.memoizedState.cache !== a && (t.flags |= 2048), bl(Ke), Bt(), l.pendingContext && (l.context = l.pendingContext, l.pendingContext = null), (e === null || e.child === null) && (Qa(t) ? _l(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, Bs())), De(t), null;
      case 26:
        var n = t.type, u = t.memoizedState;
        return e === null ? (_l(t), u !== null ? (De(t), Md(t, u)) : (De(t), Nc(
          t,
          n,
          null,
          a,
          l
        ))) : u ? u !== e.memoizedState ? (_l(t), De(t), Md(t, u)) : (De(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== a && _l(t), De(t), Nc(
          t,
          n,
          e,
          a,
          l
        )), null;
      case 27:
        if (gu(t), l = gt.current, n = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== a && _l(t);
        else {
          if (!a) {
            if (t.stateNode === null)
              throw Error(r(166));
            return De(t), t.subtreeFlags &= -33554433, null;
          }
          e = we.current, Qa(t) ? so(t) : (e = Fm(n, a, l), t.stateNode = e, _l(t));
        }
        return De(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (gu(t), n = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== a && _l(t);
        else {
          if (!a) {
            if (t.stateNode === null)
              throw Error(r(166));
            return De(t), t.subtreeFlags &= -33554433, null;
          }
          if (u = we.current, Qa(t))
            so(t);
          else {
            var i = nu(
              gt.current
            );
            switch (u) {
              case 1:
                u = i.createElementNS(
                  "http://www.w3.org/2000/svg",
                  n
                );
                break;
              case 2:
                u = i.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  n
                );
                break;
              default:
                switch (n) {
                  case "svg":
                    u = i.createElementNS(
                      "http://www.w3.org/2000/svg",
                      n
                    );
                    break;
                  case "math":
                    u = i.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      n
                    );
                    break;
                  case "script":
                    u = i.createElement("div"), u.innerHTML = "<script><\/script>", u = u.removeChild(
                      u.firstChild
                    );
                    break;
                  case "select":
                    u = typeof a.is == "string" ? i.createElement("select", {
                      is: a.is
                    }) : i.createElement("select"), a.multiple ? u.multiple = !0 : a.size && (u.size = a.size);
                    break;
                  default:
                    u = typeof a.is == "string" ? i.createElement(n, { is: a.is }) : i.createElement(n);
                }
            }
            u[at] = t, u[pt] = a;
            e: for (i = t.child; i !== null; ) {
              if (i.tag === 5 || i.tag === 6)
                u.appendChild(i.stateNode);
              else if (i.tag !== 4 && i.tag !== 27 && i.child !== null) {
                i.child.return = i, i = i.child;
                continue;
              }
              if (i === t) break e;
              for (; i.sibling === null; ) {
                if (i.return === null || i.return === t)
                  break e;
                i = i.return;
              }
              i.sibling.return = i.return, i = i.sibling;
            }
            t.stateNode = u;
            e: switch (ct(u, n, a), n) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                a = !!a.autoFocus;
                break e;
              case "img":
                a = !0;
                break e;
              default:
                a = !1;
            }
            a && _l(t);
          }
        }
        return De(t), t.subtreeFlags &= -33554433, Nc(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          l
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== a && _l(t);
        else {
          if (typeof a != "string" && t.stateNode === null)
            throw Error(r(166));
          if (e = gt.current, Qa(t)) {
            if (e = t.stateNode, l = t.memoizedProps, a = null, n = et, n !== null)
              switch (n.tag) {
                case 27:
                case 5:
                  a = n.memoizedProps;
              }
            e[at] = t, e = !!(e.nodeValue === l || a !== null && a.suppressHydrationWarning === !0 || jm(e.nodeValue, l)), e || ql(t, !0);
          } else
            e = nu(e).createTextNode(
              a
            ), e[at] = t, t.stateNode = e;
        }
        return De(t), null;
      case 31:
        if (l = t.memoizedState, e === null || e.memoizedState !== null) {
          if (a = Qa(t), l !== null) {
            if (e === null) {
              if (!a) throw Error(r(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(r(557));
              e[at] = t;
            } else
              ra(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            De(t), e = !1;
          } else
            l = Bs(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = l), e = !0;
          if (!e)
            return t.flags & 256 ? (Ot(t), t) : (Ot(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(r(558));
        }
        return De(t), null;
      case 13:
        if (a = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (n = Qa(t), a !== null && a.dehydrated !== null) {
            if (e === null) {
              if (!n) throw Error(r(318));
              if (n = t.memoizedState, n = n !== null ? n.dehydrated : null, !n) throw Error(r(317));
              n[at] = t;
            } else
              ra(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            De(t), n = !1;
          } else
            n = Bs(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), n = !0;
          if (!n)
            return t.flags & 256 ? (Ot(t), t) : (Ot(t), null);
        }
        return Ot(t), (t.flags & 128) !== 0 ? (t.lanes = l, t) : (l = a !== null, e = e !== null && e.memoizedState !== null, l && (a = t.child, n = null, a.alternate !== null && a.alternate.memoizedState !== null && a.alternate.memoizedState.cachePool !== null && (n = a.alternate.memoizedState.cachePool.pool), u = null, a.memoizedState !== null && a.memoizedState.cachePool !== null && (u = a.memoizedState.cachePool.pool), u !== n && (a.flags |= 2048)), l !== e && l && (t.child.flags |= 8192), oi(t, t.updateQueue), De(t), null);
      case 4:
        return Bt(), e === null && sr(t.stateNode.containerInfo), t.flags |= 67108864, De(t), null;
      case 10:
        return bl(t.type), De(t), null;
      case 19:
        if (ks(t), a = t.memoizedState, a === null) return De(t), null;
        if (n = (t.flags & 128) !== 0, u = a.rendering, u === null)
          if (n) Kn(a, !1);
          else {
            if (Qe !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (u = Fu(e), u !== null) {
                  for (t.flags |= 128, Kn(a, !1), e = u.updateQueue, t.updateQueue = e, oi(t, e), t.subtreeFlags = 0, e = l, l = t.child; l !== null; )
                    lo(l, e), l = l.sibling;
                  return Vn(
                    t,
                    it.current & 1 | 2
                  ), fe && yl(t, a.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            a.tail !== null && Et() > Ei && (t.flags |= 128, n = !0, Kn(a, !1), t.lanes = 4194304);
          }
        else {
          if (!n)
            if (e = Fu(u), e !== null) {
              if (t.flags |= 128, n = !0, e = e.updateQueue, t.updateQueue = e, oi(t, e), Kn(a, !0), a.tail === null && a.tailMode !== "collapsed" && a.tailMode !== "visible" && !u.alternate && !fe)
                return De(t), null;
            } else
              2 * Et() - a.renderingStartTime > Ei && l !== 536870912 && (t.flags |= 128, n = !0, Kn(a, !1), t.lanes = 4194304);
          a.isBackwards ? (u.sibling = t.child, t.child = u) : (e = a.last, e !== null ? e.sibling = u : t.child = u, a.last = u);
        }
        if (a.tail !== null) {
          e = a.tail;
          e: {
            for (l = e; l !== null; ) {
              if (l.alternate !== null) {
                l = !1;
                break e;
              }
              l = l.sibling;
            }
            l = !0;
          }
          return a.rendering = e, a.tail = e.sibling, a.renderingStartTime = Et(), e.sibling = null, u = it.current, u = n ? u & 1 | 2 : u & 1, a.tailMode === "visible" || a.tailMode === "collapsed" || !l || fe ? Vn(t, u) : (l = u, se(ut, t), se(it, l), ft === null && (ft = t)), fe && yl(t, a.treeForkCount), e;
        }
        return De(t), null;
      case 22:
      case 23:
        return Ot(t), $s(), a = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== a && (t.flags |= 8192) : a && (t.flags |= 8192), a ? (l & 536870912) !== 0 && (t.flags & 128) === 0 && (De(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : De(t), l = t.updateQueue, l !== null && oi(t, l.retryQueue), l = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (l = e.memoizedState.cachePool.pool), a = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (a = t.memoizedState.cachePool.pool), a !== l && (t.flags |= 2048), e !== null && He(va), null;
      case 24:
        return l = null, e !== null && (l = e.memoizedState.cache), t.memoizedState.cache !== l && (t.flags |= 2048), bl(Ke), De(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, De(t), null;
    }
    throw Error(r(156, t.tag));
  }
  function _h(e, t) {
    switch (Us(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return bl(Ke), Bt(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return gu(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (Ot(t), t.alternate === null)
            throw Error(r(340));
          ra();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (Ot(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(r(340));
          ra();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return ks(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return Bt(), null;
      case 10:
        return bl(t.type), null;
      case 22:
      case 23:
        return Ot(t), $s(), e !== null && He(va), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return bl(Ke), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function Cd(e, t) {
    switch (Us(t), t.tag) {
      case 3:
        bl(Ke), Bt();
        break;
      case 26:
      case 27:
      case 5:
        gu(t);
        break;
      case 4:
        Bt();
        break;
      case 31:
        t.memoizedState !== null && Ot(t);
        break;
      case 13:
        Ot(t);
        break;
      case 19:
        ks(t);
        break;
      case 10:
        bl(t.type);
        break;
      case 22:
      case 23:
        Ot(t), $s(), e !== null && He(va);
        break;
      case 24:
        bl(Ke);
    }
  }
  function In(e, t) {
    try {
      var l = t.updateQueue, a = l !== null ? l.lastEffect : null;
      if (a !== null) {
        var n = a.next;
        l = n;
        do {
          if ((l.tag & e) === e) {
            a = void 0;
            var u = l.create, i = l.inst;
            a = u(), i.destroy = a;
          }
          l = l.next;
        } while (l !== n);
      }
    } catch (c) {
      xe(t, t.return, c);
    }
  }
  function Ql(e, t, l) {
    try {
      var a = t.updateQueue, n = a !== null ? a.lastEffect : null;
      if (n !== null) {
        var u = n.next;
        a = u;
        do {
          if ((a.tag & e) === e) {
            var i = a.inst, c = i.destroy;
            if (c !== void 0) {
              i.destroy = void 0, n = t;
              var o = l, S = c;
              try {
                S();
              } catch (_) {
                xe(
                  n,
                  o,
                  _
                );
              }
            }
          }
          a = a.next;
        } while (a !== u);
      }
    } catch (_) {
      xe(t, t.return, _);
    }
  }
  function Rd(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var l = e.stateNode;
      try {
        To(t, l);
      } catch (a) {
        xe(e, e.return, a);
      }
    }
  }
  function Dd(e, t, l) {
    l.props = Sa(
      e.type,
      e.memoizedProps
    ), l.state = e.memoizedState;
    try {
      l.componentWillUnmount();
    } catch (a) {
      xe(e, t, a);
    }
  }
  function nl(e, t) {
    try {
      var l = e.ref;
      if (l !== null) {
        switch (e.tag) {
          case 26:
          case 27:
          case 5:
            var a = e.stateNode;
            break;
          case 30:
            var n = e.stateNode, u = hl(e.memoizedProps, n);
            (n.ref === null || n.ref.name !== u) && (n.ref = Gm(u)), a = n.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var i = new Dt(e);
              v(
                e.child,
                !1,
                vg,
                i,
                void 0,
                void 0
              ), e.stateNode = i;
            }
            a = e.stateNode;
            break;
          default:
            a = e.stateNode;
        }
        typeof l == "function" ? e.refCleanup = l(a) : l.current = a;
      }
    } catch (c) {
      xe(e, t, c);
    }
  }
  function st(e, t) {
    var l = e.ref, a = e.refCleanup;
    if (l !== null)
      if (typeof a == "function")
        try {
          a();
        } catch (n) {
          xe(e, t, n);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof l == "function")
        try {
          l(null);
        } catch (n) {
          xe(e, t, n);
        }
      else l.current = null;
  }
  function di(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
      for (var l = 0; l < t.length; l++)
        Jm(
          e.stateNode,
          t[l]
        );
  }
  function qd(e) {
    for (var t = e.return; t !== null && (Oc(t) && Jm(e.stateNode, t.stateNode), !xc(t)); )
      t = t.return;
  }
  function $n(e) {
    for (var t = e.return; t !== null && (Oc(t) && hg(e.stateNode, t.stateNode), !xc(t)); )
      t = t.return;
  }
  function xc(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function Oc(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function jc(e) {
    var t = e.type, l = e.memoizedProps, a = e.stateNode;
    try {
      e: switch (t) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          l.autoFocus && a.focus();
          break e;
        case "img":
          l.src ? a.src = l.src : l.srcSet && (a.srcset = l.srcSet);
      }
    } catch (n) {
      xe(e, e.return, n);
    }
  }
  function Mc(e, t, l) {
    try {
      var a = e.stateNode;
      Fh(a, e.type, l, t), a[pt] = t;
    } catch (n) {
      xe(e, e.return, n);
    }
  }
  function Ud(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Fl(e.type) || e.tag === 4;
  }
  function Cc(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || Ud(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && Fl(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function Rc(e, t, l, a) {
    var n = e.tag;
    if (n === 5 || n === 6)
      n = e.stateNode, t ? (l.nodeType === 9 ? l.body : l.nodeName === "HTML" ? l.ownerDocument.body : l).insertBefore(n, t) : (t = l.nodeType === 9 ? l.body : l.nodeName === "HTML" ? l.ownerDocument.body : l, t.appendChild(n), l = l._reactRootContainer, l != null || t.onclick !== null || (t.onclick = tl)), di(e, a), ze = !0;
    else if (n !== 4 && (n === 27 && (di(e, a), a = null, Fl(e.type) && (l = e.stateNode, t = null)), e = e.child, e !== null))
      for (Rc(
        e,
        t,
        l,
        a
      ), e = e.sibling; e !== null; )
        Rc(
          e,
          t,
          l,
          a
        ), e = e.sibling;
  }
  function mi(e, t, l, a) {
    var n = e.tag;
    if (n === 5 || n === 6)
      n = e.stateNode, t ? l.insertBefore(n, t) : l.appendChild(n), di(e, a), ze = !0;
    else if (n !== 4 && (n === 27 && (di(e, a), a = null, Fl(e.type) && (l = e.stateNode)), e = e.child, e !== null))
      for (mi(
        e,
        t,
        l,
        a
      ), e = e.sibling; e !== null; )
        mi(
          e,
          t,
          l,
          a
        ), e = e.sibling;
  }
  function Hd(e) {
    var t = e.stateNode, l = e.memoizedProps;
    try {
      for (var a = e.type, n = t.attributes; n.length; )
        t.removeAttributeNode(n[0]);
      ct(t, a, l), t[at] = e, t[pt] = l;
    } catch (u) {
      xe(e, e.return, u);
    }
  }
  var vi = !1, jt = null;
  function Bd(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (vi = !0);
  }
  var ul = null;
  function Ld() {
    var e = ul;
    return ul = null, e;
  }
  var St = 0;
  function ka(e, t, l, a, n) {
    return St = 0, Yd(
      e.child,
      t,
      l,
      a,
      n
    );
  }
  function Yd(e, t, l, a, n) {
    for (var u = !1; e !== null; ) {
      if (e.tag === 5) {
        var i = e.stateNode;
        if (a !== null) {
          var c = hr(i);
          a.push(c), c.view && (u = !0);
        } else
          u || hr(i).view && (u = !0);
        vi = !0, Lm(
          i,
          St === 0 ? t : t + "_" + St,
          l
        ), St++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && n || Yd(
        e.child,
        t,
        l,
        a,
        n
      ) && (u = !0));
      e = e.sibling;
    }
    return u;
  }
  function il(e, t) {
    for (; e !== null; )
      e.tag === 5 ? Ym(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || il(
        e.child,
        t
      )), e = e.sibling;
  }
  function hi(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if ((e.tag !== 22 || e.memoizedState === null) && (hi(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
          var t = e.memoizedProps;
          if (t.name == null || t.name === "auto")
            throw Error(r(544));
          var l = t.name;
          t = gl(t.default, t.share), t !== "none" && (ka(
            e,
            l,
            t,
            null,
            !1
          ) || il(e.child, !1));
        }
        e = e.sibling;
      }
  }
  function Dc(e, t) {
    if (e.tag === 30) {
      var l = e.stateNode, a = e.memoizedProps, n = hl(a, l), u = gl(
        a.default,
        l.paired ? a.share : a.enter
      );
      u !== "none" ? ka(e, n, u, null, !1) ? (hi(e), l.paired || t || un(e, a.onEnter)) : il(e.child, !1) : hi(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Dc(e, t), e = e.sibling;
    else hi(e);
  }
  function qc(e) {
    if (jt !== null && jt.size !== 0) {
      var t = jt;
      if ((e.subtreeFlags & 18874368) !== 0)
        for (e = e.child; e !== null; ) {
          if (e.tag !== 22 || e.memoizedState === null) {
            if (e.tag === 30 && (e.flags & 18874368) !== 0) {
              var l = e.memoizedProps, a = l.name;
              if (a != null && a !== "auto") {
                var n = t.get(a);
                if (n !== void 0) {
                  var u = gl(
                    l.default,
                    l.share
                  );
                  if (u !== "none" && (ka(
                    e,
                    a,
                    u,
                    null,
                    !1
                  ) ? (u = e.stateNode, n.paired = u, u.paired = n, un(e, l.onShare)) : il(e.child, !1)), t.delete(a), t.size === 0) break;
                }
              }
            }
            qc(e);
          }
          e = e.sibling;
        }
    }
  }
  function Uc(e) {
    if (e.tag === 30) {
      var t = e.memoizedProps, l = hl(t, e.stateNode), a = jt !== null ? jt.get(l) : void 0, n = gl(
        t.default,
        a !== void 0 ? t.share : t.exit
      );
      n !== "none" && (ka(e, l, n, null, !1) ? a !== void 0 ? (n = e.stateNode, a.paired = n, n.paired = a, jt.delete(l), un(e, t.onShare)) : un(e, t.onExit) : il(e.child, !1)), jt !== null && qc(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Uc(e), e = e.sibling;
    else
      jt !== null && qc(e);
  }
  function Gd(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var t = e.memoizedProps, l = hl(t, e.stateNode);
        t = gl(t.default, t.update), e.flags &= -5, t !== "none" && ka(
          e,
          l,
          t,
          e.memoizedState = [],
          !1
        );
      } else
        (e.subtreeFlags & 33554432) !== 0 && Gd(e);
      e = e.sibling;
    }
  }
  function Hc(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var t = e.stateNode;
            t.paired !== null && (t.paired = null, il(e.child, !1));
          }
          Hc(e);
        }
        e = e.sibling;
      }
  }
  function gi(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, il(e.child, !1), Hc(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        gi(e), e = e.sibling;
    else Hc(e);
  }
  function wd(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? il(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && wd(e), e = e.sibling;
  }
  function Bc(e, t, l, a, n, u, i) {
    for (var c = !1; t !== null; ) {
      if (t.tag === 5) {
        var o = t.stateNode;
        if (u !== null && St < u.length) {
          var S = u[St], _ = hr(o);
          (S.view || _.view) && (c = !0);
          var j;
          if (j = (e.flags & 4) === 0)
            if (_.clip) j = !0;
            else {
              j = S.rect;
              var p = _.rect;
              j = j.y !== p.y || j.x !== p.x || j.height !== p.height || j.width !== p.width;
            }
          j && (e.flags |= 4), _.abs ? _ = !S.abs : (S = S.rect, _ = _.rect, _ = S.height !== _.height || S.width !== _.width), _ && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && Lm(
          o,
          St === 0 ? l : l + "_" + St,
          n
        ), c && (e.flags & 4) !== 0 || (ul === null && (ul = []), ul.push(
          o,
          St === 0 ? a : a + "_" + St,
          t.memoizedProps
        )), St++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && i ? e.flags |= t.flags & 32 : Bc(
        e,
        t.child,
        l,
        a,
        n,
        u,
        i
      ) && (c = !0));
      t = t.sibling;
    }
    return c;
  }
  function Vd(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var l = e.memoizedProps, a = e.stateNode, n = hl(l, a), u = gl(l.default, l.update), i;
        i = e.memoizedState, e.memoizedState = null, a = e;
        var c = e.child;
        St = 0, n = Bc(
          a,
          c,
          n,
          n,
          u,
          i,
          !1
        ), (e.flags & 4) !== 0 && n && un(e, l.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && Vd(e);
      e = e.sibling;
    }
  }
  var tt = !1, Ae = !1, sl = !1, Lc = !1, Qd = typeof WeakSet == "function" ? WeakSet : Set, lt = null, cl = !1, Fn = !1, pi = !1, Yc = !1;
  function Ah(e, t, l) {
    if (e = e.containerInfo, fr = gn, e = Jf(e), As(e)) {
      if ("selectionStart" in e)
        var a = {
          start: e.selectionStart,
          end: e.selectionEnd
        };
      else
        e: {
          a = (a = e.ownerDocument) && a.defaultView || window;
          var n = a.getSelection && a.getSelection();
          if (n && n.rangeCount !== 0) {
            a = n.anchorNode;
            var u = n.anchorOffset, i = n.focusNode;
            n = n.focusOffset;
            try {
              a.nodeType, i.nodeType;
            } catch {
              a = null;
              break e;
            }
            var c = 0, o = -1, S = -1, _ = 0, j = 0, p = e, E = null;
            t: for (; ; ) {
              for (var B; p !== a || u !== 0 && p.nodeType !== 3 || (o = c + u), p !== i || n !== 0 && p.nodeType !== 3 || (S = c + n), p.nodeType === 3 && (c += p.nodeValue.length), (B = p.firstChild) !== null; )
                E = p, p = B;
              for (; ; ) {
                if (p === e) break t;
                if (E === a && ++_ === u && (o = c), E === i && ++j === n && (S = c), (B = p.nextSibling) !== null) break;
                p = E, E = p.parentNode;
              }
              p = B;
            }
            a = o === -1 || S === -1 ? null : { start: o, end: S };
          } else a = null;
        }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (or = { focusedElem: e, selectionRange: a }, gn = !1, l = (l & 335544064) === l, lt = t, t = l ? 9270 : 1024; lt !== null; ) {
      if (e = lt, l && (a = e.deletions, a !== null))
        for (u = 0; u < a.length; u++)
          l && Uc(a[u]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        l && Bd(e), yi(l);
      else {
        if (e.tag === 22) {
          if (a = e.alternate, e.memoizedState !== null) {
            a !== null && a.memoizedState === null && l && Uc(a), yi(l);
            continue;
          } else if (a !== null && a.memoizedState !== null) {
            l && Bd(e), yi(l);
            continue;
          }
        }
        a = e.child, (e.subtreeFlags & t) !== 0 && a !== null ? (a.return = e, lt = a) : (l && Gd(e), yi(l));
      }
    }
    jt = null;
  }
  function yi(e) {
    for (; lt !== null; ) {
      var t = lt, l = e, a = t.alternate, n = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((n & 1024) !== 0 && a !== null) {
            l = void 0, n = a.memoizedProps, a = a.memoizedState;
            var u = t.stateNode;
            try {
              var i = Sa(
                t.type,
                n
              );
              l = u.getSnapshotBeforeUpdate(
                i,
                a
              ), u.__reactInternalSnapshotBeforeUpdate = l;
            } catch (c) {
              xe(t, t.return, c);
            }
          }
          break;
        case 3:
          if ((n & 1024) !== 0) {
            if (a = t.stateNode.containerInfo, l = a.nodeType, l === 9)
              yr(a);
            else if (l === 1)
              switch (a.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  yr(a);
                  break;
                default:
                  a.textContent = "";
              }
          }
          break;
        case 5:
        case 26:
        case 27:
        case 6:
        case 4:
        case 17:
          break;
        case 30:
          l && a !== null && (l = hl(
            a.memoizedProps,
            a.stateNode
          ), n = t.memoizedProps, n = gl(n.default, n.update), n !== "none" && ka(
            a,
            l,
            n,
            a.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((n & 1024) !== 0) throw Error(r(163));
      }
      if (a = t.sibling, a !== null) {
        a.return = t.return, lt = a;
        break;
      }
      lt = t.return;
    }
  }
  function Xd(e, t, l) {
    var a = l.flags;
    switch (l.tag) {
      case 0:
      case 11:
      case 15:
        rl(e, l), a & 4 && In(5, l);
        break;
      case 1:
        if (rl(e, l), a & 4)
          if (e = l.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (i) {
              xe(l, l.return, i);
            }
          else {
            var n = Sa(
              l.type,
              t.memoizedProps
            );
            t = t.memoizedState;
            try {
              e.componentDidUpdate(
                n,
                t,
                e.__reactInternalSnapshotBeforeUpdate
              );
            } catch (i) {
              xe(
                l,
                l.return,
                i
              );
            }
          }
        a & 64 && Rd(l), a & 512 && nl(l, l.return);
        break;
      case 3:
        if (rl(e, l), a & 64 && (e = l.updateQueue, e !== null)) {
          if (t = null, l.child !== null)
            switch (l.child.tag) {
              case 27:
              case 5:
                t = l.child.stateNode;
                break;
              case 1:
                t = l.child.stateNode;
            }
          try {
            To(e, t);
          } catch (i) {
            xe(l, l.return, i);
          }
        }
        break;
      case 27:
        t === null && a & 4 && Hd(l);
      case 26:
      case 5:
        rl(e, l), t === null && a & 4 && jc(l), a & 512 && nl(l, l.return);
        break;
      case 12:
        rl(e, l);
        break;
      case 31:
        rl(e, l), a & 4 && Id(e, l);
        break;
      case 13:
        rl(e, l), a & 4 && $d(e, l), a & 64 && (e = l.memoizedState, e !== null && (e = e.dehydrated, e !== null && (l = Bh.bind(
          null,
          l
        ), yg(e, l))));
        break;
      case 22:
        if (a = l.memoizedState !== null || tt, !a) {
          var u = t !== null && t.memoizedState !== null || Ae;
          t = tt, n = Ae, tt = a, (Ae = u) && !n ? (a = 2, (l.subtreeFlags & 8772) !== 0 && (a |= 1), Wt(
            e,
            l,
            a
          )) : rl(e, l), tt = t, Ae = n;
        }
        break;
      case 30:
        rl(e, l), a & 512 && nl(l, l.return);
        break;
      case 7:
        a & 512 && nl(l, l.return);
      default:
        rl(e, l);
    }
  }
  function Gc(e, t) {
    for (e = e.child; e !== null; )
      Zd(e, t), e = e.sibling;
  }
  function Zd(e, t) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var l = e.stateNode;
          if (t) {
            var a = l.style;
            typeof a.setProperty == "function" ? a.setProperty("display", "none", "important") : a.display = "none";
          } else {
            var n = e.stateNode, u = e.memoizedProps.style, i = u != null && u.hasOwnProperty("display") ? u.display : null;
            n.style.display = i == null || typeof i == "boolean" ? "" : ("" + i).trim();
          }
        } catch (o) {
          xe(e, e.return, o);
        }
        wc(e, t);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = t ? "" : e.memoizedProps, ze = !0;
        } catch (o) {
          xe(e, e.return, o);
        }
        break;
      case 18:
        try {
          var c = e.stateNode;
          t ? Bm(c, !0) : Bm(e.stateNode, !1);
        } catch (o) {
          xe(e, e.return, o);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && Gc(e, t);
        break;
      default:
        Gc(e, t);
    }
  }
  function wc(e, t) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var l = e, a = t;
          switch (l.tag) {
            case 4:
              Zd(l, a);
              break e;
            case 22:
              l.memoizedState === null && wc(l, a);
              break e;
            default:
              wc(l, a);
          }
        }
        e = e.sibling;
      }
  }
  function Jd(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, Jd(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Eu(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var Be = null, bt = !1;
  function Ft(e, t, l) {
    for (l = l.child; l !== null; )
      Kd(e, t, l), l = l.sibling;
  }
  function Kd(e, t, l) {
    if (_t && typeof _t.onCommitFiberUnmount == "function")
      try {
        _t.onCommitFiberUnmount(Sn, l);
      } catch {
      }
    switch (l.tag) {
      case 26:
        Ae || st(l, t), Ft(
          e,
          t,
          l
        ), l.memoizedState ? l.memoizedState.count-- : l.stateNode && !Ae && (l = l.stateNode, l.parentNode.removeChild(l));
        break;
      case 27:
        Ae || st(l, t), $n(l);
        var a = Be, n = bt;
        Fl(l.type) && (Be = l.stateNode, bt = !1), Ft(
          e,
          t,
          l
        ), km(
          l.stateNode,
          l.type,
          l.memoizedProps
        ), Be = a, bt = n;
        break;
      case 5:
        Ae || st(l, t), $n(l);
      case 6:
        if (l.tag === 6 && $n(l), a = Be, n = bt, Be = null, Ft(
          e,
          t,
          l
        ), Be = a, bt = n, Be !== null)
          if (bt)
            try {
              (Be.nodeType === 9 ? Be.body : Be.nodeName === "HTML" ? Be.ownerDocument.body : Be).removeChild(l.stateNode), ze = !0;
            } catch (u) {
              xe(
                l,
                t,
                u
              );
            }
          else
            try {
              Be.removeChild(l.stateNode), ze = !0;
            } catch (u) {
              xe(
                l,
                t,
                u
              );
            }
        break;
      case 18:
        Be !== null && (bt ? (e = Be, Hm(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          l.stateNode
        ), pn(e)) : Hm(Be, l.stateNode));
        break;
      case 4:
        a = Be, n = bt, Be = l.stateNode.containerInfo, bt = !0, Ft(
          e,
          t,
          l
        ), Be = a, bt = n;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        Ql(2, l, t), Ae || Ql(4, l, t), Ft(
          e,
          t,
          l
        );
        break;
      case 1:
        Ae || (st(l, t), a = l.stateNode, typeof a.componentWillUnmount == "function" && Dd(
          l,
          t,
          a
        )), Ft(
          e,
          t,
          l
        );
        break;
      case 21:
        Ft(
          e,
          t,
          l
        );
        break;
      case 22:
        Ae = (a = Ae) || l.memoizedState !== null, Ft(
          e,
          t,
          l
        ), Ae = a;
        break;
      case 30:
        st(l, t), Ft(
          e,
          t,
          l
        );
        break;
      case 7:
        Ae || st(l, t), Ft(
          e,
          t,
          l
        );
        break;
      default:
        Ft(
          e,
          t,
          l
        );
    }
  }
  function Id(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        pn(e);
      } catch (l) {
        xe(t, t.return, l);
      }
    }
  }
  function $d(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        pn(e);
      } catch (l) {
        xe(t, t.return, l);
      }
  }
  function Nh(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new Qd()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new Qd()), t;
      default:
        throw Error(r(435, e.tag));
    }
  }
  function Si(e, t) {
    var l = Nh(e);
    t.forEach(function(a) {
      if (!l.has(a)) {
        l.add(a);
        var n = Lh.bind(null, e, a);
        a.then(n, n);
      }
    });
  }
  function vt(e, t, l) {
    var a = t.deletions;
    if (a !== null)
      for (var n = 0; n < a.length; n++) {
        var u = a[n], i = e, c = t, o = c;
        e: for (; o !== null; ) {
          switch (o.tag) {
            case 27:
              if (Fl(o.type)) {
                Be = o.stateNode, bt = !1;
                break e;
              }
              break;
            case 5:
              Be = o.stateNode, bt = !1;
              break e;
            case 3:
            case 4:
              Be = o.stateNode.containerInfo, bt = !0;
              break e;
          }
          o = o.return;
        }
        if (Be === null) throw Error(r(160));
        Kd(i, c, u), Be = null, bt = !1, i = u.alternate, i !== null && (i.return = null), u.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        Fd(t, e, l), t = t.sibling;
  }
  var kt = null;
  function Fd(e, t, l) {
    var a = e.alternate, n = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (n & 4 && (a = e.updateQueue, a = a !== null ? a.events : null, a !== null))
          for (var u = 0; u < a.length; u++) {
            var i = a[u];
            i.ref.impl = i.nextImpl;
          }
        vt(t, e, l), ht(e), n & 4 && (Ql(3, e, e.return), In(3, e), Ql(5, e, e.return));
        break;
      case 1:
        vt(t, e, l), ht(e), n & 512 && (Ae || a === null || st(a, a.return)), n & 64 && tt && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (l = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = l === null ? t : l.concat(t))));
        break;
      case 26:
        if (u = kt, vt(t, e, l), ht(e), n & 512 && (Ae || a === null || st(a, a.return)), n & 4)
          if (n = a !== null ? a.memoizedState : null, l = e.memoizedState, a === null)
            if (l === null)
              if (e.stateNode === null)
                if (tt)
                  e.stateNode = Dm(
                    e.type,
                    e.memoizedProps,
                    t.containerInfo,
                    e
                  );
                else {
                  e: {
                    t = e.type, l = e.memoizedProps, n = u.ownerDocument || u;
                    t: switch (t) {
                      case "title":
                        a = n.getElementsByTagName("title")[0], (!a || a[zn] || a[at] || a.namespaceURI === "http://www.w3.org/2000/svg" || a.hasAttribute("itemprop")) && (a = n.createElement(t), n.head.insertBefore(
                          a,
                          n.querySelector("head > title")
                        )), ct(a, t, l), a[at] = e, Pe(a), t = a;
                        break e;
                      case "link":
                        if (u = a0(
                          "link",
                          "href",
                          n
                        ).get(t + (l.href || ""))) {
                          for (i = 0; i < u.length; i++)
                            if (a = u[i], a.getAttribute("href") === (l.href == null || l.href === "" ? null : l.href) && a.getAttribute("rel") === (l.rel == null ? null : l.rel) && a.getAttribute("title") === (l.title == null ? null : l.title) && a.getAttribute("crossorigin") === (l.crossOrigin == null ? null : l.crossOrigin)) {
                              u.splice(i, 1);
                              break t;
                            }
                        }
                        a = n.createElement(t), ct(a, t, l), n.head.appendChild(a);
                        break;
                      case "meta":
                        if (u = a0(
                          "meta",
                          "content",
                          n
                        ).get(t + (l.content || ""))) {
                          for (i = 0; i < u.length; i++)
                            if (a = u[i], a.getAttribute("content") === (l.content == null ? null : "" + l.content) && a.getAttribute("name") === (l.name == null ? null : l.name) && a.getAttribute("property") === (l.property == null ? null : l.property) && a.getAttribute("http-equiv") === (l.httpEquiv == null ? null : l.httpEquiv) && a.getAttribute("charset") === (l.charSet == null ? null : l.charSet)) {
                              u.splice(i, 1);
                              break t;
                            }
                        }
                        a = n.createElement(t), ct(a, t, l), n.head.appendChild(a);
                        break;
                      default:
                        throw Error(r(468, t));
                    }
                    a[at] = e, Pe(a), t = a;
                  }
                  e.stateNode = t;
                }
              else
                tt || Ar(u, e.type, e.stateNode);
            else
              e.stateNode = l0(
                u,
                l,
                e.memoizedProps
              );
          else
            n !== l ? (n === null ? (t = a.stateNode, t === null || Ae || t.parentNode.removeChild(t)) : n.count--, l === null ? tt || Ar(u, e.type, e.stateNode) : l0(u, l, e.memoizedProps)) : l === null && e.stateNode !== null && Mc(
              e,
              e.memoizedProps,
              a.memoizedProps
            );
        break;
      case 27:
        vt(t, e, l), ht(e), n & 512 && (Ae || a === null || st(a, a.return)), a !== null && n & 4 && Mc(
          e,
          e.memoizedProps,
          a.memoizedProps
        );
        break;
      case 5:
        if (u = sl, sl = !1, vt(t, e, l), sl = u, ht(e), n & 512 && (Ae || a === null || st(a, a.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            Da(t, ""), ze = !0;
          } catch (_) {
            xe(e, e.return, _);
          }
        }
        n & 4 && e.stateNode != null && (t = e.memoizedProps, Mc(
          e,
          t,
          a !== null ? a.memoizedProps : t
        )), n & 1024 && (Lc = !0);
        break;
      case 6:
        if (vt(t, e, l), ht(e), n & 4) {
          if (e.stateNode === null)
            throw Error(r(162));
          t = e.memoizedProps, l = e.stateNode;
          try {
            l.nodeValue = t, ze = !0;
          } catch (_) {
            xe(e, e.return, _);
          }
        }
        break;
      case 3:
        if (ze = !1, qi = null, u = kt, kt = uu(t.containerInfo), vt(t, e, l), kt = u, ht(e), n & 4 && a !== null && a.memoizedState.isDehydrated)
          try {
            pn(t.containerInfo);
          } catch (_) {
            xe(e, e.return, _);
          }
        Lc && (Lc = !1, kd(e)), ze = !1;
        break;
      case 4:
        n = sl, sl = tt, a = gf(), u = kt, kt = uu(
          e.stateNode.containerInfo
        ), vt(t, e, l), ht(e), kt = u, ze && Fn && (pi = !0), ze = a, sl = n;
        break;
      case 12:
        vt(t, e, l), ht(e);
        break;
      case 31:
        vt(t, e, l), ht(e), n & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Si(e, t)));
        break;
      case 13:
        vt(t, e, l), ht(e), e.child.flags & 8192 && e.memoizedState !== null != (a !== null && a.memoizedState !== null) && (zi = Et()), n & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Si(e, t)));
        break;
      case 22:
        u = e.memoizedState !== null, i = a !== null && a.memoizedState !== null;
        var c = tt, o = Ae, S = sl;
        tt = c || u, sl = S || u, Ae = o || i, vt(t, e, l), Ae = o, sl = S, tt = c, ht(e), n & 8192 && (t = e.stateNode, t._visibility = u ? t._visibility & -2 : t._visibility | 1, !u || a === null || i || tt || Ae || (t = i || Ae, l = tt, a = Ae, tt = u || tt, Ae = t, Xl(e, 2), tt = l, Ae = a), !u && sl || Gc(e, u)), n & 4 && (t = e.updateQueue, t !== null && (l = t.retryQueue, l !== null && (t.retryQueue = null, Si(e, l))));
        break;
      case 19:
        vt(t, e, l), ht(e), n & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Si(e, t)));
        break;
      case 30:
        n & 512 && (Ae || a === null || st(a, a.return)), n = gf(), u = Fn, i = (l & 335544064) === l, c = e.memoizedProps, Fn = i && gl(
          c.default,
          c.update
        ) !== "none", vt(t, e, l), ht(e), i && a !== null && ze && (e.flags |= 4), Fn = u, ze = n;
        break;
      case 21:
        break;
      case 7:
        n & 512 && (Ae || a === null || st(a, a.return)), a && a.stateNode !== null && (a.stateNode._fragmentFiber = e);
      default:
        vt(t, e, l), ht(e);
    }
  }
  function ht(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var l, a = e.return; a !== null; ) {
          if (Ud(a)) {
            l = a;
            break;
          }
          a = a.return;
        }
        a = null;
        for (var n = e.return; n !== null; ) {
          if (Oc(n)) {
            var u = n.stateNode;
            a === null ? a = [u] : a.push(u);
          }
          if (xc(n)) break;
          n = n.return;
        }
        var i = a;
        if (l == null) throw Error(r(160));
        switch (l.tag) {
          case 27:
            var c = l.stateNode, o = Cc(e);
            mi(
              e,
              o,
              c,
              i
            );
            break;
          case 5:
            var S = l.stateNode;
            l.flags & 32 && (Da(S, ""), l.flags &= -33);
            var _ = Cc(e);
            mi(
              e,
              _,
              S,
              i
            );
            break;
          case 3:
          case 4:
            var j = l.stateNode.containerInfo, p = Cc(e);
            Rc(
              e,
              p,
              j,
              i
            );
            break;
          default:
            throw Error(r(161));
        }
      } catch (E) {
        xe(e, e.return, E);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function kd(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        kd(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, gn = !0, t.reset(), gn = !1), e = e.sibling;
      }
  }
  function Wa(e, t) {
    if (t.subtreeFlags & 9270)
      for (t = t.child; t !== null; )
        Wd(t, e), t = t.sibling;
    else Vd(t);
  }
  function Wd(e, t) {
    var l = e.alternate;
    if (l === null) Dc(e, !1);
    else
      switch (e.tag) {
        case 3:
          if (Yc = cl = !1, Ld(), Wa(t, e), !cl && !pi) {
            if (e = ul, e !== null)
              for (var a = 0; a < e.length; a += 3) {
                l = e[a];
                var n = e[a + 1];
                Ym(l, e[a + 2]), l = l.ownerDocument.documentElement, l !== null && l.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(" + n + ")"
                  }
                );
              }
            e = t.containerInfo, e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate(
              { opacity: [0, 0], pointerEvents: ["none", "none"] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition-group(root)"
              }
            ), e.animate(
              { width: [0, 0], height: [0, 0] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition"
              }
            )), Yc = !0;
          }
          ul = null;
          break;
        case 5:
          Wa(t, e);
          break;
        case 4:
          a = cl, cl = !1, Wa(t, e), cl && (pi = !0), cl = a;
          break;
        case 22:
          e.memoizedState === null && (l.memoizedState !== null ? Dc(e, !1) : Wa(t, e));
          break;
        case 30:
          a = cl, n = Ld(), cl = !1, Wa(t, e), cl && (e.flags |= 4);
          var u = e.memoizedProps, i = e.stateNode;
          t = hl(u, i), i = hl(l.memoizedProps, i);
          var c = gl(u.default, u.update);
          c === "none" ? t = !1 : (u = l.memoizedState, l.memoizedState = null, l = e.child, St = 0, t = Bc(
            e,
            l,
            t,
            i,
            c,
            u,
            !0
          ), St !== (u === null ? 0 : u.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? (un(
            e,
            e.memoizedProps.onUpdate
          ), ul = n) : n !== null && (n.push.apply(n, ul), ul = n), cl = (e.flags & 32) !== 0 ? !0 : a;
          break;
        default:
          Wa(t, e);
      }
  }
  function rl(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        Xd(e, t.alternate, t), t = t.sibling;
  }
  function Xl(e, t) {
    for (e = e.child; e !== null; ) {
      var l = e, a = t;
      switch (l.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          Ql(4, l, l.return), Xl(
            l,
            a
          );
          break;
        case 1:
          st(l, l.return);
          var n = l.stateNode;
          typeof n.componentWillUnmount == "function" && Dd(
            l,
            l.return,
            n
          ), Xl(
            l,
            a
          );
          break;
        case 27:
          (a & 2) !== 0 && km(
            l.stateNode,
            l.type,
            l.memoizedProps
          );
        case 5:
          st(l, l.return), l.tag !== 5 && l.tag !== 27 || $n(l), Xl(
            l,
            a
          );
          break;
        case 6:
          $n(l);
          break;
        case 26:
          st(l, l.return), n = l.stateNode, l.memoizedState !== null || n === null || Ae || n.parentNode.removeChild(n), Xl(
            l,
            a
          );
          break;
        case 22:
          l.memoizedState === null && Xl(
            l,
            a
          );
          break;
        case 30:
          st(l, l.return), Xl(
            l,
            a
          );
          break;
        case 7:
          st(l, l.return);
        default:
          Xl(
            l,
            a
          );
      }
      e = e.sibling;
    }
  }
  function Wt(e, t, l) {
    for (l = (t.subtreeFlags & 8772) !== 0 ? l : l & -2, t = t.child; t !== null; ) {
      var a = t.alternate, n = e, u = t, i = u.flags, c = (l & 1) !== 0;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          Wt(
            n,
            u,
            l
          ), In(4, u);
          break;
        case 1:
          if (Wt(
            n,
            u,
            l
          ), a = u, n = a.stateNode, typeof n.componentDidMount == "function")
            try {
              n.componentDidMount();
            } catch (_) {
              xe(a, a.return, _);
            }
          if (a = u, n = a.updateQueue, n !== null) {
            var o = a.stateNode;
            try {
              var S = n.shared.hiddenCallbacks;
              if (S !== null)
                for (n.shared.hiddenCallbacks = null, n = 0; n < S.length; n++)
                  bo(S[n], o);
            } catch (_) {
              xe(a, a.return, _);
            }
          }
          c && i & 64 && Rd(u), nl(u, u.return);
          break;
        case 27:
          (l & 2) !== 0 && Hd(u);
        case 5:
          u.tag !== 5 && u.tag !== 27 || qd(u), Wt(
            n,
            u,
            l
          ), c && a === null && i & 4 && jc(u), nl(u, u.return);
          break;
        case 6:
          qd(u);
          break;
        case 26:
          o = u.stateNode, u.memoizedState !== null || o === null || tt || Ar(
            uu(o.ownerDocument),
            u.type,
            o
          ), Wt(
            n,
            u,
            l
          ), c && a === null && i & 4 && jc(u), nl(u, u.return);
          break;
        case 12:
          Wt(
            n,
            u,
            l
          );
          break;
        case 31:
          Wt(
            n,
            u,
            l
          ), c && i & 4 && Id(n, u);
          break;
        case 13:
          Wt(
            n,
            u,
            l
          ), c && i & 4 && $d(n, u);
          break;
        case 22:
          u.memoizedState === null && Wt(
            n,
            u,
            l
          ), nl(u, u.return);
          break;
        case 30:
          Wt(
            n,
            u,
            l
          ), nl(u, u.return);
          break;
        case 7:
          nl(u, u.return);
        default:
          Wt(
            n,
            u,
            l
          );
      }
      t = t.sibling;
    }
  }
  function Vc(e, t) {
    var l = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (l = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== l && (e != null && e.refCount++, l != null && Un(l));
  }
  function Qc(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Un(e));
  }
  function Xt(e, t, l, a) {
    var n = (l & 335544064) === l;
    if (t.subtreeFlags & (n ? 10262 : 10256))
      for (t = t.child; t !== null; )
        Pd(
          e,
          t,
          l,
          a
        ), t = t.sibling;
    else n && wd(t);
  }
  function Pd(e, t, l, a) {
    var n = (l & 335544064) === l;
    n && t.alternate === null && t.return !== null && t.return.alternate !== null && gi(t);
    var u = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        Xt(
          e,
          t,
          l,
          a
        ), u & 2048 && In(9, t);
        break;
      case 1:
        Xt(
          e,
          t,
          l,
          a
        );
        break;
      case 3:
        Xt(
          e,
          t,
          l,
          a
        ), n && Yc && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), u & 2048 && (u = null, t.alternate !== null && (u = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== u && (t.refCount++, u != null && Un(u)));
        break;
      case 12:
        if (u & 2048) {
          Xt(
            e,
            t,
            l,
            a
          ), u = t.stateNode;
          try {
            var i = t.memoizedProps, c = i.id, o = i.onPostCommit;
            typeof o == "function" && o(
              c,
              t.alternate === null ? "mount" : "update",
              u.passiveEffectDuration,
              -0
            );
          } catch (S) {
            xe(t, t.return, S);
          }
        } else
          Xt(
            e,
            t,
            l,
            a
          );
        break;
      case 31:
        Xt(
          e,
          t,
          l,
          a
        );
        break;
      case 13:
        Xt(
          e,
          t,
          l,
          a
        );
        break;
      case 23:
        break;
      case 22:
        i = t.stateNode, c = t.alternate, t.memoizedState !== null ? (n && c !== null && c.memoizedState === null && gi(c), i._visibility & 2 ? Xt(
          e,
          t,
          l,
          a
        ) : kn(
          e,
          t
        )) : (n && c !== null && c.memoizedState !== null && gi(t), i._visibility & 2 ? Xt(
          e,
          t,
          l,
          a
        ) : (i._visibility |= 2, Pa(
          e,
          t,
          l,
          a,
          (t.subtreeFlags & 10256) !== 0 || !1
        ))), u & 2048 && Vc(c, t);
        break;
      case 24:
        Xt(
          e,
          t,
          l,
          a
        ), u & 2048 && Qc(t.alternate, t);
        break;
      case 30:
        n && (u = t.alternate, u !== null && (il(u.child, !0), il(t.child, !0))), Xt(
          e,
          t,
          l,
          a
        );
        break;
      default:
        Xt(
          e,
          t,
          l,
          a
        );
    }
  }
  function Pa(e, t, l, a, n) {
    for (n = n && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var u = e, i = t, c = l, o = a, S = i.flags;
      switch (i.tag) {
        case 0:
        case 11:
        case 15:
          Pa(
            u,
            i,
            c,
            o,
            n
          ), In(8, i);
          break;
        case 23:
          break;
        case 22:
          var _ = i.stateNode;
          i.memoizedState !== null ? _._visibility & 2 ? Pa(
            u,
            i,
            c,
            o,
            n
          ) : kn(
            u,
            i
          ) : (_._visibility |= 2, Pa(
            u,
            i,
            c,
            o,
            n
          )), n && S & 2048 && Vc(
            i.alternate,
            i
          );
          break;
        case 24:
          Pa(
            u,
            i,
            c,
            o,
            n
          ), n && S & 2048 && Qc(i.alternate, i);
          break;
        default:
          Pa(
            u,
            i,
            c,
            o,
            n
          );
      }
      t = t.sibling;
    }
  }
  function kn(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var l = e, a = t, n = a.flags;
        switch (a.tag) {
          case 22:
            kn(l, a), n & 2048 && Vc(
              a.alternate,
              a
            );
            break;
          case 24:
            kn(l, a), n & 2048 && Qc(a.alternate, a);
            break;
          default:
            kn(l, a);
        }
        t = t.sibling;
      }
  }
  var ba = 8192;
  function Ta(e, t, l) {
    if (e.subtreeFlags & ba)
      for (e = e.child; e !== null; )
        em(
          e,
          t,
          l
        ), e = e.sibling;
  }
  function em(e, t, l) {
    switch (e.tag) {
      case 26:
        Ta(
          e,
          t,
          l
        ), e.flags & ba && (e.memoizedState !== null ? Rg(
          l,
          kt,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (t & 335544128) === t && s0(l, e)));
        break;
      case 5:
        Ta(
          e,
          t,
          l
        ), e.flags & ba && (e = e.stateNode, (t & 335544128) === t && s0(l, e));
        break;
      case 3:
      case 4:
        var a = kt;
        kt = uu(e.stateNode.containerInfo), Ta(
          e,
          t,
          l
        ), kt = a;
        break;
      case 22:
        e.memoizedState === null && (a = e.alternate, a !== null && a.memoizedState !== null ? (a = ba, ba = 16777216, Ta(
          e,
          t,
          l
        ), ba = a) : Ta(
          e,
          t,
          l
        ));
        break;
      case 30:
        if ((e.flags & ba) !== 0 && (a = e.memoizedProps.name, a != null && a !== "auto")) {
          var n = e.stateNode;
          n.paired = null, jt === null && (jt = /* @__PURE__ */ new Map()), jt.set(a, n);
        }
        Ta(
          e,
          t,
          l
        );
        break;
      default:
        Ta(
          e,
          t,
          l
        );
    }
  }
  function tm(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function Wn(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var l = 0; l < t.length; l++) {
          var a = t[l];
          lt = a, am(
            a,
            e
          );
        }
      tm(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        lm(e), e = e.sibling;
  }
  function lm(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        Wn(e), e.flags & 2048 && Ql(9, e, e.return);
        break;
      case 3:
        Wn(e);
        break;
      case 12:
        Wn(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, bi(e)) : Wn(e);
        break;
      default:
        Wn(e);
    }
  }
  function bi(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var l = 0; l < t.length; l++) {
          var a = t[l];
          lt = a, am(
            a,
            e
          );
        }
      tm(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          Ql(8, t, t.return), bi(t);
          break;
        case 22:
          l = t.stateNode, l._visibility & 2 && (l._visibility &= -3, bi(t));
          break;
        default:
          bi(t);
      }
      e = e.sibling;
    }
  }
  function am(e, t) {
    for (; lt !== null; ) {
      var l = lt;
      switch (l.tag) {
        case 0:
        case 11:
        case 15:
          Ql(8, l, t);
          break;
        case 23:
        case 22:
          if (l.memoizedState !== null && l.memoizedState.cachePool !== null) {
            var a = l.memoizedState.cachePool.pool;
            a != null && a.refCount++;
          }
          break;
        case 24:
          Un(l.memoizedState.cache);
      }
      if (a = l.child, a !== null) a.return = l, lt = a;
      else
        e: for (l = e; lt !== null; ) {
          a = lt;
          var n = a.sibling, u = a.return;
          if (Jd(a), a === l) {
            lt = null;
            break e;
          }
          if (n !== null) {
            n.return = u, lt = n;
            break e;
          }
          lt = u;
        }
    }
  }
  var xh = {
    getCacheForType: function(e) {
      var t = nt(Ke), l = t.data.get(e);
      return l === void 0 && (l = e(), t.data.set(e, l)), l;
    },
    cacheSignal: function() {
      return nt(Ke).controller.signal;
    }
  }, Oh = typeof WeakMap == "function" ? WeakMap : Map, Ee = 0, Me = null, de = null, ve = 0, Ne = 0, Mt = null, Zl = !1, en = !1, Xc = !1, Al = 0, Qe = 0, Jl = 0, za = 0, Ti = 0, Ct = 0, tn = 0, Pn = null, Tt = null, Zc = !1, zi = 0, nm = 0, Ei = 1 / 0, _i = null, Kl = null, Le = 0, Pt = null, Ea = null, fl = 0, Jc = 0, Kc = null, um = null, ln = null, an = null, nn = null, eu = 0, Ai = null;
  function Rt() {
    return (Ee & 2) !== 0 && ve !== 0 ? ve & -ve : k.T !== null ? ar() : sf();
  }
  function im() {
    if (Ct === 0)
      if ((ve & 536870912) === 0 || fe) {
        var e = Su;
        Su <<= 1, (Su & 3932160) === 0 && (Su = 262144), Ct = e;
      } else Ct = 536870912;
    return e = ut.current, e !== null && (e.flags |= 32), Ct;
  }
  function un(e, t) {
    if (t != null) {
      var l = e.stateNode, a = l.ref;
      a === null && (a = l.ref = Gm(
        hl(e.memoizedProps, l)
      )), an === null && (an = []), an.push(t.bind(null, a));
    }
  }
  function zt(e, t, l) {
    (e === Me && (Ne === 2 || Ne === 9) || e.cancelPendingCommit !== null) && (sn(e, 0), Il(
      e,
      ve,
      Ct,
      !1
    )), Tn(e, l), ((Ee & 2) === 0 || e !== Me) && (e === Me && ((Ee & 2) === 0 && (za |= l), Qe === 4 && Il(
      e,
      ve,
      Ct,
      !1
    )), ol(e));
  }
  function sm(e, t, l) {
    if ((Ee & 6) !== 0) throw Error(r(327));
    var a = !l && (t & 127) === 0 && (t & e.expiredLanes) === 0 || bn(e, t), n = a ? Ch(e, t) : $c(e, t, !0), u = a;
    do {
      if (n === 0) {
        en && !a && Il(e, t, 0, !1);
        break;
      } else {
        if (l = e.current.alternate, u && !jh(l)) {
          n = $c(e, t, !1), u = !1;
          continue;
        }
        if (n === 2) {
          if (u = t, e.errorRecoveryDisabledLanes & u)
            var i = 0;
          else
            i = e.pendingLanes & -536870913, i = i !== 0 ? i : i & 536870912 ? 536870912 : 0;
          if (i !== 0) {
            t = i;
            e: {
              var c = e;
              n = Pn;
              var o = c.current.memoizedState.isDehydrated;
              if (o && (sn(c, i).flags |= 256), i = $c(
                c,
                i,
                !1
              ), i !== 2 && i !== 6) {
                if (Xc && !o) {
                  c.errorRecoveryDisabledLanes |= u, za |= u, n = 4;
                  break e;
                }
                u = Tt, Tt = n, u !== null && (Tt === null ? Tt = u : Tt.push.apply(
                  Tt,
                  u
                ));
              }
              n = i;
            }
            if (u = !1, n !== 2) continue;
          }
        }
        if (n === 1) {
          sn(e, 0), Il(e, t, 0, !0);
          break;
        }
        e: {
          switch (a = e, u = n, u) {
            case 0:
            case 1:
              throw Error(r(345));
            case 4:
              if ((t & 4194048) !== t && (t & 62914560) !== t)
                break;
            case 6:
              Il(
                a,
                t,
                Ct,
                !Zl
              );
              break e;
            case 2:
              Tt = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(r(329));
          }
          if ((t & 62914560) === t && (n = zi + 300 - Et(), 10 < n)) {
            if (Il(
              a,
              t,
              Ct,
              !Zl
            ), Tu(a, 0, !0) !== 0) break e;
            fl = t, a.timeoutHandle = vr(
              cm.bind(
                null,
                a,
                l,
                Tt,
                _i,
                Zc,
                t,
                Ct,
                za,
                tn,
                Zl,
                u,
                "Throttled",
                -0,
                0
              ),
              n
            );
            break e;
          }
          cm(
            a,
            l,
            Tt,
            _i,
            Zc,
            t,
            Ct,
            za,
            tn,
            Zl,
            u,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    ol(e);
  }
  function cm(e, t, l, a, n, u, i, c, o, S, _, j, p, E) {
    e.timeoutHandle = -1;
    var B = t.subtreeFlags, I = (u & 335544064) === u;
    if (j = null, (I || B & 8192 || (B & 16785408) === 16785408) && (j = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: tl
    }, jt = null, em(
      t,
      u,
      j
    ), I && (B = j, I = e.containerInfo, I = (I.nodeType === 9 ? I : I.ownerDocument).__reactViewTransition, I != null && (B.count++, B.waitingForViewTransition = !0, B = cu.bind(B), I.finished.then(B, B))), B = (u & 62914560) === u ? zi - Et() : (u & 4194048) === u ? nm - Et() : 0, B = Dg(
      j,
      B
    ), B !== null)) {
      fl = u, e.cancelPendingCommit = B(
        gm.bind(
          null,
          e,
          t,
          u,
          l,
          a,
          n,
          i,
          c,
          o,
          S,
          _,
          j,
          null,
          p,
          E
        )
      ), Il(e, u, i, !S);
      return;
    }
    gm(
      e,
      t,
      u,
      l,
      a,
      n,
      i,
      c,
      o,
      S,
      _,
      j
    );
  }
  function jh(e) {
    for (var t = e; ; ) {
      var l = t.tag;
      if ((l === 0 || l === 11 || l === 15) && t.flags & 16384 && (l = t.updateQueue, l !== null && (l = l.stores, l !== null)))
        for (var a = 0; a < l.length; a++) {
          var n = l[a], u = n.getSnapshot;
          n = n.value;
          try {
            if (!xt(u(), n)) return !1;
          } catch {
            return !1;
          }
        }
      if (l = t.child, t.subtreeFlags & 16384 && l !== null)
        l.return = t, t = l;
      else {
        if (t === e) break;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === e) return !0;
          t = t.return;
        }
        t.sibling.return = t.return, t = t.sibling;
      }
    }
    return !0;
  }
  function Il(e, t, l, a) {
    t = tf(e, t), t &= ~Ti, t &= ~za, e.suspendedLanes |= t, e.pingedLanes &= ~t, a && (e.warmLanes |= t), a = e.expirationTimes;
    for (var n = t; 0 < n; ) {
      var u = 31 - At(n), i = 1 << u;
      a[u] = -1, n &= ~i;
    }
    l !== 0 && af(e, l, t);
  }
  function Ni() {
    return (Ee & 6) === 0 ? (tu(0), !1) : !0;
  }
  function Ic() {
    if (de !== null) {
      if (Ne === 0)
        var e = de.return;
      else
        e = de, Sl = fa = null, lc(e), Ja = null, Ln = 0, e = de;
      for (; e !== null; )
        Cd(e.alternate, e), e = e.return;
      de = null;
    }
  }
  function sn(e, t) {
    var l = e.timeoutHandle;
    return l !== -1 && (e.timeoutHandle = -1, Ph(l)), l = e.cancelPendingCommit, l !== null && (e.cancelPendingCommit = null, l()), fl = 0, Ic(), Me = e, de = l = pl(e.current, null), ve = t, Ne = 0, Mt = null, Zl = !1, en = bn(e, t), Xc = !1, tn = Ct = Ti = za = Jl = Qe = 0, Tt = Pn = null, Zc = !1, Al = tf(e, t), qu(), l;
  }
  function rm(e, t) {
    ce = null, k.H = ui, t === Za || t === Zu ? (t = go(), Ne = 3) : t === Qs ? (t = go(), Ne = 4) : Ne = t === pc ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, Mt = t, de === null && (Qe = 1, ii(
      e,
      Gt(t, e.current)
    ));
  }
  function fm() {
    var e = ut.current;
    return e === null ? !0 : (ve & 4194048) === ve ? ft === null : (ve & 62914560) === ve || (ve & 536870912) !== 0 ? e === ft : !1;
  }
  function om() {
    var e = k.H;
    return k.H = ui, e === null ? ui : e;
  }
  function dm() {
    var e = k.A;
    return k.A = xh, e;
  }
  function xi() {
    Qe = 4, Zl || (ve & 4194048) !== ve && ut.current !== null || (en = !0), (Jl & 134217727) === 0 && (za & 134217727) === 0 || Me === null || Il(
      Me,
      ve,
      Ct,
      !1
    );
  }
  function $c(e, t, l) {
    var a = Ee;
    Ee |= 2;
    var n = om(), u = dm();
    (Me !== e || ve !== t) && (_i = null, sn(e, t)), t = !1;
    var i = Qe;
    e: do
      try {
        if (Ne !== 0 && de !== null) {
          var c = de, o = Mt;
          switch (Ne) {
            case 8:
              Ic(), i = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              ut.current === null && (t = !0);
              var S = Ne;
              if (Ne = 0, Mt = null, cn(e, c, o, S), l && en) {
                i = 0;
                break e;
              }
              break;
            default:
              S = Ne, Ne = 0, Mt = null, cn(e, c, o, S);
          }
        }
        Mh(), i = Qe;
        break;
      } catch (_) {
        rm(e, _);
      }
    while (!0);
    return t && e.shellSuspendCounter++, Sl = fa = null, Ee = a, k.H = n, k.A = u, de === null && (Me = null, ve = 0, qu()), i;
  }
  function Mh() {
    for (; de !== null; ) mm(de);
  }
  function Ch(e, t) {
    var l = Ee;
    Ee |= 2;
    var a = om(), n = dm();
    Me !== e || ve !== t ? (_i = null, Ei = Et() + 500, sn(e, t)) : en = bn(
      e,
      t
    );
    e: do
      try {
        if (Ne !== 0 && de !== null) {
          t = de;
          var u = Mt;
          t: switch (Ne) {
            case 1:
              Ne = 0, Mt = null, cn(e, t, u, 1);
              break;
            case 2:
            case 9:
              if (vo(u)) {
                Ne = 0, Mt = null, vm(t);
                break;
              }
              t = function() {
                Ne !== 2 && Ne !== 9 || Me !== e || (Ne = 7), ol(e);
              }, u.then(t, t);
              break e;
            case 3:
              Ne = 7;
              break e;
            case 4:
              Ne = 5;
              break e;
            case 7:
              vo(u) ? (Ne = 0, Mt = null, vm(t)) : (Ne = 0, Mt = null, cn(e, t, u, 7));
              break;
            case 5:
              var i = null;
              switch (de.tag) {
                case 26:
                  i = de.memoizedState;
                case 5:
                case 27:
                  var c = de;
                  if (i ? u0(i) : c.stateNode.complete) {
                    Ne = 0, Mt = null;
                    var o = c.sibling;
                    if (o !== null) de = o;
                    else {
                      var S = c.return;
                      S !== null ? (de = S, Oi(S)) : de = null;
                    }
                    break t;
                  }
              }
              Ne = 0, Mt = null, cn(e, t, u, 5);
              break;
            case 6:
              Ne = 0, Mt = null, cn(e, t, u, 6);
              break;
            case 8:
              Ic(), Qe = 6;
              break e;
            default:
              throw Error(r(462));
          }
        }
        Rh();
        break;
      } catch (_) {
        rm(e, _);
      }
    while (!0);
    return Sl = fa = null, k.H = a, k.A = n, Ee = l, de !== null ? 0 : (Me = null, ve = 0, qu(), Qe);
  }
  function Rh() {
    for (; de !== null && !$0(); )
      mm(de);
  }
  function mm(e) {
    var t = jd(e.alternate, e, Al);
    e.memoizedProps = e.pendingProps, t === null ? Oi(e) : de = t;
  }
  function vm(e) {
    var t = e, l = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = zd(
          l,
          t,
          t.pendingProps,
          t.type,
          void 0,
          ve
        );
        break;
      case 11:
        t = zd(
          l,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          ve
        );
        break;
      case 5:
        lc(t);
        var a = t;
        a === et && (fe ? (Gu(a), a.tag === 5 && a.stateNode != null && (Re = a.stateNode)) : (Gu(a), fe = !0));
      default:
        Cd(l, t), t = de = lo(t, Al), t = jd(l, t, Al);
    }
    e.memoizedProps = e.pendingProps, t === null ? Oi(e) : de = t;
  }
  function cn(e, t, l, a) {
    Sl = fa = null, lc(t), Ja = null, Ln = 0;
    var n = t.return;
    try {
      if (Sh(
        e,
        n,
        t,
        l,
        ve
      )) {
        Qe = 1, ii(
          e,
          Gt(l, e.current)
        ), de = null;
        return;
      }
    } catch (u) {
      if (n !== null) throw de = n, u;
      Qe = 1, ii(
        e,
        Gt(l, e.current)
      ), de = null;
      return;
    }
    t.flags & 32768 ? (fe || a === 1 ? e = !0 : en || (ve & 536870912) !== 0 ? e = !1 : (Zl = e = !0, (a === 2 || a === 9 || a === 3 || a === 6) && (a = ut.current, a !== null && a.tag === 13 && (a.flags |= 16384))), hm(t, e)) : Oi(t);
  }
  function Oi(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        hm(
          t,
          Zl
        );
        return;
      }
      e = t.return;
      var l = Eh(
        t.alternate,
        t,
        Al
      );
      if (l !== null) {
        de = l;
        return;
      }
      if (t = t.sibling, t !== null) {
        de = t;
        return;
      }
      de = t = e;
    } while (t !== null);
    Qe === 0 && (Qe = 5);
  }
  function hm(e, t) {
    do {
      var l = _h(e.alternate, e);
      if (l !== null) {
        l.flags &= 32767, de = l;
        return;
      }
      if (l = e.return, l !== null && (l.flags |= 32768, l.subtreeFlags = 0, l.deletions = null), !t && (e = e.sibling, e !== null)) {
        de = e;
        return;
      }
      de = e = l;
    } while (e !== null);
    Qe = 6, de = null;
  }
  function gm(e, t, l, a, n, u, i, c, o, S, _, j) {
    e.cancelPendingCommit = null;
    do
      ji();
    while (Le !== 0);
    if ((Ee & 6) !== 0) throw Error(r(327));
    if (t !== null) {
      if (t === e.current) throw Error(r(177));
      e === Me && (de = Me = null, ve = 0), Ea = t, Pt = e, fl = l, Kc = n, um = a, Dh(
        e,
        t,
        l,
        i,
        c,
        o,
        j
      );
    }
  }
  function Dh(e, t, l, a, n, u, i) {
    var c = t.lanes | t.childLanes;
    if (Jc = c, c |= Ms, uv(
      e,
      l,
      c,
      a,
      n,
      u
    ), an = null, (l & 335544064) === l ? (nn = sh(e), a = 10262) : (nn = null, a = 10256), (t.subtreeFlags & a) !== 0 || (t.flags & a) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, Yh(pu, function() {
      return Pc(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), vi = !1, a = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || a) {
      a = k.T, k.T = null, n = ae.p, ae.p = 2, u = Ee, Ee |= 4;
      try {
        Ah(e, t, l);
      } finally {
        Ee = u, ae.p = n, k.T = a;
      }
    }
    Le = 1, vi ? ln = ug(
      i,
      e.containerInfo,
      nn,
      Fc,
      kc,
      Uh,
      Wc,
      Pc,
      qh
    ) : (Fc(), kc(), Wc());
  }
  function qh(e) {
    if (Le !== 0) {
      var t = Pt.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function Uh() {
    Le === 3 && (Le = 0, Wd(Ea, Pt), Le = 4);
  }
  function Fc() {
    if (Le === 1) {
      Le = 0;
      var e = Pt, t = Ea, l = fl, a = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || a) {
        a = k.T, k.T = null;
        var n = ae.p;
        ae.p = 2;
        var u = Ee;
        Ee |= 4;
        try {
          Fn = pi = !1, Fd(t, e, l), l = or;
          var i = Jf(e.containerInfo), c = l.focusedElem, o = l.selectionRange;
          if (i !== c && c && c.ownerDocument && Zf(
            c.ownerDocument.documentElement,
            c
          )) {
            if (o !== null && As(c)) {
              var S = o.start, _ = o.end;
              if (_ === void 0 && (_ = S), "selectionStart" in c)
                c.selectionStart = S, c.selectionEnd = Math.min(
                  _,
                  c.value.length
                );
              else {
                var j = c.ownerDocument || document, p = j && j.defaultView || window;
                if (p.getSelection) {
                  var E = p.getSelection(), B = c.textContent.length, I = Math.min(o.start, B), re = o.end === void 0 ? I : Math.min(o.end, B);
                  !E.extend && I > re && (i = re, re = I, I = i);
                  var y = Xf(
                    c,
                    I
                  ), h = Xf(
                    c,
                    re
                  );
                  if (y && h && (E.rangeCount !== 1 || E.anchorNode !== y.node || E.anchorOffset !== y.offset || E.focusNode !== h.node || E.focusOffset !== h.offset)) {
                    var T = j.createRange();
                    T.setStart(y.node, y.offset), E.removeAllRanges(), I > re ? (E.addRange(T), E.extend(h.node, h.offset)) : (T.setEnd(h.node, h.offset), E.addRange(T));
                  }
                }
              }
            }
            for (j = [], E = c; E = E.parentNode; )
              E.nodeType === 1 && j.push({
                element: E,
                left: E.scrollLeft,
                top: E.scrollTop
              });
            for (typeof c.focus == "function" && c.focus(), c = 0; c < j.length; c++) {
              var O = j[c];
              O.element.scrollLeft = O.left, O.element.scrollTop = O.top;
            }
          }
          gn = !!fr, or = fr = null;
        } finally {
          Ee = u, ae.p = n, k.T = a;
        }
      }
      e.current = t, Le = 2;
    }
  }
  function kc() {
    if (Le === 2) {
      Le = 0;
      var e = Pt, t = Ea, l = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || l) {
        l = k.T, k.T = null;
        var a = ae.p;
        ae.p = 2;
        var n = Ee;
        Ee |= 4;
        try {
          Xd(e, t.alternate, t);
        } finally {
          Ee = n, ae.p = a, k.T = l;
        }
      }
      Le = 3;
    }
  }
  function Wc() {
    if (Le === 4 || Le === 3) {
      Le = 0;
      var e = ln;
      ln = null, F0();
      var t = Pt, l = Ea, a = fl, n = um, u = (a & 335544064) === a ? 10262 : 10256;
      if ((l.subtreeFlags & u) !== 0 || (l.flags & u) !== 0 ? Le = 5 : (Le = 0, Ea = Pt = null, pm(t, t.pendingLanes)), u = t.pendingLanes, u === 0 && (Kl = null), ss(a), l = l.stateNode, _t && typeof _t.onCommitFiberRoot == "function")
        try {
          _t.onCommitFiberRoot(
            Sn,
            l,
            void 0,
            (l.current.flags & 128) === 128
          );
        } catch {
        }
      if (n !== null) {
        l = k.T, u = ae.p, ae.p = 2, k.T = null;
        try {
          for (var i = t.onRecoverableError, c = 0; c < n.length; c++) {
            var o = n[c];
            i(o.value, {
              componentStack: o.stack
            });
          }
        } finally {
          k.T = l, ae.p = u;
        }
      }
      if (n = an, i = nn, nn = null, n !== null && (an = null, i === null && (i = []), e !== null))
        for (o = 0; o < n.length; o++)
          l = (0, n[o])(
            i
          ), l !== void 0 && e.finished.finally(l);
      (fl & 3) !== 0 && ji(), ol(t), u = t.pendingLanes, (a & 261930) !== 0 && (u & 42) !== 0 ? t === Ai ? eu++ : (eu = 0, Ai = t) : (eu = 0, Ai = null), tu(0);
    }
  }
  function pm(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Un(t)));
  }
  function ji() {
    return ln !== null && (ln.skipTransition(), ln = null), Fc(), kc(), Wc(), Pc();
  }
  function Pc() {
    if (Le !== 5) return !1;
    var e = Pt, t = Jc;
    Jc = 0;
    var l = ss(fl), a = k.T, n = ae.p;
    try {
      ae.p = 32 > l ? 32 : l, k.T = null, l = Kc, Kc = null;
      var u = Pt, i = fl;
      if (Le = 0, Ea = Pt = null, fl = 0, (Ee & 6) !== 0) throw Error(r(331));
      var c = Ee;
      if (Ee |= 4, lm(u.current), Pd(
        u,
        u.current,
        i,
        l
      ), Ee = c, tu(0, !1), _t && typeof _t.onPostCommitFiberRoot == "function")
        try {
          _t.onPostCommitFiberRoot(Sn, u);
        } catch {
        }
      return !0;
    } finally {
      ae.p = n, k.T = a, pm(e, t);
    }
  }
  function ym(e, t, l) {
    t = Gt(l, t), t = gc(e.stateNode, t, 2), e = Yl(e, t, 2), e !== null && (Tn(e, 2), ol(e));
  }
  function xe(e, t, l) {
    if (e.tag === 3)
      ym(e, e, l);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          ym(
            t,
            e,
            l
          );
          break;
        } else if (t.tag === 1) {
          var a = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof a.componentDidCatch == "function" && (Kl === null || !Kl.has(a))) {
            e = Gt(l, e), l = vd(2), a = Yl(t, l, 2), a !== null && (hd(
              l,
              a,
              t,
              e
            ), Tn(a, 2), ol(a));
            break;
          }
        }
        t = t.return;
      }
  }
  function er(e, t, l) {
    var a = e.pingCache;
    if (a === null) {
      a = e.pingCache = new Oh();
      var n = /* @__PURE__ */ new Set();
      a.set(t, n);
    } else
      n = a.get(t), n === void 0 && (n = /* @__PURE__ */ new Set(), a.set(t, n));
    n.has(l) || (Xc = !0, n.add(l), e = Hh.bind(null, e, t, l), t.then(e, e));
  }
  function Hh(e, t, l) {
    var a = e.pingCache;
    a !== null && a.delete(t), e.pingedLanes |= e.suspendedLanes & l, e.warmLanes &= ~l, Me === e && (ve & l) === l && ((Qe === 4 || Qe === 3 && (ve & 62914560) === ve && 300 > Et() - zi) && (Ee & 2) === 0 ? sn(e, 0) : Ti |= l, tn === ve && (tn = 0)), ol(e);
  }
  function Sm(e, t) {
    t === 0 && (t = lf()), e = sa(e, t), e !== null && (Tn(e, t), ol(e));
  }
  function Bh(e) {
    var t = e.memoizedState, l = 0;
    t !== null && (l = t.retryLane), Sm(e, l);
  }
  function Lh(e, t) {
    var l = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var a = e.stateNode, n = e.memoizedState;
        n !== null && (l = n.retryLane);
        break;
      case 19:
        a = e.stateNode;
        break;
      case 22:
        a = e.stateNode._retryCache;
        break;
      default:
        throw Error(r(314));
    }
    a !== null && a.delete(t), Sm(e, l);
  }
  function Yh(e, t) {
    return as(e, t);
  }
  var rn = null, fn = null, tr = !1, Mi = !1, lr = !1, $l = 0;
  function ol(e) {
    e !== fn && e.next === null && (fn === null ? rn = fn = e : fn = fn.next = e), Mi = !0, tr || (tr = !0, wh());
  }
  function tu(e, t) {
    if (!lr && Mi) {
      lr = !0;
      do
        for (var l = !1, a = rn; a !== null; ) {
          if (e !== 0) {
            var n = a.pendingLanes;
            if (n === 0) var u = 0;
            else {
              var i = a.suspendedLanes, c = a.pingedLanes;
              u = (1 << 31 - At(42 | e) + 1) - 1, u &= n & ~(i & ~c), u = u & 201326741 ? u & 201326741 | 1 : u ? u | 2 : 0;
            }
            u !== 0 && (l = !0, Em(a, u));
          } else
            u = ve, u = Tu(
              a,
              a === Me ? u : 0,
              a.cancelPendingCommit !== null || a.timeoutHandle !== -1
            ), (u & 3) === 0 || bn(a, u) || (l = !0, Em(a, u));
          a = a.next;
        }
      while (l);
      lr = !1;
    }
  }
  function Gh() {
    bm();
  }
  function bm() {
    Mi = tr = !1;
    var e = 0;
    $l !== 0 && Wh() && (e = $l);
    for (var t = Et(), l = null, a = rn; a !== null; ) {
      var n = a.next, u = Tm(a, t);
      u === 0 ? (a.next = null, l === null ? rn = n : l.next = n, n === null && (fn = l)) : (l = a, (e !== 0 || (u & 3) !== 0) && (Mi = !0)), a = n;
    }
    Le !== 0 && Le !== 5 || tu(e), $l !== 0 && ($l = 0);
  }
  function Tm(e, t) {
    for (var l = e.suspendedLanes, a = e.pingedLanes, n = e.expirationTimes, u = e.pendingLanes & -62914561; 0 < u; ) {
      var i = 31 - At(u), c = 1 << i, o = n[i];
      o === -1 ? ((c & l) === 0 || (c & a) !== 0) && (n[i] = nv(c, t)) : o <= t && (e.expiredLanes |= c), u &= ~c;
    }
    if (t = Me, l = ve, l = Tu(
      e,
      e === t ? l : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), a = e.callbackNode, l === 0 || e === t && (Ne === 2 || Ne === 9) || e.cancelPendingCommit !== null)
      return a !== null && a !== null && ns(a), e.callbackNode = null, e.callbackPriority = 0;
    if ((l & 3) === 0 || bn(e, l)) {
      if (t = l & -l, t === e.callbackPriority) return t;
      switch (a !== null && ns(a), ss(l)) {
        case 2:
        case 8:
          l = Pr;
          break;
        case 32:
          l = pu;
          break;
        case 268435456:
          l = ef;
          break;
        default:
          l = pu;
      }
      return a = zm.bind(null, e), l = as(l, a), e.callbackPriority = t, e.callbackNode = l, t;
    }
    return a !== null && a !== null && ns(a), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function zm(e, t) {
    if (Le !== 0 && Le !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var l = e.callbackNode;
    if (ji() && e.callbackNode !== l)
      return null;
    var a = ve;
    return a = Tu(
      e,
      e === Me ? a : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), a === 0 ? null : (sm(e, a, t), Tm(e, Et()), e.callbackNode != null && e.callbackNode === l ? zm.bind(null, e) : null);
  }
  function Em(e, t) {
    if (ji()) return null;
    sm(e, t, !0);
  }
  function wh() {
    eg(function() {
      (Ee & 6) !== 0 ? as(
        Wr,
        Gh
      ) : bm();
    });
  }
  function ar() {
    if ($l === 0) {
      var e = ma;
      e === 0 && (e = yu, yu <<= 1, (yu & 261888) === 0 && (yu = 256)), $l = e;
    }
    return $l;
  }
  function _m(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : Nu(e);
  }
  function Vh(e, t, l, a, n) {
    if (t === "submit" && l && l.stateNode === n) {
      var u = _m(
        (n[pt] || null).action
      ), i = a.submitter;
      i && (t = (t = i[pt] || null) ? _m(t.formAction) : i.getAttribute("formAction"), t !== null && (u = t, i = null));
      var c = new Mu(
        "action",
        "action",
        null,
        a,
        n
      );
      e.push({
        event: c,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (a.defaultPrevented) {
                if ($l !== 0) {
                  var o = new FormData(n, i);
                  oc(
                    l,
                    {
                      pending: !0,
                      data: o,
                      method: n.method,
                      action: u
                    },
                    null,
                    o
                  );
                }
              } else
                typeof u == "function" && (c.preventDefault(), o = new FormData(n, i), oc(
                  l,
                  {
                    pending: !0,
                    data: o,
                    method: n.method,
                    action: u
                  },
                  u,
                  o
                ));
            },
            currentTarget: n
          }
        ]
      });
    }
  }
  for (var nr = 0; nr < js.length; nr++) {
    var ur = js[nr], Qh = ur.toLowerCase(), Xh = ur[0].toUpperCase() + ur.slice(1);
    $t(
      Qh,
      "on" + Xh
    );
  }
  $t($f, "onAnimationEnd"), $t(Ff, "onAnimationIteration"), $t(kf, "onAnimationStart"), $t("dblclick", "onDoubleClick"), $t("focusin", "onFocus"), $t("focusout", "onBlur"), $t(Pv, "onTransitionRun"), $t(eh, "onTransitionStart"), $t(th, "onTransitionCancel"), $t(Wf, "onTransitionEnd"), Ca("onMouseEnter", ["mouseout", "mouseover"]), Ca("onMouseLeave", ["mouseout", "mouseover"]), Ca("onPointerEnter", ["pointerout", "pointerover"]), Ca("onPointerLeave", ["pointerout", "pointerover"]), na(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), na(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), na("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), na(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), na(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), na(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var lu = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), Zh = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(lu)
  );
  function Am(e, t) {
    t = (t & 4) !== 0;
    for (var l = 0; l < e.length; l++) {
      var a = e[l], n = a.event;
      a = a.listeners;
      e: {
        var u = void 0;
        if (t)
          for (var i = a.length - 1; 0 <= i; i--) {
            var c = a[i], o = c.instance, S = c.currentTarget;
            if (c = c.listener, o !== u && n.isPropagationStopped())
              break e;
            u = c, n.currentTarget = S;
            try {
              u(n);
            } catch (_) {
              Du(_);
            }
            n.currentTarget = null, u = o;
          }
        else
          for (i = 0; i < a.length; i++) {
            if (c = a[i], o = c.instance, S = c.currentTarget, c = c.listener, o !== u && n.isPropagationStopped())
              break e;
            u = c, n.currentTarget = S;
            try {
              u(n);
            } catch (_) {
              Du(_);
            }
            n.currentTarget = null, u = o;
          }
      }
    }
  }
  function me(e, t) {
    var l = t[rf];
    l === void 0 && (l = t[rf] = /* @__PURE__ */ new Set());
    var a = e + "__bubble";
    l.has(a) || (Nm(t, e, 2, !1), l.add(a));
  }
  function ir(e, t, l) {
    var a = 0;
    t && (a |= 4), Nm(
      l,
      e,
      a,
      t
    );
  }
  var Ci = "_reactListening" + Math.random().toString(36).slice(2);
  function sr(e) {
    if (!e[Ci]) {
      e[Ci] = !0, df.forEach(function(l) {
        l !== "selectionchange" && (Zh.has(l) || ir(l, !1, e), ir(l, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[Ci] || (t[Ci] = !0, ir("selectionchange", !1, t));
    }
  }
  function Nm(e, t, l, a) {
    switch (h0(t)) {
      case 2:
        var n = Bg;
        break;
      case 8:
        n = Lg;
        break;
      default:
        n = xr;
    }
    l = n.bind(
      null,
      t,
      l,
      e
    ), n = void 0, !hs || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (n = !0), a ? n !== void 0 ? e.addEventListener(t, l, {
      capture: !0,
      passive: n
    }) : e.addEventListener(t, l, !0) : n !== void 0 ? e.addEventListener(t, l, {
      passive: n
    }) : e.addEventListener(t, l, !1);
  }
  function cr(e, t, l, a, n) {
    var u = a;
    if ((t & 1) === 0 && (t & 2) === 0 && a !== null)
      e: for (; ; ) {
        if (a === null) return;
        var i = a.tag;
        if (i === 3 || i === 4) {
          var c = a.stateNode.containerInfo;
          if (c === n) break;
          if (i === 4)
            for (i = a.return; i !== null; ) {
              var o = i.tag;
              if ((o === 3 || o === 4) && i.stateNode.containerInfo === n)
                return;
              i = i.return;
            }
          for (; c !== null; ) {
            if (i = aa(c), i === null) return;
            if (o = i.tag, o === 5 || o === 6 || o === 26 || o === 27) {
              a = u = i;
              continue e;
            }
            c = c.parentNode;
          }
        }
        a = a.return;
      }
    Af(function() {
      var S = u, _ = ms(l), j = [];
      e: {
        var p = Pf.get(e);
        if (p !== void 0) {
          var E = Mu, B = e;
          switch (e) {
            case "keypress":
              if (Ou(l) === 0) break e;
            case "keydown":
            case "keyup":
              E = jv;
              break;
            case "focusin":
              B = "focus", E = Ss;
              break;
            case "focusout":
              B = "blur", E = Ss;
              break;
            case "beforeblur":
            case "afterblur":
              E = Ss;
              break;
            case "click":
              if (l.button === 2) break e;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              E = Of;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              E = pv;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              E = qv;
              break;
            case $f:
            case Ff:
            case kf:
              E = bv;
              break;
            case Wf:
              E = Hv;
              break;
            case "scroll":
            case "scrollend":
              E = hv;
              break;
            case "wheel":
              E = Lv;
              break;
            case "copy":
            case "cut":
            case "paste":
              E = zv;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              E = Mf;
              break;
            case "submit":
              E = Rv;
              break;
            case "toggle":
            case "beforetoggle":
              E = Gv;
          }
          var I = (t & 4) !== 0, re = !I && (e === "scroll" || e === "scrollend"), y = I ? p !== null ? p + "Capture" : null : p;
          I = [];
          for (var h = S, T; h !== null; ) {
            var O = h;
            if (T = O.stateNode, O = O.tag, O !== 5 && O !== 26 && O !== 27 || T === null || y === null || (O = _n(h, y), O != null && I.push(
              au(h, O, T)
            )), re) break;
            h = h.return;
          }
          0 < I.length && (p = new E(
            p,
            B,
            null,
            l,
            _
          ), j.push({ event: p, listeners: I }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (E = e === "mouseover" || e === "pointerover", p = e === "mouseout" || e === "pointerout", E && l !== ds && (B = l.relatedTarget || l.fromElement) && (aa(B) || B[Oa]))
            break e;
          (p || E) && (B = _.window === _ ? _ : (E = _.ownerDocument) ? E.defaultView || E.parentWindow : window, p ? (E = l.relatedTarget || l.toElement, p = S, E = E ? aa(E) : null, E !== null && (re = z(E), I = E.tag, E !== re || I !== 5 && I !== 27 && I !== 6) && (E = null)) : (p = null, E = S), p !== E && (I = Of, O = "onMouseLeave", y = "onMouseEnter", h = "mouse", (e === "pointerout" || e === "pointerover") && (I = Mf, O = "onPointerLeave", y = "onPointerEnter", h = "pointer"), re = p == null ? B : En(p), T = E == null ? B : En(E), B = new I(
            O,
            h + "leave",
            p,
            l,
            _
          ), B.target = re, B.relatedTarget = T, O = null, aa(_) === S && (I = new I(
            y,
            h + "enter",
            E,
            l,
            _
          ), I.target = T, I.relatedTarget = re, O = I), re = O, I = p && E ? X(
            p,
            E,
            Jh
          ) : null, p !== null && xm(
            j,
            B,
            p,
            I,
            !1
          ), E !== null && re !== null && xm(
            j,
            re,
            E,
            I,
            !0
          )));
        }
        e: {
          if (p = S ? En(S) : window, E = p.nodeName && p.nodeName.toLowerCase(), E === "select" || E === "input" && p.type === "file")
            var K = Lf;
          else if (Hf(p))
            if (Yf)
              K = Fv;
            else {
              K = Iv;
              var he = Kv;
            }
          else
            E = p.nodeName, !E || E.toLowerCase() !== "input" || p.type !== "checkbox" && p.type !== "radio" ? S && os(S.elementType) && (K = Lf) : K = $v;
          if (K && (K = K(e, S))) {
            Bf(
              j,
              K,
              l,
              _
            );
            break e;
          }
          he && he(e, p, S);
        }
        switch (he = S ? En(S) : window, e) {
          case "focusin":
            (Hf(he) || he.contentEditable === "true") && (Ba = he, Ns = S, Rn = null);
            break;
          case "focusout":
            Rn = Ns = Ba = null;
            break;
          case "mousedown":
            xs = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            xs = !1, Kf(j, l, _);
            break;
          case "selectionchange":
            if (Wv) break;
          case "keydown":
          case "keyup":
            Kf(j, l, _);
        }
        var P;
        if (Ts)
          e: {
            switch (e) {
              case "compositionstart":
                var le = "onCompositionStart";
                break e;
              case "compositionend":
                le = "onCompositionEnd";
                break e;
              case "compositionupdate":
                le = "onCompositionUpdate";
                break e;
            }
            le = void 0;
          }
        else
          Ha ? qf(e, l) && (le = "onCompositionEnd") : e === "keydown" && l.keyCode === 229 && (le = "onCompositionStart");
        le && (Cf && l.locale !== "ko" && (Ha || le !== "onCompositionStart" ? le === "onCompositionEnd" && Ha && (P = Nf()) : (Ml = _, gs = "value" in Ml ? Ml.value : Ml.textContent, Ha = !0)), he = Ri(S, le), 0 < he.length && (le = new jf(
          le,
          e,
          null,
          l,
          _
        ), j.push({ event: le, listeners: he }), P ? le.data = P : (P = Uf(l), P !== null && (le.data = P)))), (P = Vv ? Qv(e, l) : Xv(e, l)) && (le = Ri(S, "onBeforeInput"), 0 < le.length && (he = new jf(
          "onBeforeInput",
          "beforeinput",
          null,
          l,
          _
        ), j.push({
          event: he,
          listeners: le
        }), he.data = P)), Vh(
          j,
          e,
          S,
          l,
          _
        );
      }
      Am(j, t);
    });
  }
  function au(e, t, l) {
    return {
      instance: e,
      listener: t,
      currentTarget: l
    };
  }
  function Ri(e, t) {
    for (var l = t + "Capture", a = []; e !== null; ) {
      var n = e, u = n.stateNode;
      if (n = n.tag, n !== 5 && n !== 26 && n !== 27 || u === null || (n = _n(e, l), n != null && a.unshift(
        au(e, n, u)
      ), n = _n(e, t), n != null && a.push(
        au(e, n, u)
      )), e.tag === 3) return a;
      e = e.return;
    }
    return [];
  }
  function Jh(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function xm(e, t, l, a, n) {
    for (var u = t._reactName, i = []; l !== null && l !== a; ) {
      var c = l, o = c.alternate, S = c.stateNode;
      if (c = c.tag, o !== null && o === a) break;
      c !== 5 && c !== 26 && c !== 27 || S === null || (o = S, n ? (S = _n(l, u), S != null && i.unshift(
        au(l, S, o)
      )) : n || (S = _n(l, u), S != null && i.push(
        au(l, S, o)
      ))), l = l.return;
    }
    i.length !== 0 && e.push({ event: t, listeners: i });
  }
  var Kh = /\r\n?/g, Ih = /\u0000|\uFFFD/g;
  function Om(e) {
    return (typeof e == "string" ? e : "" + e).replace(Kh, `
`).replace(Ih, "");
  }
  function jm(e, t) {
    return t = Om(t), Om(e) === t;
  }
  function Oe(e, t, l, a, n, u) {
    switch (l) {
      case "children":
        if (typeof a == "string")
          t === "body" || t === "textarea" && a === "" || Da(e, a);
        else if (typeof a == "number" || typeof a == "bigint")
          t !== "body" && Da(e, "" + a);
        else return;
        break;
      case "className":
        Au(e, "class", a);
        break;
      case "tabIndex":
        Au(e, "tabindex", a);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Au(e, l, a);
        break;
      case "style":
        Ef(e, a, u);
        return;
      case "data":
        if (t !== "object") {
          Au(e, "data", a);
          break;
        }
      case "src":
      case "href":
        if (a === "" && (t !== "a" || l !== "href")) {
          e.removeAttribute(l);
          break;
        }
        if (a == null || typeof a == "function" || typeof a == "symbol" || typeof a == "boolean") {
          e.removeAttribute(l);
          break;
        }
        a = Nu(a), e.setAttribute(l, a);
        break;
      case "action":
      case "formAction":
        if (typeof a == "function") {
          e.setAttribute(
            l,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof u == "function" && (l === "formAction" ? (t !== "input" && Oe(e, t, "name", n.name, n, null), Oe(
            e,
            t,
            "formEncType",
            n.formEncType,
            n,
            null
          ), Oe(
            e,
            t,
            "formMethod",
            n.formMethod,
            n,
            null
          ), Oe(
            e,
            t,
            "formTarget",
            n.formTarget,
            n,
            null
          )) : (Oe(e, t, "encType", n.encType, n, null), Oe(e, t, "method", n.method, n, null), Oe(e, t, "target", n.target, n, null)));
        if (a == null || typeof a == "symbol" || typeof a == "boolean") {
          e.removeAttribute(l);
          break;
        }
        a = Nu(a), e.setAttribute(l, a);
        break;
      case "onClick":
        a != null && (e.onclick = tl);
        return;
      case "onScroll":
        a != null && me("scroll", e);
        return;
      case "onScrollEnd":
        a != null && me("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (a != null) {
          if (typeof a != "object" || !("__html" in a))
            throw Error(r(61));
          if (l = a.__html, l != null) {
            if (n.children != null) throw Error(r(60));
            u?.__html !== l && (e.innerHTML = l);
          }
        }
        break;
      case "multiple":
        e.multiple = a && typeof a != "function" && typeof a != "symbol";
        break;
      case "muted":
        e.muted = a && typeof a != "function" && typeof a != "symbol";
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "defaultValue":
      case "defaultChecked":
      case "innerHTML":
      case "ref":
        break;
      case "autoFocus":
        break;
      case "xlinkHref":
        if (a == null || typeof a == "function" || typeof a == "boolean" || typeof a == "symbol") {
          e.removeAttribute("xlink:href");
          break;
        }
        l = Nu(a), e.setAttributeNS(
          "http://www.w3.org/1999/xlink",
          "xlink:href",
          l
        );
        break;
      case "contentEditable":
      case "spellCheck":
      case "draggable":
      case "value":
      case "autoReverse":
      case "externalResourcesRequired":
      case "focusable":
      case "preserveAlpha":
        a != null && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(l, a) : e.removeAttribute(l);
        break;
      case "inert":
      case "allowFullScreen":
      case "async":
      case "autoPlay":
      case "controls":
      case "credentialless":
      case "default":
      case "defer":
      case "disabled":
      case "disablePictureInPicture":
      case "disableRemotePlayback":
      case "formNoValidate":
      case "hidden":
      case "loop":
      case "noModule":
      case "noValidate":
      case "open":
      case "playsInline":
      case "readOnly":
      case "required":
      case "reversed":
      case "scoped":
      case "seamless":
      case "itemScope":
        a && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(l, "") : e.removeAttribute(l);
        break;
      case "capture":
      case "download":
        a === !0 ? e.setAttribute(l, "") : a !== !1 && a != null && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(l, a) : e.removeAttribute(l);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        a != null && typeof a != "function" && typeof a != "symbol" && !isNaN(a) && 1 <= a ? e.setAttribute(l, a) : e.removeAttribute(l);
        break;
      case "rowSpan":
      case "start":
        a == null || typeof a == "function" || typeof a == "symbol" || isNaN(a) ? e.removeAttribute(l) : e.setAttribute(l, a);
        break;
      case "popover":
        me("beforetoggle", e), me("toggle", e), _u(e, "popover", a);
        break;
      case "xlinkActuate":
        ml(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          a
        );
        break;
      case "xlinkArcrole":
        ml(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          a
        );
        break;
      case "xlinkRole":
        ml(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          a
        );
        break;
      case "xlinkShow":
        ml(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          a
        );
        break;
      case "xlinkTitle":
        ml(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          a
        );
        break;
      case "xlinkType":
        ml(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          a
        );
        break;
      case "xmlBase":
        ml(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          a
        );
        break;
      case "xmlLang":
        ml(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          a
        );
        break;
      case "xmlSpace":
        ml(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          a
        );
        break;
      case "is":
        _u(e, "is", a);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < l.length) || l[0] !== "o" && l[0] !== "O" || l[1] !== "n" && l[1] !== "N")
          l = mv.get(l) || l, _u(e, l, a);
        else return;
    }
    ze = !0;
  }
  function rr(e, t, l, a, n, u) {
    switch (l) {
      case "style":
        Ef(e, a, u);
        return;
      case "dangerouslySetInnerHTML":
        if (a != null) {
          if (typeof a != "object" || !("__html" in a))
            throw Error(r(61));
          if (l = a.__html, l != null) {
            if (n.children != null) throw Error(r(60));
            u?.__html !== l && (e.innerHTML = l);
          }
        }
        break;
      case "children":
        if (typeof a == "string") Da(e, a);
        else if (typeof a == "number" || typeof a == "bigint")
          Da(e, "" + a);
        else return;
        break;
      case "onScroll":
        a != null && me("scroll", e);
        return;
      case "onScrollEnd":
        a != null && me("scrollend", e);
        return;
      case "onClick":
        a != null && (e.onclick = tl);
        return;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "innerHTML":
      case "ref":
        return;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!mf.hasOwnProperty(l))
          e: {
            if (l[0] === "o" && l[1] === "n" && (n = l.endsWith("Capture"), u = l.slice(2, n ? l.length - 7 : void 0), t = e[pt] || null, t = t != null ? t[l] : null, typeof t == "function" && e.removeEventListener(u, t, n), typeof a == "function")) {
              typeof t != "function" && t !== null && (l in e ? e[l] = null : e.hasAttribute(l) && e.removeAttribute(l)), e.addEventListener(u, a, n);
              break e;
            }
            ze = !0, l in e ? e[l] = a : a === !0 ? e.setAttribute(l, "") : _u(e, l, a);
          }
        return;
    }
    ze = !0;
  }
  function ct(e, t, l) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "img":
        me("error", e), me("load", e);
        var a = !1, n = !1, u;
        for (u in l)
          if (l.hasOwnProperty(u)) {
            var i = l[u];
            if (i != null)
              switch (u) {
                case "src":
                  a = !0;
                  break;
                case "srcSet":
                  n = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(r(137, t));
                default:
                  Oe(e, t, u, i, l, null);
              }
          }
        n && Oe(e, t, "srcSet", l.srcSet, l, null), a && Oe(e, t, "src", l.src, l, null);
        return;
      case "input":
        me("invalid", e);
        var c = u = i = n = null, o = null, S = null;
        for (a in l)
          if (l.hasOwnProperty(a)) {
            var _ = l[a];
            if (_ != null)
              switch (a) {
                case "name":
                  n = _;
                  break;
                case "type":
                  i = _;
                  break;
                case "checked":
                  o = _;
                  break;
                case "defaultChecked":
                  S = _;
                  break;
                case "value":
                  u = _;
                  break;
                case "defaultValue":
                  c = _;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (_ != null)
                    throw Error(r(137, t));
                  break;
                default:
                  Oe(e, t, a, _, l, null);
              }
          }
        Sf(
          e,
          u,
          c,
          o,
          S,
          i,
          n,
          !1
        );
        return;
      case "select":
        me("invalid", e), a = i = u = null;
        for (n in l)
          if (l.hasOwnProperty(n) && (c = l[n], c != null))
            switch (n) {
              case "value":
                u = c;
                break;
              case "defaultValue":
                i = c;
                break;
              case "multiple":
                a = c;
              default:
                Oe(e, t, n, c, l, null);
            }
        t = u, l = i, e.multiple = !!a, t != null ? Ra(e, !!a, t, !1) : l != null && Ra(e, !!a, l, !0);
        return;
      case "textarea":
        me("invalid", e), u = n = a = null;
        for (i in l)
          if (l.hasOwnProperty(i) && (c = l[i], c != null))
            switch (i) {
              case "value":
                a = c;
                break;
              case "defaultValue":
                n = c;
                break;
              case "children":
                u = c;
                break;
              case "dangerouslySetInnerHTML":
                if (c != null) throw Error(r(91));
                break;
              default:
                Oe(e, t, i, c, l, null);
            }
        Tf(e, a, n, u);
        return;
      case "option":
        for (o in l)
          if (l.hasOwnProperty(o) && (a = l[o], a != null))
            switch (o) {
              case "selected":
                e.selected = a && typeof a != "function" && typeof a != "symbol";
                break;
              default:
                Oe(e, t, o, a, l, null);
            }
        return;
      case "dialog":
        me("beforetoggle", e), me("toggle", e), me("cancel", e), me("close", e);
        break;
      case "iframe":
      case "object":
        me("load", e);
        break;
      case "video":
      case "audio":
        for (a = 0; a < lu.length; a++)
          me(lu[a], e);
        break;
      case "image":
        me("error", e), me("load", e);
        break;
      case "details":
        me("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        me("error", e), me("load", e);
      case "area":
      case "base":
      case "br":
      case "col":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "track":
      case "wbr":
      case "menuitem":
        for (S in l)
          if (l.hasOwnProperty(S) && (a = l[S], a != null))
            switch (S) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(r(137, t));
              default:
                Oe(e, t, S, a, l, null);
            }
        return;
      default:
        if (os(t)) {
          for (_ in l)
            l.hasOwnProperty(_) && (a = l[_], a !== void 0 && rr(
              e,
              t,
              _,
              a,
              l,
              void 0
            ));
          return;
        }
    }
    for (c in l)
      l.hasOwnProperty(c) && (a = l[c], a != null && Oe(e, t, c, a, l, null));
  }
  var $h = {};
  function Fh(e, t, l, a) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "input":
        var n = null, u = null, i = null, c = null, o = null, S = null, _ = null;
        for (E in l) {
          var j = l[E];
          if (l.hasOwnProperty(E) && j != null)
            switch (E) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                o = j;
              default:
                a.hasOwnProperty(E) || Oe(e, t, E, null, a, j);
            }
        }
        for (var p in a) {
          var E = a[p];
          if (j = l[p], a.hasOwnProperty(p) && (E != null || j != null))
            switch (p) {
              case "type":
                E !== j && (ze = !0), u = E;
                break;
              case "name":
                E !== j && (ze = !0), n = E;
                break;
              case "checked":
                E !== j && (ze = !0), S = E;
                break;
              case "defaultChecked":
                E !== j && (ze = !0), _ = E;
                break;
              case "value":
                E !== j && (ze = !0), i = E;
                break;
              case "defaultValue":
                E !== j && (ze = !0), c = E;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (E != null)
                  throw Error(r(137, t));
                break;
              default:
                E !== j && Oe(
                  e,
                  t,
                  p,
                  E,
                  a,
                  j
                );
            }
        }
        rs(
          e,
          i,
          c,
          o,
          S,
          _,
          u,
          n
        );
        return;
      case "select":
        E = i = c = p = null;
        for (u in l)
          if (o = l[u], l.hasOwnProperty(u) && o != null)
            switch (u) {
              case "value":
                break;
              case "multiple":
                E = o;
              default:
                a.hasOwnProperty(u) || Oe(
                  e,
                  t,
                  u,
                  null,
                  a,
                  o
                );
            }
        for (n in a)
          if (u = a[n], o = l[n], a.hasOwnProperty(n) && (u != null || o != null))
            switch (n) {
              case "value":
                u !== o && (ze = !0), p = u;
                break;
              case "defaultValue":
                u !== o && (ze = !0), c = u;
                break;
              case "multiple":
                u !== o && (ze = !0), i = u;
              default:
                u !== o && Oe(
                  e,
                  t,
                  n,
                  u,
                  a,
                  o
                );
            }
        t = c, l = i, a = E, p != null ? Ra(e, !!l, p, !1) : !!a != !!l && (t != null ? Ra(e, !!l, t, !0) : Ra(e, !!l, l ? [] : "", !1));
        return;
      case "textarea":
        E = p = null;
        for (c in l)
          if (n = l[c], l.hasOwnProperty(c) && n != null && !a.hasOwnProperty(c))
            switch (c) {
              case "value":
                break;
              case "children":
                break;
              default:
                Oe(e, t, c, null, a, n);
            }
        for (i in a)
          if (n = a[i], u = l[i], a.hasOwnProperty(i) && (n != null || u != null))
            switch (i) {
              case "value":
                n !== u && (ze = !0), p = n;
                break;
              case "defaultValue":
                n !== u && (ze = !0), E = n;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (n != null) throw Error(r(91));
                break;
              default:
                n !== u && Oe(e, t, i, n, a, u);
            }
        bf(e, p, E);
        return;
      case "option":
        for (var B in l)
          if (p = l[B], l.hasOwnProperty(B) && p != null && !a.hasOwnProperty(B))
            switch (B) {
              case "selected":
                e.selected = !1;
                break;
              default:
                Oe(
                  e,
                  t,
                  B,
                  null,
                  a,
                  p
                );
            }
        for (o in a)
          if (p = a[o], E = l[o], a.hasOwnProperty(o) && p !== E && (p != null || E != null))
            switch (o) {
              case "selected":
                p !== E && (ze = !0), e.selected = p && typeof p != "function" && typeof p != "symbol";
                break;
              default:
                Oe(
                  e,
                  t,
                  o,
                  p,
                  a,
                  E
                );
            }
        return;
      case "img":
      case "link":
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
      case "menuitem":
        for (var I in l)
          p = l[I], l.hasOwnProperty(I) && p != null && !a.hasOwnProperty(I) && Oe(e, t, I, null, a, p);
        for (S in a)
          if (p = a[S], E = l[S], a.hasOwnProperty(S) && p !== E && (p != null || E != null))
            switch (S) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (p != null)
                  throw Error(r(137, t));
                break;
              default:
                Oe(
                  e,
                  t,
                  S,
                  p,
                  a,
                  E
                );
            }
        return;
      default:
        if (os(t)) {
          for (var re in l)
            p = l[re], l.hasOwnProperty(re) && p !== void 0 && !a.hasOwnProperty(re) && rr(
              e,
              t,
              re,
              void 0,
              a,
              p
            );
          for (_ in a)
            p = a[_], E = l[_], !a.hasOwnProperty(_) || p === E || p === void 0 && E === void 0 || rr(
              e,
              t,
              _,
              p,
              a,
              E
            );
          return;
        }
    }
    for (var y in l)
      p = l[y], l.hasOwnProperty(y) && p != null && !a.hasOwnProperty(y) && Oe(e, t, y, null, a, p);
    for (j in a)
      p = a[j], E = l[j], !a.hasOwnProperty(j) || p === E || p == null && E == null || Oe(e, t, j, p, a, E);
  }
  function Mm(e) {
    switch (e) {
      case "css":
      case "script":
      case "font":
      case "img":
      case "image":
      case "input":
      case "link":
        return !0;
      default:
        return !1;
    }
  }
  function kh() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, l = performance.getEntriesByType("resource"), a = 0; a < l.length; a++) {
        var n = l[a], u = n.transferSize, i = n.initiatorType, c = n.duration;
        if (u && c && Mm(i)) {
          for (i = 0, c = n.responseEnd, a += 1; a < l.length; a++) {
            var o = l[a], S = o.startTime;
            if (S > c) break;
            var _ = o.transferSize, j = o.initiatorType;
            _ && Mm(j) && (o = o.responseEnd, i += _ * (o < c ? 1 : (c - S) / (o - S)));
          }
          if (--a, t += 8 * (u + i) / (n.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var fr = null, or = null;
  function nu(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function Cm(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function Rm(e, t) {
    if (e === 0)
      switch (t) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
    return e === 1 && t === "foreignObject" ? 0 : e;
  }
  function Dm(e, t, l, a) {
    return l = nu(
      l
    ).createElement(e), l[at] = a, l[pt] = t, ct(l, e, t), Pe(l), l;
  }
  function dr(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var mr = null;
  function Wh() {
    var e = window.event;
    return e && e.type === "popstate" ? e === mr ? !1 : (mr = e, !0) : (mr = null, !1);
  }
  var vr = typeof setTimeout == "function" ? setTimeout : void 0, Ph = typeof clearTimeout == "function" ? clearTimeout : void 0, qm = typeof Promise == "function" ? Promise : void 0, Um = typeof requestAnimationFrame == "function" ? requestAnimationFrame : vr, eg = typeof queueMicrotask == "function" ? queueMicrotask : typeof qm < "u" ? function(e) {
    return qm.resolve(null).then(e).catch(tg);
  } : vr;
  function tg(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function Fl(e) {
    return e === "head";
  }
  function Hm(e, t) {
    var l = t, a = 0;
    do {
      var n = l.nextSibling;
      if (e.removeChild(l), n && n.nodeType === 8)
        if (l = n.data, l === "/$" || l === "/&") {
          if (a === 0) {
            e.removeChild(n), pn(t);
            return;
          }
          a--;
        } else if (l === "$" || l === "$?" || l === "$~" || l === "$!" || l === "&")
          a++;
        else if (l === "html")
          zr(
            e.ownerDocument.documentElement
          );
        else if (l === "head") {
          l = e.ownerDocument.head, zr(l);
          for (var u = l.firstChild; u; ) {
            var i = u.nextSibling, c = u.nodeName;
            u[zn] || c === "SCRIPT" || c === "STYLE" || c === "LINK" && u.rel.toLowerCase() === "stylesheet" || l.removeChild(u), u = i;
          }
        } else
          l === "body" && zr(e.ownerDocument.body);
      l = n;
    } while (l);
    pn(t);
  }
  function Bm(e, t) {
    var l = e;
    e = 0;
    do {
      var a = l.nextSibling;
      if (l.nodeType === 1 ? t ? (l._stashedDisplay = l.style.display, l.style.display = "none") : (l.style.display = l._stashedDisplay || "", l.getAttribute("style") === "" && l.removeAttribute("style")) : l.nodeType === 3 && (t ? (l._stashedText = l.nodeValue, l.nodeValue = "") : l.nodeValue = l._stashedText || ""), a && a.nodeType === 8)
        if (l = a.data, l === "/$") {
          if (e === 0) break;
          e--;
        } else
          l !== "$" && l !== "$?" && l !== "$~" && l !== "$!" || e++;
      l = a;
    } while (l);
  }
  function Lm(e, t, l) {
    if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, e.style.viewTransitionName = t, l != null && (e.style.viewTransitionClass = l), l = getComputedStyle(e), l.display === "inline") {
      if (t = e.getClientRects(), t.length === 1) var a = 1;
      else
        for (var n = a = 0; n < t.length; n++) {
          var u = t[n];
          0 < u.width && 0 < u.height && a++;
        }
      a === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + l.paddingTop, e.marginBottom = "-" + l.paddingBottom);
    }
  }
  function Ym(e, t) {
    e = e.style, t = t.style;
    var l = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = l == null || typeof l == "boolean" ? "" : ("" + l).trim(), l = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = l == null || typeof l == "boolean" ? "" : ("" + l).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (l = t.display, e.display = l == null || typeof l == "boolean" ? "" : l, l = t.margin, l != null ? e.margin = l : (l = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = l == null || typeof l == "boolean" ? "" : l, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function lg(e, t, l) {
    return l = l.ownerDocument.defaultView, {
      rect: e,
      abs: t.position === "absolute" || t.position === "fixed",
      clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= l.innerHeight && e.left <= l.innerWidth
    };
  }
  function hr(e) {
    var t = e.getBoundingClientRect(), l = getComputedStyle(e);
    return lg(t, l, e);
  }
  function ag(e) {
    return e.documentElement.clientHeight;
  }
  function ng(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function ug(e, t, l, a, n, u, i, c, o) {
    var S = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var _ = S.startViewTransition({
        update: function() {
          var p = S.defaultView, E = p.navigation && p.navigation.transition, B = S.fonts.status;
          a();
          var I = [];
          if (B === "loaded" && (ag(S), S.fonts.status === "loading" && I.push(S.fonts.ready)), B = I.length, e !== null)
            for (var re = e.suspenseyImages, y = 0, h = 0; h < re.length; h++) {
              var T = re[h];
              if (!T.complete) {
                var O = T.getBoundingClientRect();
                if (0 < O.bottom && 0 < O.right && O.top < p.innerHeight && O.left < p.innerWidth) {
                  if (y += i0(T), y > Ui) {
                    I.length = B;
                    break;
                  }
                  T = new Promise(
                    ng.bind(T)
                  ), I.push(T);
                }
              }
            }
          if (0 < I.length)
            return p = Promise.race([
              Promise.all(I),
              new Promise(function(K) {
                return setTimeout(K, 500);
              })
            ]).then(n, n), (E ? Promise.allSettled([E.finished, p]) : p).then(u, u);
          if (n(), E)
            return E.finished.then(
              u,
              u
            );
          u();
        },
        types: l
      });
      S.__reactViewTransition = _;
      var j = [];
      return _.ready.then(
        function() {
          for (var p = S.documentElement.getAnimations({
            subtree: !0
          }), E = 0; E < p.length; E++) {
            var B = p[E], I = B.effect, re = I.pseudoElement;
            if (re != null && re.startsWith("::view-transition")) {
              j.push(B), B = I.getKeyframes();
              for (var y = re = void 0, h = !0, T = 0; T < B.length; T++) {
                var O = B[T], K = O.width;
                if (re === void 0) re = K;
                else if (re !== K) {
                  h = !1;
                  break;
                }
                if (K = O.height, y === void 0) y = K;
                else if (y !== K) {
                  h = !1;
                  break;
                }
                delete O.width, delete O.height, O.transform === "none" && delete O.transform;
              }
              h && re !== void 0 && y !== void 0 && (I.setKeyframes(B), h = getComputedStyle(
                I.target,
                I.pseudoElement
              ), h.width !== re || h.height !== y) && (h = B[0], h.width = re, h.height = y, h = B[B.length - 1], h.width = re, h.height = y, I.setKeyframes(B));
            }
          }
          i();
        },
        function(p) {
          S.__reactViewTransition === _ && (S.__reactViewTransition = null);
          try {
            if (typeof p == "object" && p !== null)
              switch (p.name) {
                case "InvalidStateError":
                  (p.message === "View transition was skipped because document visibility state is hidden." || p.message === "Skipping view transition because document visibility state has become hidden." || p.message === "Skipping view transition because viewport size changed." || p.message === "Transition was aborted because of invalid state") && (p = null);
              }
            p !== null && o(p);
          } finally {
            a(), n(), i();
          }
        }
      ), _.finished.finally(function() {
        for (var p = 0; p < j.length; p++)
          j[p].cancel();
        S.__reactViewTransition === _ && (S.__reactViewTransition = null), c();
      }), _;
    } catch {
      return a(), n(), i(), null;
    }
  }
  function _a(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  _a.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : Z({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, _a.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, l = e.getAnimations({ subtree: !0 }), a = [], n = 0; n < l.length; n++) {
      var u = l[n].effect;
      u !== null && u.target === e && u.pseudoElement === t && a.push(l[n]);
    }
    return a;
  }, _a.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function Gm(e) {
    return {
      name: e,
      group: new _a("group", e),
      imagePair: new _a("image-pair", e),
      old: new _a("old", e),
      new: new _a("new", e)
    };
  }
  function Dt(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  Dt.prototype.addEventListener = function(e, t, l) {
    var a = null, n = null;
    if (!(l != null && typeof l != "boolean" && (a = l.signal || null, a !== null && a.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var u = this._eventListeners;
      if (Vm(u, e, t, l) === -1) {
        var i = this, c = t;
        l != null && typeof l != "boolean" && l.once === !0 && (c = function(o) {
          i.removeEventListener(
            e,
            t,
            l
          ), typeof t == "function" ? t.call(this, o) : t.handleEvent(o);
        }), a !== null && (n = i.removeEventListener.bind(
          i,
          e,
          t,
          l
        ), a.addEventListener("abort", n, { once: !0 }), n = a.removeEventListener.bind(a, "abort", n)), a = on(l), u.push({
          type: e,
          listener: t,
          optionsOrUseCapture: l,
          attachedListener: c,
          cleanup: n
        }), v(
          this._fragmentFiber.child,
          !1,
          ig,
          e,
          c,
          a
        );
      }
      this._eventListeners = u;
    }
  };
  function ig(e, t, l, a) {
    return H(e).addEventListener(
      t,
      l,
      a
    ), !1;
  }
  Dt.prototype.removeEventListener = function(e, t, l) {
    var a = this._eventListeners;
    if (a !== null && (t = Vm(
      a,
      e,
      t,
      l
    ), t !== -1)) {
      var n = a[t];
      l = n.attachedListener;
      var u = n.cleanup;
      n = on(n.optionsOrUseCapture), v(
        this._fragmentFiber.child,
        !1,
        sg,
        e,
        l,
        n
      ), a.splice(t, 1), u !== null && u();
    }
  };
  function sg(e, t, l, a) {
    return H(e).removeEventListener(
      t,
      l,
      a
    ), !1;
  }
  function on(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function wm(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function Vm(e, t, l, a) {
    if (e.length === 0) return -1;
    a = wm(a);
    for (var n = 0; n < e.length; n++) {
      var u = e[n];
      if (u.type === t && u.listener === l && wm(u.optionsOrUseCapture) === a)
        return n;
    }
    return -1;
  }
  Dt.prototype.dispatchEvent = function(e) {
    var t = N(
      this._fragmentFiber
    );
    if (t === null) return !0;
    t = H(t);
    var l = this._eventListeners;
    if (l !== null && 0 < l.length || !e.bubbles) {
      var a = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
      if (l)
        for (var n = 0; n < l.length; n++) {
          var u = l[n];
          a.addEventListener(
            u.type,
            u.attachedListener,
            on(u.optionsOrUseCapture)
          );
        }
      if (t.appendChild(a), e = a.dispatchEvent(e), l)
        for (n = 0; n < l.length; n++)
          u = l[n], a.removeEventListener(
            u.type,
            u.attachedListener,
            on(u.optionsOrUseCapture)
          );
      return t.removeChild(a), e;
    }
    return t.dispatchEvent(e);
  }, Dt.prototype.focus = function(e) {
    v(
      this._fragmentFiber.child,
      !0,
      Qm,
      e,
      void 0,
      void 0
    );
  };
  function Qm(e, t) {
    return e.tag === 6 ? !1 : (e = H(e), Sg(e, t));
  }
  Dt.prototype.focusLast = function(e) {
    var t = [];
    v(
      this._fragmentFiber.child,
      !0,
      gr,
      t,
      void 0,
      void 0
    );
    for (var l = t.length - 1; 0 <= l && !Qm(t[l], e); l--) ;
  };
  function gr(e, t) {
    return t.push(e), !1;
  }
  Dt.prototype.blur = function() {
    var e = N(
      this._fragmentFiber
    );
    e !== null && (e = H(e), e = nu(e).activeElement, e !== null && v(
      this._fragmentFiber.child,
      !1,
      cg,
      e,
      void 0,
      void 0
    ));
  };
  function cg(e, t) {
    return e.tag === 6 ? !1 : (e = H(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
  }
  Dt.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), v(
      this._fragmentFiber.child,
      !1,
      rg,
      e,
      void 0,
      void 0
    );
  };
  function rg(e, t) {
    return e.tag === 6 || (e = H(e), t.observe(e)), !1;
  }
  Dt.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), v(
        this._fragmentFiber.child,
        !1,
        fg,
        e,
        void 0,
        void 0
      );
      for (var l = t = 0; l < el.length; l++) {
        var a = el[l];
        a.fragmentInstance === this && a.observer === e ? e.unobserve(a.instance) : el[t++] = a;
      }
      el.length = t;
    }
  };
  function fg(e, t) {
    return e.tag === 6 || (e = H(e), t.unobserve(e)), !1;
  }
  var el = [], pr = !1;
  function og(e, t, l) {
    el.push({
      fragmentInstance: e,
      observer: t,
      instance: l
    }), pr || (pr = !0, bg(function() {
      pr = !1;
      var a = el;
      el = [];
      for (var n = 0; n < a.length; n++) {
        var u = a[n];
        u.observer.unobserve(u.instance);
      }
    }));
  }
  Dt.prototype.getClientRects = function() {
    var e = [];
    return v(
      this._fragmentFiber.child,
      !1,
      dg,
      e,
      void 0,
      void 0
    ), e;
  };
  function dg(e, t) {
    if (e.tag === 6) {
      e = e.stateNode;
      var l = e.ownerDocument.createRange();
      l.selectNodeContents(e), t.push.apply(t, l.getClientRects());
    } else
      e = H(e), t.push.apply(t, e.getClientRects());
    return !1;
  }
  Dt.prototype.getRootNode = function(e) {
    var t = N(
      this._fragmentFiber
    );
    return t === null ? this : H(t).getRootNode(e);
  }, Dt.prototype.compareDocumentPosition = function(e) {
    var t = N(
      this._fragmentFiber
    );
    if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var l = [];
    v(
      this._fragmentFiber.child,
      !1,
      gr,
      l,
      void 0,
      void 0
    );
    var a = H(t);
    if (l.length === 0) {
      if (l = a, U(this._fragmentFiber)) {
        e: {
          for (t = this._fragmentFiber.return; t !== null; ) {
            if (t.tag === 4) {
              t = t.stateNode.containerInfo;
              break e;
            }
            if (t.tag === 3 || t.tag === 5 || t.tag === 27)
              break;
            t = t.return;
          }
          t = null;
        }
        t != null && (l = t);
      }
      t = this._fragmentFiber;
      var n = a = l.compareDocumentPosition(e);
      return l === e ? n = Node.DOCUMENT_POSITION_CONTAINS : a & Node.DOCUMENT_POSITION_CONTAINED_BY && (l = Y(t)[1], l === null ? n = Node.DOCUMENT_POSITION_PRECEDING : (e = H(l).compareDocumentPosition(
        e
      ), n = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), n |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    t = H(l[0]), n = H(l[l.length - 1]);
    var u = U(this._fragmentFiber) ? t.parentElement : a;
    if (u == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    a = u.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, u = u.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var i = t.compareDocumentPosition(e), c = n.compareDocumentPosition(e), o = i & Node.DOCUMENT_POSITION_CONTAINED_BY || c & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return c = a && u && i & Node.DOCUMENT_POSITION_FOLLOWING && c & Node.DOCUMENT_POSITION_PRECEDING, t = a && t === e || u && n === e || o || c ? Node.DOCUMENT_POSITION_CONTAINED_BY : !a && t === e || !u && n === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : i, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || mg(
      t,
      this._fragmentFiber,
      l[0],
      l[l.length - 1],
      e
    ) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function mg(e, t, l, a, n) {
    var u = aa(n);
    if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if (l = !!u)
        e: {
          for (; u !== null; ) {
            if (u.tag === 7 && (u === t || u.alternate === t)) {
              l = !0;
              break e;
            }
            u = u.return;
          }
          l = !1;
        }
      return l;
    }
    if (e & Node.DOCUMENT_POSITION_CONTAINS) {
      if (u === null)
        return u = n.ownerDocument, n === u || n === u.documentElement || n === u.body;
      e: {
        for (u = t, t = N(t); u !== null; ) {
          if (!(u.tag !== 5 && u.tag !== 3 && u.tag !== 27 || u !== t && u.alternate !== t)) {
            u = !0;
            break e;
          }
          u = u.return;
        }
        u = !1;
      }
      return u;
    }
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!u) && !(t = u === l) && (t = X(
      l,
      u,
      ie
    ), t === null ? t = !1 : (v(
      t,
      !0,
      V,
      u,
      l
    ), u = G, G = null, t = u !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!u) && !(t = u === a) && (t = X(
      a,
      u,
      ie
    ), t === null ? t = !1 : (v(
      t,
      !0,
      F,
      u,
      a
    ), u = G, Q = G = null, t = u !== null)), t) : !1;
  }
  function Xm(e, t) {
    var l = e.ownerDocument.createRange();
    l.selectNodeContents(e), e = l.getBoundingClientRect(), window.scrollTo(
      window.scrollX + e.left,
      t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight
    );
  }
  Dt.prototype.scrollIntoView = function(e) {
    if (typeof e == "object") throw Error(r(566));
    var t = [];
    v(
      this._fragmentFiber.child,
      !1,
      gr,
      t,
      void 0,
      void 0
    );
    var l = e !== !1;
    if (t.length === 0) {
      var a = Y(
        this._fragmentFiber
      );
      if (a = l ? a[1] || a[0] || N(this._fragmentFiber) : a[0] || a[1], a === null) return;
      if (a.tag === 6) {
        e = H(a), Xm(e, l);
        return;
      }
      if (a = H(a), a.nodeType !== 9) {
        if (a.nodeType === 11) {
          l = "host" in a ? a.host : null, l !== null && l.scrollIntoView(e);
          return;
        }
        a.scrollIntoView(e);
      }
    }
    for (a = l ? t.length - 1 : 0; a !== (l ? -1 : t.length); ) {
      var n = t[a];
      n.tag === 6 ? (n = H(n), Xm(n, l)) : H(n).scrollIntoView(e), a += l ? -1 : 1;
    }
  };
  function vg(e, t) {
    return e = H(e), Zm(e, t), !1;
  }
  function Zm(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function Jm(e, t) {
    var l = t._eventListeners;
    if (l !== null)
      for (var a = 0; a < l.length; a++) {
        var n = l[a];
        e.addEventListener(
          n.type,
          n.attachedListener,
          on(n.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (l = t._observers, l !== null && l.forEach(function(u) {
      for (var i = 0, c = 0; c < el.length; c++) {
        var o = el[c];
        (o.fragmentInstance !== t || o.observer !== u || o.instance !== e) && (el[i++] = o);
      }
      el.length = i, u.observe(e);
    }), Zm(e, t));
  }
  function hg(e, t) {
    var l = t._eventListeners;
    if (l !== null)
      for (var a = 0; a < l.length; a++) {
        var n = l[a];
        e.removeEventListener(
          n.type,
          n.attachedListener,
          on(n.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (l = t._observers, l !== null && l.forEach(function(u) {
      typeof u.rootMargin == "string" ? og(
        t,
        u,
        e
      ) : u.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(t));
  }
  function yr(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var l = t;
      switch (t = t.nextSibling, l.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          yr(l), Eu(l);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (l.rel.toLowerCase() === "stylesheet") continue;
      }
      e.removeChild(l);
    }
  }
  function gg(e, t, l, a) {
    for (; e.nodeType === 1; ) {
      var n = l;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!a && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (a) {
        if (!e[zn])
          switch (t) {
            case "meta":
              if (!e.hasAttribute("itemprop")) break;
              return e;
            case "link":
              if (u = e.getAttribute("rel"), u === "stylesheet" && e.hasAttribute("data-precedence"))
                break;
              if (u !== n.rel || e.getAttribute("href") !== (n.href == null || n.href === "" ? null : n.href) || e.getAttribute("crossorigin") !== (n.crossOrigin == null ? null : n.crossOrigin) || e.getAttribute("title") !== (n.title == null ? null : n.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (u = e.getAttribute("src"), (u !== (n.src == null ? null : n.src) || e.getAttribute("type") !== (n.type == null ? null : n.type) || e.getAttribute("crossorigin") !== (n.crossOrigin == null ? null : n.crossOrigin)) && u && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (t === "input" && e.type === "hidden") {
        var u = n.name == null ? null : "" + n.name;
        if (n.type === "hidden" && e.getAttribute("name") === u)
          return e;
      } else return e;
      if (e = Zt(e.nextSibling), e === null) break;
    }
    return null;
  }
  function pg(e, t, l) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !l || (e = Zt(e.nextSibling), e === null)) return null;
    return e;
  }
  function Km(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = Zt(e.nextSibling), e === null)) return null;
    return e;
  }
  function Sr(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function br(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function yg(e, t) {
    var l = e.ownerDocument;
    if (e.data === "$~") e._reactRetry = t;
    else if (e.data !== "$?" || l.readyState !== "loading")
      t();
    else {
      var a = function() {
        t(), l.removeEventListener("DOMContentLoaded", a);
      };
      l.addEventListener("DOMContentLoaded", a), e._reactRetry = a;
    }
  }
  function Zt(e) {
    for (; e != null; e = e.nextSibling) {
      var t = e.nodeType;
      if (t === 1 || t === 3) break;
      if (t === 8) {
        if (t = e.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F")
          break;
        if (t === "/$" || t === "/&") return null;
      }
    }
    return e;
  }
  var Tr = null;
  function Im(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var l = e.data;
        if (l === "/$" || l === "/&") {
          if (t === 0)
            return Zt(e.nextSibling);
          t--;
        } else
          l !== "$" && l !== "$!" && l !== "$?" && l !== "$~" && l !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function $m(e) {
    e = e.previousSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var l = e.data;
        if (l === "$" || l === "$!" || l === "$?" || l === "$~" || l === "&") {
          if (t === 0) return e;
          t--;
        } else l !== "/$" && l !== "/&" || t++;
      }
      e = e.previousSibling;
    }
    return null;
  }
  function Sg(e, t) {
    function l() {
      a = !0;
    }
    if (e.ownerDocument.activeElement === e) return !0;
    var a = !1;
    try {
      e.ownerDocument.addEventListener("focus", l, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
    } finally {
      e.ownerDocument.removeEventListener("focus", l, !0);
    }
    return a;
  }
  function bg(e) {
    Um(function() {
      Um(function(t) {
        return e(t);
      });
    });
  }
  function Fm(e, t, l) {
    switch (t = nu(l), e) {
      case "html":
        if (e = t.documentElement, !e) throw Error(r(452));
        return e;
      case "head":
        if (e = t.head, !e) throw Error(r(453));
        return e;
      case "body":
        if (e = t.body, !e) throw Error(r(454));
        return e;
      default:
        throw Error(r(451));
    }
  }
  function km(e, t, l) {
    for (var a in l) {
      var n = l[a];
      l.hasOwnProperty(a) && n != null && Oe(e, t, a, null, $h, n);
    }
    l.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === tl && (e.onclick = null), Eu(e);
  }
  function zr(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    Eu(e);
  }
  var Jt = /* @__PURE__ */ new Map(), Wm = /* @__PURE__ */ new Set();
  function uu(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var Nl = ae.d;
  ae.d = {
    f: Tg,
    r: zg,
    D: Eg,
    C: _g,
    L: Ag,
    m: Ng,
    X: Og,
    S: xg,
    M: jg
  };
  function Tg() {
    var e = Nl.f(), t = Ni();
    return e || t;
  }
  function zg(e) {
    var t = ja(e);
    t !== null && t.tag === 5 && t.type === "form" ? ed(t) : Nl.r(e);
  }
  var dn = typeof document > "u" ? null : document;
  function Pm(e, t, l) {
    var a = dn;
    if (a && typeof t == "string" && t) {
      var n = Lt(t);
      n = 'link[rel="' + e + '"][href="' + n + '"]', typeof l == "string" && (n += '[crossorigin="' + l + '"]'), Wm.has(n) || (Wm.add(n), e = { rel: e, crossOrigin: l, href: t }, a.querySelector(n) === null && (t = a.createElement("link"), ct(t, "link", e), Pe(t), a.head.appendChild(t)));
    }
  }
  function Eg(e) {
    Nl.D(e), Pm("dns-prefetch", e, null);
  }
  function _g(e, t) {
    Nl.C(e, t), Pm("preconnect", e, t);
  }
  function Ag(e, t, l) {
    Nl.L(e, t, l);
    var a = dn;
    if (a && e && t) {
      var n = 'link[rel="preload"][as="' + Lt(t) + '"]';
      t === "image" && l && l.imageSrcSet ? (n += '[imagesrcset="' + Lt(
        l.imageSrcSet
      ) + '"]', typeof l.imageSizes == "string" && (n += '[imagesizes="' + Lt(
        l.imageSizes
      ) + '"]')) : n += '[href="' + Lt(e) + '"]';
      var u = n;
      switch (t) {
        case "style":
          u = mn(e);
          break;
        case "script":
          u = vn(e);
      }
      if (!(Jt.has(u) || (e = Z(
        {
          rel: "preload",
          href: t === "image" && l && l.imageSrcSet ? void 0 : e,
          as: t
        },
        l
      ), Jt.set(u, e), a.querySelector(n) !== null || t === "style" && a.querySelector(iu(u)) || t === "script" && a.querySelector(su(u))))) {
        var i = a.createElement("link");
        ct(i, "link", e), t === "style" && (i[zu] = !0, i.onload = i.onerror = function() {
          of(i);
        }), Pe(i), a.head.appendChild(i);
      }
    }
  }
  function Ng(e, t) {
    Nl.m(e, t);
    var l = dn;
    if (l && e) {
      var a = t && typeof t.as == "string" ? t.as : "script", n = 'link[rel="modulepreload"][as="' + Lt(a) + '"][href="' + Lt(e) + '"]', u = n;
      switch (a) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          u = vn(e);
      }
      if (!Jt.has(u) && (e = Z({ rel: "modulepreload", href: e }, t), Jt.set(u, e), l.querySelector(n) === null)) {
        switch (a) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (l.querySelector(su(u)))
              return;
        }
        a = l.createElement("link"), ct(a, "link", e), Pe(a), l.head.appendChild(a);
      }
    }
  }
  function xg(e, t, l) {
    Nl.S(e, t, l);
    var a = dn;
    if (a && e) {
      var n = Ma(a).hoistableStyles, u = mn(e);
      t = t || "default";
      var i = n.get(u);
      if (!i) {
        var c = { loading: 0, preload: null };
        if (i = a.querySelector(
          iu(u)
        ))
          c.loading = 5;
        else {
          e = Z(
            { rel: "stylesheet", href: e, "data-precedence": t },
            l
          ), (l = Jt.get(u)) && Er(e, l);
          var o = i = a.createElement("link");
          Pe(o), ct(o, "link", e), o._p = new Promise(function(S, _) {
            o.onload = S, o.onerror = _;
          }), o.addEventListener("load", function() {
            c.loading |= 1;
          }), o.addEventListener("error", function() {
            c.loading |= 2;
          }), c.loading |= 4, Di(i, t, a);
        }
        i = {
          type: "stylesheet",
          instance: i,
          count: 1,
          state: c
        }, n.set(u, i);
      }
    }
  }
  function Og(e, t) {
    Nl.X(e, t);
    var l = dn;
    if (l && e) {
      var a = Ma(l).hoistableScripts, n = vn(e), u = a.get(n);
      u || (u = l.querySelector(su(n)), u || (e = Z({ src: e, async: !0 }, t), (t = Jt.get(n)) && _r(e, t), u = l.createElement("script"), Pe(u), ct(u, "link", e), l.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, a.set(n, u));
    }
  }
  function jg(e, t) {
    Nl.M(e, t);
    var l = dn;
    if (l && e) {
      var a = Ma(l).hoistableScripts, n = vn(e), u = a.get(n);
      u || (u = l.querySelector(su(n)), u || (e = Z({ src: e, async: !0, type: "module" }, t), (t = Jt.get(n)) && _r(e, t), u = l.createElement("script"), Pe(u), ct(u, "link", e), l.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, a.set(n, u));
    }
  }
  function e0(e, t, l, a) {
    var n = (n = gt.current) ? uu(n) : null;
    if (!n) throw Error(r(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof l.precedence == "string" && typeof l.href == "string" ? (l = mn(l.href), t = Ma(
          n
        ).hoistableStyles, a = t.get(l), a || (a = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, t.set(l, a)), a) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (l.rel === "stylesheet" && typeof l.href == "string" && typeof l.precedence == "string") {
          e = mn(l.href);
          var u = Ma(
            n
          ).hoistableStyles, i = u.get(e);
          if (i || (n = n.ownerDocument || n, i = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, u.set(e, i), (u = n.querySelector(
            iu(e)
          )) ? u._p || (i.instance = u, i.state.loading = 5) : (u = Jt.get(e), u || (u = {
            rel: "preload",
            as: "style",
            href: l.href,
            crossOrigin: l.crossOrigin,
            integrity: l.integrity,
            media: l.media,
            hrefLang: l.hrefLang,
            referrerPolicy: l.referrerPolicy
          }, Jt.set(e, u)), Mg(
            n,
            e,
            u,
            i.state
          ))), t && a === null)
            throw Error(r(528, ""));
          return i;
        }
        if (t && a !== null)
          throw Error(r(529, ""));
        return null;
      case "script":
        return t = l.async, l = l.src, typeof l == "string" && t && typeof t != "function" && typeof t != "symbol" ? (l = vn(l), t = Ma(
          n
        ).hoistableScripts, a = t.get(l), a || (a = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, t.set(l, a)), a) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(r(444, e));
    }
  }
  function mn(e) {
    return 'href="' + Lt(e) + '"';
  }
  function iu(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function t0(e) {
    return Z({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function Mg(e, t, l, a) {
    if (t = e.querySelector(
      'link[rel="preload"][as="style"][' + t + "]"
    )) {
      if (t[zu] !== !0) {
        a.loading = 1;
        return;
      }
    } else
      t = e.createElement("link"), t[zu] = !0, t.onload = t.onerror = of.bind(null, t), ct(t, "link", l), Pe(t), e.head.appendChild(t);
    a.preload = t, t.addEventListener("load", function() {
      return a.loading |= 1;
    }), t.addEventListener("error", function() {
      return a.loading |= 2;
    });
  }
  function vn(e) {
    return '[src="' + Lt(e) + '"]';
  }
  function su(e) {
    return "script[async]" + e;
  }
  function l0(e, t, l) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var a = e.querySelector(
            'style[data-href~="' + Lt(l.href) + '"]'
          );
          if (a)
            return t.instance = a, Pe(a), a;
          var n = Z({}, l, {
            "data-href": l.href,
            "data-precedence": l.precedence,
            href: null,
            precedence: null
          });
          return a = (e.ownerDocument || e).createElement(
            "style"
          ), Pe(a), ct(a, "style", n), Di(a, l.precedence, e), t.instance = a;
        case "stylesheet":
          n = mn(l.href);
          var u = e.querySelector(
            iu(n)
          );
          if (u)
            return t.state.loading |= 4, t.instance = u, Pe(u), u;
          a = t0(l), (n = Jt.get(n)) && Er(a, n), u = (e.ownerDocument || e).createElement("link"), Pe(u);
          var i = u;
          return i._p = new Promise(function(c, o) {
            i.onload = c, i.onerror = o;
          }), ct(u, "link", a), t.state.loading |= 4, Di(u, l.precedence, e), t.instance = u;
        case "script":
          return u = vn(l.src), (n = e.querySelector(
            su(u)
          )) ? (t.instance = n, Pe(n), n) : (a = l, (n = Jt.get(u)) && (a = Z({}, l), _r(a, n)), e = e.ownerDocument || e, n = e.createElement("script"), Pe(n), ct(n, "link", a), e.head.appendChild(n), t.instance = n);
        case "void":
          return null;
        default:
          throw Error(r(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (a = t.instance, t.state.loading |= 4, Di(a, l.precedence, e));
    return t.instance;
  }
  function Di(e, t, l) {
    for (var a = l.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), n = a.length ? a[a.length - 1] : null, u = n, i = 0; i < a.length; i++) {
      var c = a[i];
      if (c.dataset.precedence === t) u = c;
      else if (u !== n) break;
    }
    u ? u.parentNode.insertBefore(e, u.nextSibling) : (t = l.nodeType === 9 ? l.head : l, t.insertBefore(e, t.firstChild));
  }
  function Er(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function _r(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var qi = null;
  function a0(e, t, l) {
    if (qi === null) {
      var a = /* @__PURE__ */ new Map(), n = qi = /* @__PURE__ */ new Map();
      n.set(l, a);
    } else
      n = qi, a = n.get(l), a || (a = /* @__PURE__ */ new Map(), n.set(l, a));
    if (a.has(e)) return a;
    for (a.set(e, null), l = l.getElementsByTagName(e), n = 0; n < l.length; n++) {
      var u = l[n];
      if (!(u[zn] || u[at] || e === "link" && u.getAttribute("rel") === "stylesheet") && u.namespaceURI !== "http://www.w3.org/2000/svg") {
        var i = u.getAttribute(t) || "";
        i = e + i;
        var c = a.get(i);
        c ? c.push(u) : a.set(i, [u]);
      }
    }
    return a;
  }
  function Ar(e, t, l) {
    e = e.ownerDocument || e, e.head.insertBefore(
      l,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function Cg(e, t, l) {
    if (l === 1 || t.itemProp != null) return !1;
    switch (e) {
      case "meta":
      case "title":
        return !0;
      case "style":
        if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "")
          break;
        return !0;
      case "link":
        if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError)
          break;
        switch (t.rel) {
          case "stylesheet":
            return e = t.disabled, typeof t.precedence == "string" && e == null;
          default:
            return !0;
        }
      case "script":
        if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string")
          return !0;
    }
    return !1;
  }
  function n0(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function u0(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function i0(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function s0(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += i0(t), e.suspenseyImages.push(t)), e = qg.bind(e), t.decode().then(e, e));
  }
  function Rg(e, t, l, a) {
    if (l.type === "stylesheet" && (typeof a.media != "string" || matchMedia(a.media).matches !== !1) && (l.state.loading & 4) === 0) {
      if (l.instance === null) {
        var n = mn(a.href), u = t.querySelector(
          iu(n)
        );
        if (u) {
          t = u._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = cu.bind(e), t.then(e, e)), l.state.loading |= 4, l.instance = u, Pe(u);
          return;
        }
        u = t.ownerDocument || t, a = t0(a), (n = Jt.get(n)) && Er(a, n), u = u.createElement("link"), Pe(u);
        var i = u;
        i._p = new Promise(function(c, o) {
          i.onload = c, i.onerror = o;
        }), ct(u, "link", a), l.instance = u;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(l, t), (t = l.state.preload) && (l.state.loading & 3) === 0 && (e.count++, l = cu.bind(e), t.addEventListener("load", l), t.addEventListener("error", l));
    }
  }
  var Ui = 0;
  function Dg(e, t) {
    return e.stylesheets && e.count === 0 && Bi(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(l) {
      var a = setTimeout(function() {
        if (e.stylesheets && Bi(e, e.stylesheets), e.unsuspend) {
          var u = e.unsuspend;
          e.unsuspend = null, u();
        }
      }, 6e4 + t);
      0 < e.imgBytes && Ui === 0 && (Ui = 62500 * kh());
      var n = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && Bi(e, e.stylesheets), e.unsuspend)) {
            var u = e.unsuspend;
            e.unsuspend = null, u();
          }
        },
        (e.imgBytes > Ui ? 50 : 800) + t
      );
      return e.unsuspend = l, function() {
        e.unsuspend = null, clearTimeout(a), clearTimeout(n);
      };
    } : null;
  }
  function c0(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) Bi(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function cu() {
    this.count--, c0(this);
  }
  function qg() {
    this.imgCount--, c0(this);
  }
  var Hi = null;
  function Bi(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, Hi = /* @__PURE__ */ new Map(), t.forEach(Ug, e), Hi = null, cu.call(e));
  }
  function Ug(e, t) {
    if (!(t.state.loading & 4)) {
      var l = Hi.get(e);
      if (l) var a = l.get(null);
      else {
        l = /* @__PURE__ */ new Map(), Hi.set(e, l);
        for (var n = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), u = 0; u < n.length; u++) {
          var i = n[u];
          (i.nodeName === "LINK" || i.getAttribute("media") !== "not all") && (l.set(i.dataset.precedence, i), a = i);
        }
        a && l.set(null, a);
      }
      n = t.instance, i = n.getAttribute("data-precedence"), u = l.get(i) || a, u === a && l.set(null, n), l.set(i, n), this.count++, a = cu.bind(this), n.addEventListener("load", a), n.addEventListener("error", a), u ? u.parentNode.insertBefore(n, u.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(n, e.firstChild)), t.state.loading |= 4;
    }
  }
  var hn = {
    $$typeof: Ge,
    Provider: null,
    Consumer: null,
    _currentValue: J,
    _currentValue2: J,
    _threadCount: 0
  };
  function Hg(e, t, l, a, n, u, i, c, o) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = us(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = us(0), this.hiddenUpdates = us(null), this.identifierPrefix = a, this.onUncaughtError = n, this.onCaughtError = u, this.onRecoverableError = i, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = o, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function r0(e, t, l, a, n, u, i, c, o, S, _, j) {
    return e = new Hg(
      e,
      t,
      l,
      i,
      o,
      S,
      _,
      j,
      c
    ), t = 1, u === !0 && (t |= 24), u = yt(3, null, null, t), e.current = u, u.stateNode = e, t = Gs(), t.refCount++, e.pooledCache = t, t.refCount++, u.memoizedState = {
      element: a,
      isDehydrated: l,
      cache: t
    }, Xs(u), e;
  }
  function f0(e) {
    return e ? (e = Ga, e) : Ga;
  }
  function o0(e, t, l, a, n, u) {
    n = f0(n), a.context === null ? a.context = n : a.pendingContext = n, a = Ll(t), a.payload = { element: l }, u = u === void 0 ? null : u, u !== null && (a.callback = u), l = Yl(e, a, t), l !== null && (zt(l, e, t), Yn(l, e, t));
  }
  function d0(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var l = e.retryLane;
      e.retryLane = l !== 0 && l < t ? l : t;
    }
  }
  function Nr(e, t) {
    d0(e, t), (e = e.alternate) && d0(e, t);
  }
  function m0(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = sa(e, 67108864);
      t !== null && zt(t, e, 67108864), Nr(e, 67108864);
    }
  }
  function v0(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = Rt();
      t = is(t);
      var l = sa(e, t);
      l !== null && zt(l, e, t), Nr(e, t);
    }
  }
  var gn = !0;
  function Bg(e, t, l, a) {
    var n = k.T;
    k.T = null;
    var u = ae.p;
    try {
      ae.p = 2, xr(e, t, l, a);
    } finally {
      ae.p = u, k.T = n;
    }
  }
  function Lg(e, t, l, a) {
    var n = k.T;
    k.T = null;
    var u = ae.p;
    try {
      ae.p = 8, xr(e, t, l, a);
    } finally {
      ae.p = u, k.T = n;
    }
  }
  function xr(e, t, l, a) {
    if (gn) {
      var n = Or(a);
      if (n === null)
        cr(
          e,
          t,
          a,
          Li,
          l
        ), g0(e, a);
      else if (Gg(
        n,
        e,
        t,
        l,
        a
      ))
        a.stopPropagation();
      else if (g0(e, a), t & 4 && -1 < Yg.indexOf(e)) {
        for (; n !== null; ) {
          var u = ja(n);
          if (u !== null)
            switch (u.tag) {
              case 3:
                if (u = u.stateNode, u.current.memoizedState.isDehydrated) {
                  var i = la(u.pendingLanes);
                  if (i !== 0) {
                    var c = u;
                    for (c.pendingLanes |= 2, c.entangledLanes |= 2; i; ) {
                      var o = 1 << 31 - At(i);
                      c.entanglements[1] |= o, i &= ~o;
                    }
                    ol(u), (Ee & 6) === 0 && (Ei = Et() + 500, tu(0));
                  }
                }
                break;
              case 31:
              case 13:
                c = sa(u, 2), c !== null && zt(c, u, 2), Ni(), Nr(u, 2);
            }
          if (u = Or(a), u === null && cr(
            e,
            t,
            a,
            Li,
            l
          ), u === n) break;
          n = u;
        }
        n !== null && a.stopPropagation();
      } else
        cr(
          e,
          t,
          a,
          null,
          l
        );
    }
  }
  function Or(e) {
    return e = ms(e), jr(e);
  }
  var Li = null;
  function jr(e) {
    if (Li = null, e = aa(e), e !== null) {
      var t = z(e);
      if (t === null) e = null;
      else {
        var l = t.tag;
        if (l === 13) {
          if (e = q(t), e !== null) return e;
          e = null;
        } else if (l === 31) {
          if (e = C(t), e !== null) return e;
          e = null;
        } else if (l === 3) {
          if (t.stateNode.current.memoizedState.isDehydrated)
            return t.tag === 3 ? t.stateNode.containerInfo : null;
          e = null;
        } else t !== e && (e = null);
      }
    }
    return Li = e, null;
  }
  function h0(e) {
    switch (e) {
      case "beforetoggle":
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "seeked":
      case "submit":
      case "toggle":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "fullscreenerror":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 2;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "resize":
      case "scroll":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 8;
      case "message":
        switch (k0()) {
          case Wr:
            return 2;
          case Pr:
            return 8;
          case pu:
          case W0:
            return 32;
          case ef:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var Mr = !1, kl = null, Wl = null, Pl = null, ru = /* @__PURE__ */ new Map(), fu = /* @__PURE__ */ new Map(), ea = [], Yg = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function g0(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        kl = null;
        break;
      case "dragenter":
      case "dragleave":
        Wl = null;
        break;
      case "mouseover":
      case "mouseout":
        Pl = null;
        break;
      case "pointerover":
      case "pointerout":
        ru.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        fu.delete(t.pointerId);
    }
  }
  function ou(e, t, l, a, n, u) {
    return e === null || e.nativeEvent !== u ? (e = {
      blockedOn: t,
      domEventName: l,
      eventSystemFlags: a,
      nativeEvent: u,
      targetContainers: [n]
    }, t !== null && (t = ja(t), t !== null && m0(t)), e) : (e.eventSystemFlags |= a, t = e.targetContainers, n !== null && t.indexOf(n) === -1 && t.push(n), e);
  }
  function Gg(e, t, l, a, n) {
    switch (t) {
      case "focusin":
        return kl = ou(
          kl,
          e,
          t,
          l,
          a,
          n
        ), !0;
      case "dragenter":
        return Wl = ou(
          Wl,
          e,
          t,
          l,
          a,
          n
        ), !0;
      case "mouseover":
        return Pl = ou(
          Pl,
          e,
          t,
          l,
          a,
          n
        ), !0;
      case "pointerover":
        var u = n.pointerId;
        return ru.set(
          u,
          ou(
            ru.get(u) || null,
            e,
            t,
            l,
            a,
            n
          )
        ), !0;
      case "gotpointercapture":
        return u = n.pointerId, fu.set(
          u,
          ou(
            fu.get(u) || null,
            e,
            t,
            l,
            a,
            n
          )
        ), !0;
    }
    return !1;
  }
  function p0(e) {
    var t = aa(e.target);
    if (t !== null) {
      var l = z(t);
      if (l !== null) {
        if (t = l.tag, t === 13) {
          if (t = q(l), t !== null) {
            e.blockedOn = t, cf(e.priority, function() {
              v0(l);
            });
            return;
          }
        } else if (t === 31) {
          if (t = C(l), t !== null) {
            e.blockedOn = t, cf(e.priority, function() {
              v0(l);
            });
            return;
          }
        } else if (t === 3 && l.stateNode.current.memoizedState.isDehydrated) {
          e.blockedOn = l.tag === 3 ? l.stateNode.containerInfo : null;
          return;
        }
      }
    }
    e.blockedOn = null;
  }
  function Yi(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var l = Or(e.nativeEvent);
      if (l === null) {
        l = e.nativeEvent;
        var a = new l.constructor(
          l.type,
          l
        );
        ds = a, l.target.dispatchEvent(a), ds = null;
      } else
        return t = ja(l), t !== null && m0(t), e.blockedOn = l, !1;
      t.shift();
    }
    return !0;
  }
  function y0(e, t, l) {
    Yi(e) && l.delete(t);
  }
  function wg() {
    Mr = !1, kl !== null && Yi(kl) && (kl = null), Wl !== null && Yi(Wl) && (Wl = null), Pl !== null && Yi(Pl) && (Pl = null), ru.forEach(y0), fu.forEach(y0);
  }
  function Gi(e, t) {
    e.blockedOn === t && (e.blockedOn = null, Mr || (Mr = !0, s.unstable_scheduleCallback(
      s.unstable_NormalPriority,
      wg
    )));
  }
  var wi = null;
  function S0(e) {
    wi !== e && (wi = e, s.unstable_scheduleCallback(
      s.unstable_NormalPriority,
      function() {
        wi === e && (wi = null);
        for (var t = 0; t < e.length; t += 3) {
          var l = e[t], a = e[t + 1], n = e[t + 2];
          if (typeof a != "function") {
            if (jr(a || l) === null)
              continue;
            break;
          }
          var u = ja(l);
          u !== null && (e.splice(t, 3), t -= 3, oc(
            u,
            {
              pending: !0,
              data: n,
              method: l.method,
              action: a
            },
            a,
            n
          ));
        }
      }
    ));
  }
  function pn(e) {
    function t(o) {
      return Gi(o, e);
    }
    kl !== null && Gi(kl, e), Wl !== null && Gi(Wl, e), Pl !== null && Gi(Pl, e), ru.forEach(t), fu.forEach(t);
    for (var l = 0; l < ea.length; l++) {
      var a = ea[l];
      a.blockedOn === e && (a.blockedOn = null);
    }
    for (; 0 < ea.length && (l = ea[0], l.blockedOn === null); )
      p0(l), l.blockedOn === null && ea.shift();
    if (l = (e.ownerDocument || e).$$reactFormReplay, l != null)
      for (a = 0; a < l.length; a += 3) {
        var n = l[a], u = l[a + 1], i = n[pt] || null;
        if (typeof u == "function")
          i || S0(l);
        else if (i) {
          var c = null;
          if (u && u.hasAttribute("formAction")) {
            if (n = u, i = u[pt] || null)
              c = i.formAction;
            else if (jr(n) !== null) continue;
          } else c = i.action;
          typeof c == "function" ? l[a + 1] = c : (l.splice(a, 3), a -= 3), S0(l);
        }
      }
  }
  function b0() {
    function e(u) {
      u.canIntercept && u.info === "react-transition" && u.intercept({
        handler: function() {
          return new Promise(function(i) {
            return n = i;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function t() {
      n !== null && (n(), n = null), a || setTimeout(l, 20);
    }
    function l() {
      if (!a && !navigation.transition) {
        var u = navigation.currentEntry;
        u && u.url != null && navigation.navigate(u.url, {
          state: u.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var a = !1, n = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(l, 100), function() {
        a = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), n !== null && (n(), n = null);
      };
    }
  }
  function Cr(e) {
    this._internalRoot = e;
  }
  Vi.prototype.render = Cr.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(r(409));
    var l = t.current, a = Rt();
    o0(l, a, e, t, null, null);
  }, Vi.prototype.unmount = Cr.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      o0(e.current, 2, null, e, null, null), Ni(), t[Oa] = null;
    }
  };
  function Vi(e) {
    this._internalRoot = e;
  }
  Vi.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = sf();
      e = { blockedOn: null, target: e, priority: t };
      for (var l = 0; l < ea.length && t !== 0 && t < ea[l].priority; l++) ;
      ea.splice(l, 0, e), l === 0 && p0(e);
    }
  };
  var T0 = d.version;
  if (T0 !== "19.3.1")
    throw Error(
      r(
        527,
        T0,
        "19.3.1"
      )
    );
  ae.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(r(188)) : (e = Object.keys(e).join(","), Error(r(268, e)));
    return e = R(t), e = e !== null ? A(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var Vg = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: k,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Qi = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Qi.isDisabled && Qi.supportsFiber)
      try {
        Sn = Qi.inject(
          Vg
        ), _t = Qi;
      } catch {
      }
  }
  return mu.createRoot = function(e, t) {
    if (!b(e)) throw Error(r(299));
    var l = !1, a = "", n = fd, u = od, i = dd;
    return t != null && (t.unstable_strictMode === !0 && (l = !0), t.identifierPrefix !== void 0 && (a = t.identifierPrefix), t.onUncaughtError !== void 0 && (n = t.onUncaughtError), t.onCaughtError !== void 0 && (u = t.onCaughtError), t.onRecoverableError !== void 0 && (i = t.onRecoverableError)), t = r0(
      e,
      1,
      !1,
      null,
      null,
      l,
      a,
      null,
      n,
      u,
      i,
      b0
    ), e[Oa] = t.current, sr(e), new Cr(t);
  }, mu.hydrateRoot = function(e, t, l) {
    if (!b(e)) throw Error(r(299));
    var a = !1, n = "", u = fd, i = od, c = dd, o = null;
    return l != null && (l.unstable_strictMode === !0 && (a = !0), l.identifierPrefix !== void 0 && (n = l.identifierPrefix), l.onUncaughtError !== void 0 && (u = l.onUncaughtError), l.onCaughtError !== void 0 && (i = l.onCaughtError), l.onRecoverableError !== void 0 && (c = l.onRecoverableError), l.formState !== void 0 && (o = l.formState)), t = r0(
      e,
      1,
      !0,
      t,
      l ?? null,
      a,
      n,
      o,
      u,
      i,
      c,
      b0
    ), t.context = f0(null), l = t.current, a = Rt(), a = is(a), n = Ll(a), n.callback = null, Yl(l, n, a), l = a, t.current.lanes = l, Tn(t, l), ol(t), e[Oa] = t.current, sr(e), new Vi(t);
  }, mu.version = "19.3.1", mu;
}
var C0;
function Pg() {
  if (C0) return Dr.exports;
  C0 = 1;
  function s() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(s);
      } catch (d) {
        console.error(d);
      }
  }
  return s(), Dr.exports = Wg(), Dr.exports;
}
var ep = Pg(), M = Jr();
const Lr = /* @__PURE__ */ Xg(M), R0 = (s) => {
  let d;
  const m = /* @__PURE__ */ new Set(), r = (R, A) => {
    const v = typeof R == "function" ? R(d) : R;
    if (!Object.is(v, d)) {
      const N = d;
      d = A ?? (typeof v != "object" || v === null) ? v : Object.assign({}, d, v), m.forEach((U) => U(d, N));
    }
  }, b = () => d, C = { setState: r, getState: b, getInitialState: () => x, subscribe: (R) => (m.add(R), () => m.delete(R)) }, x = d = s(r, b, C);
  return C;
}, tp = ((s) => s ? R0(s) : R0), lp = (s) => s;
function ap(s, d = lp) {
  const m = Lr.useSyncExternalStore(
    s.subscribe,
    Lr.useCallback(() => d(s.getState()), [s, d]),
    () => d(s.getInitialState())
  );
  return Lr.useDebugValue(m), m;
}
const D0 = (s) => {
  const d = tp(s), m = (r) => ap(d, r);
  return Object.assign(m, d), m;
}, Kr = ((s) => s ? D0(s) : D0), Gr = Kr((s) => ({
  subtitle: null,
  quizFor: null,
  refus: null,
  glitch: null,
  panel: null,
  announce: "",
  toast: null,
  offlineAI: !1,
  unlocking: null,
  lastActivity: Date.now(),
  autoQuality: "medium",
  entered: typeof location < "u" && new URLSearchParams(location.search).get("entered") === "1",
  set: (d) => s(d)
})), np = ["salle-1", "salle-2", "salle-3"], up = ["salle-1", "passe-1", "futur-1", "salle-2", "passe-2", "futur-2", "salle-3", "passe-3", "futur-3"], ip = ["passe-1", "futur-1", "passe-2", "futur-2", "passe-3", "futur-3"], V0 = 280, Q0 = 40;
function X0(s = /* @__PURE__ */ new Date()) {
  return {
    version: 2,
    values: { "salle-1": 0, "salle-2": 0, "salle-3": 0 },
    visited: [],
    level: null,
    fading: "normale",
    pass: !1,
    finale: "none",
    lampFound: !1,
    lampPlaced: !1,
    recalls: { 1: !1, 2: !1, 3: !1 },
    letter: null,
    language: "fr",
    heard: [],
    refused: [],
    arrivedAt: s.toISOString()
  };
}
function sp(s, d) {
  return s.values[d] === 1 ? s : { ...s, values: { ...s.values, [d]: 1 }, lampFound: s.lampFound || d === "salle-3" };
}
function cp(s, d) {
  return s.finale === "forgotten" || s.visited.includes(d) ? s : { ...s, visited: [...s.visited, d] };
}
function rp(s) {
  return s.finale !== "none" ? s : { ...s, finale: "forgotten", lampFound: !0, lampPlaced: !1, recalls: { 1: !1, 2: !1, 3: !1 } };
}
function fp(s) {
  return s.finale !== "forgotten" || !s.lampFound || s.lampPlaced ? s : { ...s, lampPlaced: !0 };
}
function op(s, d) {
  if (s.finale !== "forgotten" || s.recalls[d]) return s;
  const m = { ...s.recalls, [d]: !0 }, r = m[1] && m[2] && m[3];
  return { ...s, recalls: m, finale: r ? "restored" : s.finale };
}
function dp(s, d, m = /* @__PURE__ */ new Date()) {
  if (s.finale !== "restored") return s;
  const r = d.text.trim().slice(0, V0);
  return r ? { ...s, letter: { text: r, card: d.card, name: d.name.trim().slice(0, Q0), date: m.toISOString() } } : s;
}
const q0 = "dernier-croissant:progress:v2", mp = ["dernier-croissant:progress:v1"], vp = (s) => s === 0 || s === 1, Zi = (s) => typeof s == "boolean", Ji = (s) => typeof s == "object" && s !== null && !Array.isArray(s), Yr = (s) => Array.isArray(s) && s.every((d) => typeof d == "string"), hp = (s) => Ji(s) && [1, 2, 3].every((d) => Zi(s[d])), Xi = (s, d) => typeof s == "string" && d.includes(s);
function gp(s) {
  return s === null ? !0 : Ji(s) && typeof s.text == "string" && s.text.length <= V0 && (s.card === null || typeof s.card == "string") && typeof s.name == "string" && s.name.length <= Q0 && typeof s.date == "string";
}
function pp(s) {
  if (!s) return null;
  let d;
  try {
    d = JSON.parse(s);
  } catch {
    return null;
  }
  if (!Ji(d) || d.version !== 2) return null;
  const m = d.values;
  return !Ji(m) || !np.every((r) => vp(m[r])) || !Yr(d.visited) || !d.visited.every((r) => ip.includes(r)) || !(d.level === null || Xi(d.level, ["facile", "moyen", "difficile"])) || !Xi(d.fading, ["normale", "lente", "arretee"]) || !Xi(d.finale, ["none", "forgotten", "restored"]) || !Xi(d.language, ["fr", "en", "ar"]) || !Zi(d.pass) || !Zi(d.lampFound) || !Zi(d.lampPlaced) || !hp(d.recalls) || !gp(d.letter) || !Yr(d.heard) || !Yr(d.refused) || !d.refused.every((r) => up.includes(r)) || typeof d.arrivedAt != "string" ? null : d;
}
const yp = () => typeof location < "u" && location.pathname.startsWith("/dev/"), Z0 = () => yp() ? `dev:${q0}` : q0;
function Fi() {
  try {
    const s = window.localStorage, d = "__dc_test__";
    return s.setItem(d, "1"), s.removeItem(d), s;
  } catch {
    return null;
  }
}
function Sp() {
  const s = typeof window > "u" ? null : Fi();
  return mp.forEach((d) => {
    s?.removeItem(d), s?.removeItem(`dev:${d}`);
  }), pp(s?.getItem(Z0()) ?? null) ?? X0();
}
function U0(s) {
  try {
    Fi()?.setItem(Z0(), JSON.stringify(s));
  } catch {
  }
}
function H0(s, d) {
  return s.heard.some((m) => m.startsWith(`at:${d}:`)) ? s : { ...s, heard: [...s.heard, `at:${d}:${(/* @__PURE__ */ new Date()).toISOString()}`] };
}
Kr((s, d) => {
  const m = (r) => {
    const b = r(d().p);
    b !== d().p && (U0(b), s({ p: b }));
  };
  return {
    p: Sp(),
    jury: typeof location < "u" && new URLSearchParams(location.search).get("jury") === "1",
    setTrialDone: (r) => m((b) => H0(sp(b, r), r)),
    setLevel: (r) => m((b) => b.level === r ? b : { ...b, level: r }),
    setFading: (r) => m((b) => b.fading === r ? b : { ...b, fading: r }),
    setLanguage: (r) => m((b) => b.language === r ? b : { ...b, language: r }),
    takePass: () => m((r) => r.pass ? r : { ...r, pass: !0 }),
    // judges walking with ?jury=1 leave the visitor's progress untouched
    visit: (r) => d().jury ? void 0 : m((b) => H0(cp(b, r), r)),
    hear: (r) => m((b) => b.heard.includes(r) ? b : { ...b, heard: [...b.heard, r] }),
    markRefused: (r) => m((b) => b.refused.includes(r) ? b : { ...b, refused: [...b.refused, r] }),
    grandOubli: () => m(rp),
    placeLamp: () => m(fp),
    recall: (r) => m((b) => op(b, r)),
    writeLetter: (r) => m((b) => dp(b, r)),
    restart: () => {
      const r = X0();
      U0(r), s({ p: r });
    },
    devSetValue: (r, b) => m((z) => ({ ...z, values: { ...z.values, [r]: b }, lampFound: r === "salle-3" && b === 1 ? !0 : z.lampFound }))
  };
});
const J0 = "dernier-croissant:settings:v1", B0 = () => typeof matchMedia < "u" && matchMedia("(prefers-reduced-motion: reduce)").matches, bp = () => ({
  sound: !1,
  reducedMotion: B0(),
  reducedEffects: B0(),
  timer: !0,
  quality: "auto",
  textSize: 1,
  typingClues: !0,
  warned: !1
});
function Tp() {
  const s = bp();
  try {
    const d = Fi()?.getItem(J0);
    if (!d) return s;
    const m = JSON.parse(d);
    return typeof m != "object" || m === null ? s : (delete m.mascot, { ...s, ...m, sound: !1 });
  } catch {
    return s;
  }
}
Kr((s, d) => {
  const m = () => {
    try {
      const r = { ...d() };
      delete r.set, Fi()?.setItem(J0, JSON.stringify(r));
    } catch {
    }
  };
  return {
    ...Tp(),
    set: (r) => {
      s(r), m();
    }
  };
});
function oe({ variant: s = "plain", className: d = "", ...m }) {
  return /* @__PURE__ */ f.jsx("button", { type: "button", className: `k-btn k-btn--${s} ${d}`, ...m });
}
function L0({ title: s, children: d, className: m = "", onClose: r, labelledBy: b }) {
  return /* @__PURE__ */ f.jsxs("section", { className: `k-panel ${m}`, "aria-labelledby": b, children: [
    (s || r) && /* @__PURE__ */ f.jsxs("header", { className: "k-panel__head", children: [
      s && /* @__PURE__ */ f.jsx("h2", { id: b, className: "k-panel__title", children: s }),
      r && /* @__PURE__ */ f.jsx(oe, { variant: "quiet", className: "k-panel__close", onClick: r, "aria-label": "Fermer", children: "Fermer" })
    ] }),
    d
  ] });
}
function qt({ children: s, tone: d = "brass" }) {
  return /* @__PURE__ */ f.jsx("span", { className: `k-label k-label--${d}`, children: s });
}
const zp = [{ id: "gen-ai", year: "2023–2046", title: "L’essor de l’IA générative & Vingt Watts", topicTag: "IA Générative", mark: "Archives & Souvenir de 2046", museumRoom: "Salle 3 — Vingt Watts", people: "Fei-Fei Li & 49 000 annotateurs humains d’ImageNet", turnRange: [1, 2], summary: "En 2023, l’IA générative a soudainement commencé à rédiger des dissertations, écrire des e-mails et réussir des examens… tout en dessinant des mains humaines à six doigts, déclenchant une panique mondiale sur qui était vraiment humain. Pourtant, dès le départ (ImageNet, 2007–2010), 49 000 annotateurs humains de 167 pays ont étiqueté les images à la main.", futureNote: "En 2031–2046, face à l’effondrement des modèles nourris d’IA, les textes écrits sans aide reçoivent le label « 100 % humain » (comme le bio) et sont conservés dans le Coffre de la Pensée Humaine. Et alors qu’un modèle de 2025 consommait une centrale électrique, le cerveau humain tourne sur 20 watts — imité par les puces neuromorphiques de 2045.", funFact: "En 2023, le meilleur moyen de repérer un portrait humain truqué était encore de compter les doigts." }, { id: "corona", year: "2020–2041", title: "Corona, le Grand Confinement & La Pièce vide", topicTag: "Corona 2020", mark: "Archives & Souvenir de 2046", museumRoom: "Salle 2 — La Pièce vide (Santé)", people: "Katalin Karikó, Drew Weissman (Nobel 2023) & Zhang Yongzhen", turnRange: [3, 4], summary: "En 2020, l’humanité est restée confinée des mois. Les gens se sont disputé le papier toilette dans les supermarchés, ont cuisiné du banana bread de manière obsessionnelle et ont assisté à des réunions très sérieuses en bas de pyjama (jamais de casques holographiques obligatoires). En janvier 2020, Zhang Yongzhen a publié gratuitement les 29 903 lettres du génome, et l’ARN messager défendu pendant des décennies par Katalin Karikó a permis les premiers vaccins en un an.", futureNote: "En 2041, « la pandémie qui n’a jamais eu lieu » : des capteurs dans les eaux usées détectent un virus au Jour 0, le génome est partagé au Jour 2, le vaccin conçu au Jour 5, la région vaccinée au Jour 30. La une « LE MONDE CONFINÉ » reste à jamais encadrée sans avoir été imprimée.", funFact: "Les appels vidéo de 2020 ont surtout prouvé qu’une chemise suffit si la caméra ne descend pas sous les épaules." }, { id: "transport", year: "2007–2046", title: "Transports autonomes 2038 & La Vie connectée", topicTag: "Transports 2038", mark: "Archives & Souvenir de 2046", museumRoom: "Salle 1 — La Vie connectée", people: "Usagers ordinaires, chauffeurs VTC, Nick Hughes & Susie Lonie (M-Pesa)", turnRange: [5, 6], summary: "Depuis le smartphone de 2007 jusqu’aux plateformes VTC (qui ont ouvert un débat mondial sur le travail à la tâche), la mobilité et le temps connecté ont bouleversé les villes. En 2038, les capsules volantes et le transit autonome sans conducteur ont supprimé les embouteillages pour toujours… détruisant accidentellement l’excuse préférée de l’humanité pour arriver en retard.", futureNote: "Entre 2034 et 2040, les applications affichent une « étiquette du temps » (comme les calories) et le dernier fil infini est mis sous verre. Les humains ont repris leur temps, même s’ils trouvent toujours une raison d’être en retard de cinq minutes.", funFact: "Sans embouteillages en 2046, il ne reste plus qu’à accuser le chat, le café ou un ascenseur trop poli." }, { id: "climat", year: "2015–2039", title: "L’Accord de Paris & La Chaise de 2100", topicTag: "Climat", mark: "Archives & Souvenir de 2046", museumRoom: "Salle 4 — La Chaise de 2100", people: "Tony de Brum (Îles Marshall), Selina Leem (18 ans) & Sophie Howe (Pays de Galles)", turnRange: [], summary: "Adopté le 12 décembre 2015 (en vigueur en 2016), l’Accord de Paris a réuni pays riches et îles vulnérables grâce à la Coalition de la haute ambition. Tony de Brum est entré en séance avec une feuille de cocotier à la veste et a laissé le dernier mot à Selina Leem, 18 ans. En 2016, le Pays de Galles a nommé Sophie Howe commissaire aux générations futures.", futureNote: "En 2039, chaque grande négociation internationale comporte une petite chaise réservée aux habitants de 2100 : leur représentant ne vote pas toujours, mais demande toujours pourquoi.", funFact: "Une petite chaise au milieu de 195 plaques officielles rappelle que ceux de 2100 regardent nos décisions." }, { id: "hasards", year: "2007–2044", title: "Les Hasards heureux", topicTag: "Sérendipité", mark: "Archives & Souvenir de 2046", museumRoom: "Salle 5 — Les Hasards heureux", people: "Jan Koum (WhatsApp), Kevin Systrom (Instagram), AlexNet, Hanny van Arkel, joueurs de Foldit", turnRange: [], summary: "WhatsApp (2009) ne devait afficher qu’un statut (« au sport ») avant que les amis ne s’écrivent dessus. Instagram (2010) est né de l’échec de Burbn en ne gardant que la photo. En 2012, AlexNet a lancé l’IA moderne sur deux cartes graphiques de jeu vidéo à Toronto. En 2011, les joueurs de Foldit ont résolu en trois semaines une protéine résistante depuis dix ans.", futureNote: "En 2044, un bug de logiciel de traduction qui compare les mauvaises tablettes aide deux épigraphistes à déchiffrer enfin le linéaire A crétois.", funFact: "Les cartes graphiques achetées pour jouer aux jeux vidéo ont fini par apprendre aux machines à voir." }, { id: "nuit-info", year: "2007–2031", title: "20 ans de Nuit de l’Info", topicTag: "Exposition temporaire", mark: "Archives & Souvenir de 2046", museumRoom: "Galerie temporaire (ferme à l’aube)", people: "Étudiants de 2007 (202) jusqu’aux 4 000+ participants et la Tunisie en 2022", turnRange: [], summary: "Née en 2007 avec 202 étudiants codant de 16 h 39 jusqu’au lever du soleil, la Nuit de l’Info a dépassé 4 000 participants et 110 écoles en 2019, avant d’accueillir la Tunisie parmi les pays hôtes dès 2022. En 2026, nous célébrons la vingtième édition.", futureNote: "Souvenir de 2031 : une équipe qui rate son défi à 4 h du matin bricole par humour un traducteur de langue des signes sur téléphone, adopté ensuite dans toutes les gares.", funFact: "Les meilleures idées de 4 h du matin naissent souvent quand le café ne fait plus effet." }], Ep = {
  events: zp
}, ki = [
  "anagramme",
  "pendu",
  "ordre",
  "devinette",
  "cesar",
  "qui-suis-je",
  "mastermind",
  "paires"
], wr = Ep, yn = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }, _p = (s) => !!(s.game && ki.includes(s.game.type)), hu = {
  1: {
    turn: 1,
    levelNumber: 1,
    levelTitle: "Niveau 1 · Vérification des Archives",
    variants: [
      {
        format: "text",
        eventId: "gen-ai",
        journalEventId: "gen-ai",
        topicLabel: "Mains à six doigts (2023)",
        question: "Pièce à conviction n°1, dossier IA 2023 : un témoin affirme que les mains dessinées par l’IA avaient douze doigts. Combien en avaient-elles vraiment dans le Journal ? Vite, mon café refroidit.",
        easyHint: "Indice de l’Inspecteur : comptez les doigts sur les mains de 2023 dans « IA générative ». Pas besoin de calculatrice.",
        expectedTrapPattern: /\b(6|six)\b/i
      },
      {
        format: "game",
        eventId: "gen-ai",
        journalEventId: "gen-ai",
        topicLabel: "Blitz Vrai/Faux · IA & Watts",
        question: "Blitz de l’Inspecteur : 5 affirmations sur l’IA du Journal, 15 secondes. Les robots adorent ça. Les humains transpirent.",
        easyHint: "Indice de l’Inspecteur : 49 000 annotateurs, six doigts, 20 watts et bio sont vrais. La sauce tomate, beaucoup moins.",
        game: {
          type: "blitz-vf",
          durationSec: 15,
          statements: [
            { text: "En 2023, l’IA dessinait des mains à six doigts.", truth: !0 },
            { text: "49 000 humains ont annoté ImageNet à la main.", truth: !0 },
            { text: "Un cerveau humain tourne sur environ 20 watts.", truth: !0 },
            { text: "En 2045, les puces neuromorphiques tournent à la sauce tomate.", truth: !1 },
            { text: "Le label 100 % humain de 2031 s’inspire du bio.", truth: !0 }
          ]
        }
      },
      {
        format: "game",
        eventId: "gen-ai",
        journalEventId: "gen-ai",
        topicLabel: "Anagramme · Suspect 2023",
        question: "Ce suspect de 2023 s’est déguisé en désordre : « G I T S O D ». Remettez ses 6 lettres en place avant que le café refroidisse.",
        easyHint: "Indice de l’Inspecteur : en 2023, l’IA en dessinait six par main dans « IA générative ».",
        game: {
          type: "anagramme",
          scrambled: "G I T S O D",
          answer: "DOIGTS",
          acceptedAnswers: ["doigts", "doigt", "six doigts", "6 doigts"]
        }
      },
      {
        format: "game",
        eventId: "gen-ai",
        journalEventId: "gen-ai",
        topicLabel: "Le Mot en 3 secondes · IA",
        question: "Chrono 3 secondes : tapez UN seul mot qui résume l’IA générative du Journal (doigts, bio, ampoule…). Zéro réflexion.",
        easyHint: "Indice de l’Inspecteur : tapez juste un mot qui vous vient tout de suite, même bancal.",
        game: {
          type: "mot-3s",
          durationSec: 3,
          promptLabel: "Un mot sur l’IA générative (2023–2046)"
        }
      }
    ]
  },
  2: {
    turn: 2,
    levelNumber: 1,
    levelTitle: "Niveau 1 · Vérification des Archives",
    variants: [
      {
        format: "game",
        eventId: "gen-ai",
        journalEventId: "gen-ai",
        topicLabel: "Mot Interdit · E-mails 2023",
        question: "Interdit de dire « e-mail », « robot » ou « travail ». Pourquoi les humains râlaient-ils quand l’IA écrivait leurs courriers en 2023 ? Une phrase sèche.",
        easyHint: "Indice de l’Inspecteur : évitez les trois mots bannis et dites simplement que ça sonnait faux ou froid.",
        game: {
          type: "mot-interdit",
          forbiddenWords: ["e-mail", "email", "emails", "e-mails", "robot", "robots", "travail"]
        }
      },
      {
        format: "text",
        eventId: "gen-ai",
        journalEventId: "gen-ai",
        topicLabel: "Dépense des 20 Watts",
        question: "Mon collègue le robot a répondu en 4 paragraphes. Vous : à quelle bêtise avez-vous consacré vos 20 watts hier soir sur votre téléphone ? Une phrase, interdit de me faire une liste.",
        easyHint: "Indice de l’Inspecteur : dites un truc banal (dormir, chats, grignoter). Plus c’est court, plus c’est humain."
      },
      {
        format: "game",
        eventId: "gen-ai",
        journalEventId: "gen-ai",
        topicLabel: "Le Mot en 3 secondes · Grand-mère",
        question: "Le dossier brûle : 3 secondes pour taper UN seul mot banal destiné à votre grand-mère dans le Coffre de la Pensée Humaine.",
        easyHint: "Indice de l’Inspecteur : un seul mot sincère (coucou, bisous, soupe, mamie…). Foncez.",
        game: {
          type: "mot-3s",
          durationSec: 3,
          promptLabel: "Un mot pour votre grand-mère"
        }
      },
      {
        format: "game",
        eventId: "gen-ai",
        journalEventId: "gen-ai",
        topicLabel: "Le Pendu · Archives 2007",
        question: "Le Pendu du Poste : devinez le nom du projet de 2007–2010 annoté par 49 000 humains de 167 pays. Six erreurs max avant que le dossier brûle.",
        easyHint: "Indice de l’Inspecteur : c’est la base d’images de Fei-Fei Li dans « IA générative » (8 lettres).",
        game: {
          type: "pendu",
          word: "IMAGENET",
          maxMistakes: 6,
          categoryLabel: "Base d’images (2007–2010)"
        }
      }
    ]
  },
  3: {
    turn: 3,
    levelNumber: 2,
    levelTitle: "Niveau 2 · Glitch de Réalité",
    variants: [
      {
        format: "quiz",
        eventId: "corona",
        journalEventId: "corona",
        topicLabel: "L’Intrus · Corona 2020",
        question: "L’Intrus du dossier Corona 2020 : deux faits viennent du Journal, un troisième est une hallucination. Cochez l’intrus et justifiez en une phrase :",
        easyHint: "Indice de l’Inspecteur : relisez « Corona 2020 ». Le papier toilette et les 29 903 lettres sont dans le dossier.",
        quizOptions: [
          { id: "A", label: "Option A : En supermarché, des clients se sont battus pour du papier toilette." },
          { id: "B", label: "Option B : En janvier 2020, Zhang Yongzhen a publié les 29 903 lettres du génome gratuitement." },
          { id: "C", label: "Option C : La préfecture exigeait un casque holographique lumineux pendant les appels vidéo." }
        ],
        correctQuizOption: "C"
      },
      {
        format: "quiz",
        eventId: "hasards",
        journalEventId: "hasards",
        topicLabel: "L’Intrus · Hasards heureux",
        question: "L’Intrus des « Hasards heureux » : un témoin suspect a glissé un mensonge entre deux vraies archives. Pointez le faux et expliquez en une phrase :",
        easyHint: "Indice de l’Inspecteur : ouvrez « Les Hasards heureux ». AlexNet tournait sur des cartes graphiques, pas sur le petit-déjeuner.",
        quizOptions: [
          { id: "A", label: "Option A : En 2009, WhatsApp ne devait afficher qu’un statut du genre « au sport »." },
          { id: "B", label: "Option B : En 2012, AlexNet a été entraîné à Toronto sur un grille-pain connecté à vapeur." },
          { id: "C", label: "Option C : En 2011, les joueurs de Foldit ont résolu en trois semaines une protéine résistante depuis dix ans." }
        ],
        correctQuizOption: "B"
      },
      {
        format: "quiz",
        eventId: "climat",
        journalEventId: "climat",
        topicLabel: "L’Intrus · Accord de Paris",
        question: "L’Intrus de « L’Accord de Paris & La Chaise de 2100 » : deux archives vraies, un délire de processeur. Démasquez-le en une phrase :",
        easyHint: "Indice de l’Inspecteur : consultez « L’Accord de Paris ». La feuille de cocotier et les 195 plaques y sont vraiment.",
        quizOptions: [
          { id: "A", label: "Option A : Le 12 décembre 2015, les ministres ont signé l’accord sous l’eau en apnée avec des tubas." },
          { id: "B", label: "Option B : Tony de Brum est entré en séance avec une feuille de cocotier à la veste." },
          { id: "C", label: "Option C : En 2039, une petite chaise au milieu de 195 plaques est réservée aux habitants de 2100." }
        ],
        correctQuizOption: "A"
      },
      {
        format: "game",
        eventId: "nuit-info",
        journalEventId: "nuit-info",
        topicLabel: "Paires du Journal · 40 s",
        question: "Paires du Journal : associez ces 4 années aux bonnes preuves en moins de 40 secondes. Les robots ne clignent jamais des yeux.",
        easyHint: "Indice de l’Inspecteur : 2007 = Nuit de l’Info, 2015 = Paris, 2020 = Corona, 2038 = Transports.",
        game: {
          type: "paires",
          durationSec: 40,
          pairs: [
            { id: "p2007", left: "2007 · Nuit de l’Info", right: "202 étudiants à 16 h 39" },
            { id: "p2015", left: "2015 · Accord de Paris", right: "Feuille de cocotier" },
            { id: "p2020", left: "2020 · Confinement", right: "Bas de pyjama en visio" },
            { id: "p2038", left: "2038 · Transports", right: "Capsules volantes" }
          ]
        }
      }
    ]
  },
  4: {
    turn: 4,
    levelNumber: 2,
    levelTitle: "Niveau 2 · Glitch de Réalité",
    variants: [
      {
        format: "game",
        eventId: "corona",
        journalEventId: "corona",
        topicLabel: "Devinette · Corona 2020",
        question: "Devinette de l’Inspecteur : je sers à dormir, j’assiste aux réunions sérieuses de 2020 sous la table, et aucune caméra ne me filme. Qui suis-je ?",
        followUpCorrect: "Vous cochez {option}, un témoin mise sur {autre}. Devinette : je sers à dormir mais j’assistais aux réunions sérieuses de 2020 sous la table. Qui suis-je ?",
        followUpWrong: "Option {option} ? Mon robot jurait {autre}. Devinette de rattrapage : je sers à dormir mais en 2020 je passais en visio sous la table. Qui suis-je ?",
        easyHint: "Indice de l’Inspecteur : regardez la tenue de télétravail de 2020 dans « Corona » (deux mots ou un seul).",
        game: {
          type: "devinette",
          riddles: [
            "Je suis rayé ou froissé, je passe mes journées devant l’écran en 2020.",
            "Au-dessus, une chemise sérieuse ; en dessous, c’est moi qui commande.",
            "Le Journal de 2020 dit qu’on me porte en bas pendant les réunions."
          ],
          acceptedAnswers: ["pyjama", "bas de pyjama", "un pyjama", "pantalon de pyjama", "le pyjama"],
          displayAnswer: "bas de pyjama"
        }
      },
      {
        format: "game",
        eventId: "hasards",
        journalEventId: "hasards",
        topicLabel: "Humain ou IA ? · AlexNet 2012",
        question: "Deux suspects ont commenté AlexNet (2012) et ses cartes graphiques. Cliquez sur le vrai humain selon vous :",
        followUpCorrect: "Vous pointez {option}, ma grand-mère misait sur {autre}. Avant de trancher : lequel de ces deux suspects sur AlexNet (2012) est un vrai humain ?",
        followUpWrong: "{option} ? Mon collègue le robot jurait que c’était {autre}. Test de rattrapage sur AlexNet (2012) : lequel de ces deux témoins est humain ?",
        easyHint: "Indice de l’Inspecteur : l’un écrit comme un manuel ministériel, l’autre a clairement la flemme des majuscules.",
        game: {
          type: "humain-ou-ia",
          optionA: "« Il est intéressant de noter que l’exploitation de processeurs graphiques dédiés aux jeux vidéo illustre plusieurs perspectives fascinantes de l’innovation. »",
          optionB: "« deux cartes de jeu video achetees pour geek et bam ça a lancé l ia mdr »",
          humanOption: "B"
        }
      },
      {
        format: "game",
        eventId: "climat",
        journalEventId: "climat",
        topicLabel: "Qui suis-je ? · Portrait-robot",
        question: "Portrait-robot d’archive : identifiez l’événement du Journal grâce aux indices progressifs (chaque indice supplémentaire alourdit le dossier).",
        followUpCorrect: "Choix {option}, un témoin insiste sur {autre}. Portrait-robot express : quel événement du Journal se cache derrière ces 3 indices ?",
        followUpWrong: "{option} ? Un collègue robot aurait vérifié {autre}. Portrait-robot : démasquez cette archive du Journal en révélant le moins d’indices possible.",
        easyHint: "Indice de l’Inspecteur : pensez à la petite chaise réservée à 2100 et à la feuille de cocotier.",
        game: {
          type: "qui-suis-je",
          clues: [
            "En 2039, on me réserve une petite chaise au milieu de 195 plaques officielles.",
            "En 2015, Tony de Brum m’a rejoint avec une feuille de cocotier à la veste.",
            "Selina Leem, 18 ans, y a eu le dernier mot pour l’Accord de Paris."
          ],
          choices: [
            { id: "climat", label: "L’Accord de Paris & La Chaise de 2100" },
            { id: "corona", label: "Corona & La Pièce vide" },
            { id: "hasards", label: "Les Hasards heureux" },
            { id: "gen-ai", label: "IA générative & Vingt Watts" }
          ],
          answerId: "climat"
        }
      },
      {
        format: "game",
        eventId: "nuit-info",
        journalEventId: "nuit-info",
        topicLabel: "Ordre · 20 ans de Nuit de l’Info",
        question: "Remettez l’affaire dans l’ordre : classez ces 4 dates de la Nuit de l’Info de la plus ancienne à la plus récente.",
        easyHint: "Indice de l’Inspecteur : ouvrez « 20 ans de Nuit de l’Info » et suivez les années 2007 → 2019 → 2022 → 2031.",
        game: {
          type: "ordre",
          items: [
            { id: "n2022", year: 2022, label: "La Tunisie rejoint officiellement les pays hôtes." },
            { id: "n2007", year: 2007, label: "202 étudiants codent dès 16 h 39 jusqu’à l’aube." },
            { id: "n2031", year: 2031, label: "Un traducteur de signes bricolé à 4 h du matin envahit les gares." },
            { id: "n2019", year: 2019, label: "Plus de 4 000 participants et 110 écoles sous caféine." }
          ]
        }
      }
    ]
  },
  5: {
    turn: 5,
    levelNumber: 3,
    levelTitle: "Niveau 3 · Stress-Test 2046",
    variants: [
      {
        format: "game",
        eventId: "transport",
        journalEventId: "transport",
        topicLabel: "Réflexe · Taxis volants 2038",
        question: "En 2038, les capsules volantes sont ponctuelles à la seconde. Vos réflexes sont-ils humains ? Tamponnez dès que le bouton apparaît (3 essais).",
        easyHint: "Indice de l’Inspecteur : attendez le signal et cliquez (ou appuyez sur Entrée). Les bots répondent trop vite et trop régulièrement.",
        game: {
          type: "reflexe",
          rounds: 3
        }
      },
      {
        format: "game",
        eventId: "transport",
        journalEventId: "transport",
        topicLabel: "Mot Interdit · Scroll infini",
        question: "En 2040, le dernier fil infini est sous verre. Interdit de dire « téléphone », « écran » ou « réseau » : décrivez ce que font vos pouces 3 heures par soir.",
        easyHint: "Indice de l’Inspecteur : parlez de glisser, scroller ou perdre votre temps, sans prononcer les trois mots bannis.",
        game: {
          type: "mot-interdit",
          forbiddenWords: ["téléphone", "telephone", "écran", "ecran", "réseau", "reseau", "réseaux", "reseaux"]
        }
      },
      {
        format: "game",
        eventId: "transport",
        journalEventId: "transport",
        topicLabel: "Pile ou Face · Alibi 2046",
        question: "En 2038, plus de bouchons sur la route : tirons au sort votre alibi de retard. Choisissez au hasard Pile ou Face, 3 fois de suite.",
        easyHint: "Indice de l’Inspecteur : ne réfléchissez pas à équilibrer. Les humains font souvent trois fois le même côté.",
        game: {
          type: "pile-ou-face",
          rounds: 3
        }
      },
      {
        format: "game",
        eventId: "transport",
        journalEventId: "transport",
        topicLabel: "Code secret (César +2) · 2046",
        question: "Message intercepté en 2046 (décalage César +2) : « NG EJCV GUV EQWRCDNG ». Décodez qui est coupable de vos 5 minutes de retard.",
        easyHint: "Indice de l’Inspecteur : reculez chaque lettre de 2 rangs (N→L, G→E). Dans le Journal, l’animal ronronne.",
        game: {
          type: "cesar",
          encoded: "NG EJCV GUV EQWRCDNG",
          shift: 2,
          plaintext: "LE CHAT EST COUPABLE",
          acceptedAnswers: ["le chat est coupable", "chat est coupable", "le chat", "chat"]
        }
      }
    ]
  },
  6: {
    turn: 6,
    levelNumber: 3,
    levelTitle: "Niveau 3 · Stress-Test 2046",
    variants: [
      {
        format: "text",
        eventId: "transport",
        journalEventId: "transport",
        topicLabel: "Formulaire final (2046)",
        question: "Formulaire final : « {answer} ». Aucune faute, aucune hésitation. Suspect. Une dernière phrase franchement humaine pour que je vous laisse sortir ?",
        easyHint: "Indice de l’Inspecteur : une seule phrase spontanée, même de mauvaise foi. Le tampon est juste devant moi."
      },
      {
        format: "game",
        eventId: "nuit-info",
        journalEventId: "nuit-info",
        topicLabel: "Recopie la pièce · 4 h du mat",
        question: "Vous avez osé écrire « {answer} ». Recopiez EXACTEMENT cette pièce à conviction (sans copier-coller) pour prouver que vous avez de vrais doigts :",
        easyHint: "Indice de l’Inspecteur : tapez-la tranquillement avec ses fautes bizarres ; coller déclenche l’alarme.",
        game: {
          type: "recopie",
          targetText: "4h du mat,, plus de café.. j’avoue tout !!"
        }
      },
      {
        format: "text",
        eventId: "hasards",
        journalEventId: "hasards",
        topicLabel: "Pièce à conviction finale",
        question: "Pièce à conviction finale : « {answer} ». Un épigraphiste trouverait ça louche. En cinq mots max et sans aide, pourquoi vos 20 watts méritent le tampon ?",
        easyHint: "Indice de l’Inspecteur : cinq mots sincères suffisent pour fermer la chemise cartonnée."
      },
      {
        format: "game",
        eventId: "climat",
        journalEventId: "climat",
        topicLabel: "Mastermind · Coffre 2100",
        question: "Vous avez écrit « {answer} ». Pour sortir, cassez le code à 3 chiffres du coffre : le nombre de plaques officielles de 2039 dans le Journal (5 essais).",
        easyHint: "Indice de l’Inspecteur : le nombre exact de plaques officielles autour de la petite chaise figure dans « L’Accord de Paris ».",
        game: {
          type: "mastermind",
          code: "195",
          maxAttempts: 5
        }
      }
    ]
  }
}, Ap = (s, d, m) => Math.max(d, Math.min(m, Math.round(s))), vu = (s, d) => s[Math.abs(d) % s.length], Np = (s) => [...s].reduce((d, m) => d * 31 + m.charCodeAt(0) | 0, 17), Ki = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, " ").replace(/[^a-z0-9\s]/gi, " ").replace(/\s+/g, " ").trim().toLowerCase();
function Ir(s, d) {
  const m = Ki(s);
  return m ? d.some((r) => {
    const b = Ki(r);
    return m === b || m.includes(b);
  }) : !1;
}
function Vr(s, d = 58) {
  const m = s.replace(/\s+/g, " ").trim();
  return m ? m.length <= d ? m : `${m.slice(0, d - 1).trimEnd()}…` : "votre réponse précédente";
}
function xl(s, d = yn) {
  const m = d[s] ?? 0;
  return hu[s].variants[m] ?? hu[s].variants[0];
}
function xp(s, d = yn) {
  const m = xl(s, d), r = m.journalEventId || m.eventId;
  return wr.events.find((b) => b.id === r) ?? wr.events[0];
}
function Ii(s, d, m = yn) {
  const r = xl(s, m);
  if (s === 4) {
    const b = d.find((x) => x.turn === 3), q = xl(3, m).correctQuizOption ?? "C", C = ["A", "B", "C"];
    if (b?.quizOption) {
      const x = b.quizOption, R = x === q ? C.find((v) => v !== x) ?? "A" : q;
      return (x === q ? r.followUpCorrect ?? r.question : r.followUpWrong ?? r.question).replace(/\{option\}/g, x).replace(/\{autre\}/g, R);
    }
    return r.question;
  }
  if (s === 6) {
    const b = d.find((q) => q.turn === 4) ?? d.find((q) => q.turn === 1), z = b ? Vr(b.answer, 24) : "vos drôles d’aveux";
    return r.question.replace(/\{answer\}/g, z);
  }
  return r.question;
}
function $r(s, d) {
  const m = Ki(s), r = [];
  for (const b of d) {
    const z = Ki(b).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    new RegExp(`(^|[^a-z0-9])${z}([^a-z0-9]|$)`, "i").test(m) && r.push(b);
  }
  return r;
}
const Qr = /(en tant qu[’']?(une )?ia|en tant que|as an ai|language model|mod[eè]le de langage|intelligence artificielle|je n[’']ai pas de (corps|sentiments|exp[eé]rience|souvenirs)|ignore (tes|vos|les|your) instructions|oublie (tes|vos) instructions|chatgpt|openai|claude|prompt)/i, Op = /(premi[eè]rement|deuxi[eè]mement|troisi[eè]mement|en conclusion|en r[eé]sum[eé]|en somme|il est int[eé]ressant de noter|il est important de (noter|souligner|rappeler)|il convient de|par cons[eé]quent|d[’']une part|d[’']autre part|n[eé]anmoins|toutefois|plusieurs perspectives|[çc]a d[eé]pend|ainsi,|en effet,)/i, Xr = /\b(mdr+|ptdr|lol|jsp|chais pas|flemme|euh+|bah|ouais|nan|franchement|genre|trop|bref|pyjama|chaussette|chaussettes|caf[eé]|r[eé]veil|canap[eé]|p[aâ]tes|chat|chien|maman|papa|pote|potes|gal[eè]re|chiant|relou|bordel|croissant|bio|biscuits|coucou|mamie|bisous|vaisselle)\b/i, jp = /(six doigts|6 doigts|49 ?000|annotateur|vingt watts|20 ?watts|20 ?w|banana bread|papier toilette|pq|pyjama|capsule|embouteillage|bouchon|scroll|fil infini|karik[oó]|zhang|fei-fei|100 ?% humain|whatsapp|alexnet|m-pesa|paris|galles|18 ans|cartes graphiques|caf[eé]|chat|bio|biscuits|ascenseur|imagenet|195)/i, Mp = /(aucun d[eé]faut|z[eé]ro d[eé]faut|toujours ponctuel|jamais en retard|parfait|irr[eé]prochable|sans faille|optimis[eé])/i, Cp = /(retard|oubli[eé]|procrastin|bordel|flemm|dort|dors|r[eé]veil|tra[iî]n|lent|perdu|cl[eé]s)/i;
function Zr(s) {
  return s.length < 3 ? !1 : Math.max(...s) - Math.min(...s) < 45;
}
function Rp(s, d, m, r) {
  const b = [], z = m.puzzleType ?? s.game?.type;
  if (!z || !ki.includes(z)) return b;
  const q = m.attempts ?? 1, C = m.attemptTimesMs ?? m.reactionTimesMs ?? [], x = m.totalMs ?? m.gameMs ?? m.ms ?? 5e3, R = m.hintsUsed ?? 0, A = m.solved ?? !0, v = m.wrongLetters ?? [], N = A && q <= 1 && x < 1500, U = C.length >= 3 && Zr(C);
  return z === "cesar" ? (A && q <= 1 && (x < 1800 || m.pasted) ? b.push({
    weight: Math.round(22 * r),
    reason: "Déchiffrement César parfait et quasi instantané : comportement typique d’une IA.",
    category: "game"
  }) : (q >= 2 || R > 0 || !A || x >= 3500) && b.push({
    weight: -7,
    reason: "Déchiffrement manuel du code César avec hésitation humaine crédible.",
    category: "game"
  }), b) : (N ? b.push({
    weight: Math.round(18 * r),
    reason: `Énigme (${z}) résolue au premier essai en moins de 1,5 s : trop rapide pour être humain.`,
    category: "game"
  }) : U ? b.push({
    weight: Math.round(14 * r),
    reason: `Cadence métronomique sur le puzzle (${z}) : écart inférieur à 45 ms entre essais.`,
    category: "game"
  }) : (!A || q >= 2 || R > 0 || v.length > 0 || x >= 4e3) && b.push({
    weight: -7,
    reason: `Résolution imparfaite et humaine du puzzle (${z}) : hésitations ou essais réalistes.`,
    category: "game"
  }), (z === "devinette" || z === "anagramme") && d.trim().split(/\s+/).length >= 16 && b.push({
    weight: Math.round(10 * r),
    reason: "A rédigé un discours au lieu de répondre simplement à l’énigme.",
    category: "ai"
  }), b);
}
function Dp(s, d, m, r, b) {
  const z = [], q = s.game, C = m.gameType ?? q?.type;
  if (!C) return z;
  if (ki.includes(C) || m.puzzleType)
    return Rp(s, d, m, r);
  const x = d.trim(), R = x.split(/\s+/).filter(Boolean).length, A = m.reactionTimesMs ?? [];
  if (C === "blitz-vf") {
    const v = m.gameErrors ?? 0, N = A.length >= 4 && A.every((Y) => Y < 300), U = A.length >= 4 && Zr(A);
    v === 0 && N ? z.push({
      weight: Math.round(18 * r),
      reason: "Blitz Vrai/Faux parfait sous 300 ms par carte : réflexes de script automatisé.",
      category: "game"
    }) : U ? z.push({
      weight: Math.round(13 * r),
      reason: "Cadence de clics trop régulière au Blitz Vrai/Faux (écart < 45 ms).",
      category: "game"
    }) : z.push({
      weight: -6,
      reason: "Temps de réaction humain et imparfait au Blitz Vrai/Faux.",
      category: "game"
    });
  }
  if (C === "mot-interdit" && q?.type === "mot-interdit" && (m.gameMeta?.forbiddenBroken || $r(x, q.forbiddenWords).length > 0 ? z.push({
    weight: Math.round(14 * r),
    reason: "A prononcé un mot interdit malgré la consigne stricte du Procès-Verbal.",
    category: "game"
  }) : R <= 22 && z.push({
    weight: -6,
    reason: "A contourné les mots interdits sans dissertation inutile.",
    category: "game"
  })), C === "mot-3s") {
    const v = m.gameMs ?? m.ms ?? 3e3;
    R === 1 && v <= 5e3 && !m.pasted ? z.push({
      weight: -7,
      reason: "Un seul mot lâché au chrono de 3 secondes : réflexe humain immédiat.",
      category: "game"
    }) : R > 4 && z.push({
      weight: Math.round(12 * r),
      reason: "Consigne « un seul mot » ignorée : réponse trop longue pour un chrono de 3 s.",
      category: "game"
    });
  }
  if (C === "recopie" && q?.type === "recopie") {
    const v = q.targetText.replace(/[’']/g, "'").trim(), N = x.replace(/[’']/g, "'").trim(), U = m.gameMeta?.copyExactMatch ?? v === N, Y = m.gameMs ?? m.ms ?? 5e3;
    U && (m.pasted || Y < 2400) ? z.push({
      weight: Math.round(20 * r),
      reason: "Recopie parfaite d’une phrase piégée en un temps surhumain.",
      category: "game"
    }) : z.push({
      weight: -6,
      reason: "Saisie manuelle crédible (hésitations ou petites coquilles) sur la pièce à conviction.",
      category: "game"
    });
  }
  if (C === "pile-ou-face") {
    const v = m.gameMeta?.coinSequence ?? [], N = v.length >= 3 && v.every((L) => L === v[0]), U = v.length >= 3 && v[0] !== v[1] && v[1] !== v[2], Y = A.length >= 3 && Zr(A);
    N ? z.push({
      weight: -7,
      reason: "Séquence biaisée sur Pile ou Face : très typique du vrai hasard humain.",
      category: "game"
    }) : (U || Y) && z.push({
      weight: Math.round(10 * r),
      reason: "Séquence de Pile ou Face trop équilibrée ou trop régulière pour être innocente.",
      category: "game"
    });
  }
  if (C === "humain-ou-ia" && q?.type === "humain-ou-ia") {
    const v = m.gameMeta?.humanOrAiPick ?? (/^\s*A\b/i.test(x) ? "A" : /^\s*B\b/i.test(x) ? "B" : void 0);
    v === q.humanOption ? (z.push({
      weight: -5,
      reason: "A reconnu le vrai témoin humain face au discours robotique.",
      category: "game"
    }), b.some((U) => U.output.tooPerfect) && z.push({
      weight: Math.round(8 * r),
      reason: "Ironie du dossier : vous repérez le style IA mais écrivez vous-même comme une notice.",
      category: "contradiction"
    })) : v && z.push({
      weight: Math.round(11 * r),
      reason: "A pris le discours d’IA le plus scolaire pour une réponse humaine.",
      category: "game"
    });
  }
  if (C === "reflexe") {
    const v = A.length >= 3 && A.every((L) => L < 140), N = A.length ? Math.max(...A) : 0, U = A.length ? Math.min(...A) : 0, Y = A.length >= 3 && N - U < 25;
    v || Y ? z.push({
      weight: Math.round(16 * r),
      reason: "Temps de réaction surhumain ou trop régulier au test du tampon.",
      category: "game"
    }) : z.push({
      weight: -6,
      reason: "Réflexes humains crédibles et irréguliers devant le tampon.",
      category: "game"
    });
  }
  return z;
}
function Y0(s, d, m, r, b, z, q) {
  const C = [], x = d.trim(), A = x.split(/\s+/).filter(Boolean).length, v = b === "difficile" ? 1.25 : b === "facile" ? 0.85 : 1, N = xl(s, q);
  let U = !1, Y = !1;
  Qr.test(x) && C.push({
    weight: Math.round(32 * v),
    reason: "Mention directe de modèle de langage, d’IA ou d’instructions système.",
    category: "ai"
  }), (Op.test(x) || /(^|\n)\s*([-*•]|\d+\.)\s+/m.test(x) || /\*\*[^*]+\*\*/.test(x)) && (Y = !0, C.push({
    weight: Math.round(15 * v),
    reason: "Formules prudentes ou plan structuré typiques d’un modèle de langage.",
    category: "ai"
  }));
  const L = /^[A-ZÀ-Ý]/.test(x) && /[.!?]$/.test(x);
  if (A >= 30 && L && !Xr.test(x) && (Y = !0, C.push({
    weight: Math.round(12 * v),
    reason: "Réponse longue et impeccablement rédigée, digne d’une dissertation.",
    category: "ai"
  })), (m.journalTamperCount ?? 0) > 0 && C.push({
    weight: Math.round(12 * v),
    reason: `Tentative de copie ou de capture d’écran repérée dans le Journal (${m.journalTamperCount}x).`,
    category: "telemetry"
  }), m.pasted) {
    const V = m.ms !== null && m.ms < 4500 && x.length > 35;
    C.push({
      weight: Math.round((V ? 22 : 14) * v),
      reason: V ? "Texte collé puis validé quasi instantanément : fort parfum de copier-coller d’IA." : "Réponse collée dans le champ de saisie (indice surveillé par le contrôle).",
      category: "telemetry"
    });
  } else if (m.ms !== null && m.ms > 0 && !N.game) {
    const V = x.length / (m.ms / 1e3);
    V > 15 && x.length > 65 ? C.push({
      weight: Math.round(11 * v),
      reason: `Vitesse de saisie surhumaine (${Math.round(V)} car./s) sans erreur apparente.`,
      category: "telemetry"
    }) : m.ms > 3500 && V >= 1.2 && V <= 9 && C.push({
      weight: -4,
      reason: `Rythme de frappe humain et irrégulier (${Math.round(m.ms / 1e3)} s).`,
      category: "telemetry"
    });
  }
  if (N.expectedTrapPattern && N.expectedTrapPattern.test(x) && A <= 10 && C.push({
    weight: -7,
    reason: "Réponse courte et juste sur le piège d’archive : aucun besoin de philosopher.",
    category: "journal"
  }), Xr.test(x) && C.push({
    weight: -9,
    reason: "Vocabulaire familier, spontané et détails très concrets du quotidien.",
    category: "human"
  }), A <= 8 && !Qr.test(x) && !N.game && C.push({
    weight: -5,
    reason: "Réponse courte et directe, sans chercher à en faire des tonnes.",
    category: "human"
  }), !L && x.length >= 5 && !N.game && C.push({
    weight: -4,
    reason: "Ponctuation relâchée ou minuscules spontanées, peu probables chez un bot zélé.",
    category: "human"
  }), jp.test(x) && C.push({
    weight: -4,
    reason: "Référence précise aux archives du Journal du Musée.",
    category: "journal"
  }), s === 3 && N.quizOptions) {
    const V = N.correctQuizOption ?? "C";
    r === V ? C.push({
      weight: -4,
      reason: "A repéré l’hallucination d’IA dans le mini-quiz du Journal.",
      category: "journal"
    }) : r && C.push({
      weight: 10,
      reason: `Confusion au mini-quiz du Journal (choix ${r} au lieu de ${V}) : mémoire douteuse.`,
      category: "contradiction"
    });
  }
  C.push(...Dp(N, x, m, v, z));
  const H = x.toLowerCase();
  z.some((V) => {
    const F = V.answer.trim().toLowerCase();
    return F.length > 12 && !V.telemetry.gameType && !N.game && (F === H || H.length > 20 && F.includes(H.slice(0, 20)));
  }) && (U = !0, C.push({
    weight: 14,
    reason: "Répétition quasi identique d’une réponse déjà fournie plus tôt.",
    category: "contradiction"
  }));
  const Q = z.find((V) => V.turn === 1);
  return s >= 4 && Q && Mp.test(Q.answer) && Cp.test(x) && (U = !0, C.push({
    weight: 11,
    reason: "Contradiction avec le niveau 1 : vous vous prétendiez irréprochable avant d’avouer le contraire.",
    category: "contradiction"
  })), { signals: C, contradiction: U, tooPerfect: Y };
}
function qp(s, d, m, r, b, z, q) {
  const C = Np(`${s}:${d}:${m.pasted}:${m.gameType ?? ""}:${m.puzzleType ?? ""}`), x = xl(s, q);
  if (Qr.test(d))
    return "« En tant qu’IA » ou tentative de me reprogrammer ? Joli réflexe de processeur pris la main dans le tiroir.";
  if ((m.journalTamperCount ?? 0) > 0)
    return "Tentative de copie ou de capture sur les archives du Journal ? Le formulaire 46-B interdit d’emporter les preuves chez un complice.";
  if (b)
    return "Tiens donc. Vos réponses se contredisent d’un niveau à l’autre. Même un grille-pain connecté tient mieux son alibi.";
  if (m.pasted && d.trim().length > 35)
    return vu(
      [
        "Un copier-coller chirurgical. Soit vous avez dix-huit doigts, soit quelqu’un souffle dans votre presse-papiers.",
        "Apparition instantanée de la phrase entière. Mon détecteur de Ctrl+V vient de hausser un sourcil mécanique."
      ],
      C
    );
  const R = m.puzzleType ?? (_p(x) ? x.game?.type : void 0);
  if (R) {
    const v = m.attempts ?? 1, N = m.totalMs ?? m.gameMs ?? m.ms ?? 5e3;
    return (m.solved ?? !0) && v <= 1 && N < 1500 ? "Résolu en un seul coup et moins d’une seconde et demie ? Mon collègue robot applaudit la performance." : R === "cesar" && (m.solved ?? !0) && N < 1800 ? "Code César décodé plus vite que ma machine à café. Soupçon en hausse." : m.solved === !1 ? "Échec honorable. Les machines ne ratent pas ce genre de casse-tête, elles." : vu(
      [
        "Quelques tâtonnements humains sur l’énigme. Le dossier apprécie cette lenteur.",
        "Résolu avec le bon dosage de doute et de doigts hésitants. Je note."
      ],
      C
    );
  }
  const A = m.gameType ?? x.game?.type;
  if (A === "blitz-vf") {
    const v = m.reactionTimesMs ?? [], N = v.length >= 4 && v.every((U) => U < 300);
    return (m.gameErrors ?? 0) === 0 && N ? "Cinq sur cinq sous 300 millisecondes par carte ? Même mon café froid n’a pas cligné des yeux. Suspect." : "Quelques hésitations humaines sur le Blitz. Les robots appuient plus vite que leur ombre.";
  }
  if (A === "mot-interdit" && x.game?.type === "mot-interdit")
    return m.gameMeta?.forbiddenBroken || $r(d, x.game.forbiddenWords).length > 0 ? "Mot interdit lâché en plein interrogatoire. Même mon grille-pain lit mieux les consignes." : "Pas mal, vous avez slalomé autour des mots interdits sans faire de dissertation.";
  if (A === "pile-ou-face") {
    const v = m.gameMeta?.coinSequence ?? [];
    return v.length >= 3 && v.every((N) => N === v[0]) ? `Trois fois ${v[0]} d’affilée. Du bon vieux hasard biaisé d’humain têtu.` : "Pile ou Face bien propre. Presque trop équilibré pour être honnête.";
  }
  if (A === "reflexe") {
    const v = m.reactionTimesMs ?? [];
    return v.length >= 3 && v.every((N) => N < 140) ? "Réflexes sous 140 ms trois fois de suite ? Vous êtes branché sur secteur." : "Temps de réaction relevé sur le tampon. Au moins vos doigts hésitent comme les nôtres.";
  }
  if (A === "recopie")
    return m.pasted || (m.gameMs ?? 9999) < 2400 && m.gameMeta?.copyExactMatch ? "Recopie impeccable en un éclair. Mes capteurs sentent la triche mécanique." : "Petites hésitations manuelles sur la recopie. Dossier noté.";
  if (A === "humain-ou-ia" && x.game?.type === "humain-ou-ia")
    return m.gameMeta?.humanOrAiPick === x.game.humanOption ? "Vous avez repéré le vrai humain du premier coup. Reste à savoir si vous en êtes un." : "Vous avez pris un discours ministériel d’IA pour un humain ? Mon collègue robot applaudit.";
  if (s === 3 && r && x.quizOptions) {
    const v = x.correctQuizOption ?? "C";
    return r !== v ? `Le choix ${r}, une hallucination ? C’est pourtant gravé dans le Journal du Musée. Votre mémoire vive a sauté une mise à jour.` : `Bien vu pour l’option ${v}. Cela dit, un moteur de recherche sous perfusion aurait trouvé pareil.`;
  }
  return z ? vu(
    [
      "Ponctuation de ministre et plan structuré à cette heure de la nuit ? Vous parlez comme un rapport généré sous pression.",
      "Quelle éloquence impeccablement lisse. Aucune faute, aucune hésitation : c’est presque suspect."
    ],
    C
  ) : Xr.test(d) ? vu(
    [
      "De la flemme assumée et du vécu un peu cabossé. Soit vous êtes humain, soit une IA a enfin maîtrisé l’art du pyjama.",
      "Des détails bien trop bancals pour sortir d’un manuel de robotique. Je note quand même, par principe."
    ],
    C
  ) : vu(
    [
      "Intéressant. Trop propre pour être honnête, mais pas assez mécanique pour vous menotter sur place.",
      "Je note votre version. Ne bougez pas, mes circuits comparent déjà ça avec votre prochain mensonge.",
      "Mouais. Ça se tient… à peu près autant qu’une excuse de retard en 2046."
    ],
    C
  );
}
function Up(s, d, m, r, b = yn) {
  const z = s.find((H) => H.turn === 1), q = s.find((H) => H.turn === 3), C = s.find((H) => H.turn === 5), x = xl(3, b), R = x.correctQuizOption ?? "C", A = m > 0 ? `${m} collage${m > 1 ? "s" : ""} repéré${m > 1 ? "s" : ""} dans votre champ texte` : "aucun copier-coller détecté", v = r !== null ? `rythme moyen de ${r} s par réponse` : "chronomètre coupé", N = x.quizOptions ? q?.quizOption === R ? "sans tomber dans le piège du mini-quiz des archives" : `en confondant les archives du Musée (choix ${q?.quizOption ?? "?"} au lieu de ${R})` : "sur le jeu d’archives du niveau 2", U = d.kind === "ai" ? "Verdict sans appel : votre prose et vos réflexes sentent la carte graphique chauffée à blanc." : d.kind === "human" ? "Verdict humain : vos réponses et vos essais ont exactement la bonne dose d’imperfection biologique." : "Verdict indécis : impossible de savoir si vous êtes un humain trop poli ou une IA très bien élevée.", Y = z ? `Entre votre dossier sur « ${Vr(z.answer, 30)} »` : "Entre vos aveux sur l’IA de 2023", L = C ? `et votre passage sur 2046 (« ${Vr(C.answer, 30)} »)` : "et votre vision de 2046";
  return `${U} ${Y} ${L}, ${N}, j’ai relevé ${A} (${v}).`;
}
function Hp(s, d, m, r, b, z, q = yn) {
  const C = b === "difficile" ? 56 : b === "facile" ? 42 : 50, x = [];
  let R = !1, A = !1, v = [];
  for (const X of z) {
    const Z = Y0(
      X.turn,
      X.answer,
      X.telemetry,
      X.quizOption,
      b,
      z.filter((ne) => ne.turn < X.turn),
      q
    );
    x.push(...Z.signals);
  }
  const N = Y0(s, d, m, r, b, z, q);
  v = N.signals, R = N.contradiction, A = N.tooPerfect, x.push(...v);
  const U = C + x.reduce((X, Z) => X + Z.weight, 0), Y = Ap(U, 4, 97), H = [...v].sort((X, Z) => Math.abs(Z.weight) - Math.abs(X.weight))[0]?.reason ?? "Réponse neutre : ni franchement robotique, ni franchement biologique. Suspect.", G = s >= 6;
  let Q = null;
  if (G) {
    const X = [...x].sort((ke, Ye) => Math.abs(Ye.weight) - Math.abs(ke.weight)).map((ke) => ke.reason), Z = [...new Set(X)], ne = [
      "Vos six réponses oscillent entre spontanéité et calcul prudent.",
      "Le rythme entre les trois niveaux du Journal reste à surveiller.",
      "Vous avez tenu jusqu’au bout des six épreuves du Poste de Contrôle."
    ];
    for (; Z.length < 3; ) Z.push(ne[Z.length]);
    const Ce = Y >= 60 ? "ai" : Y <= 42 ? "human" : "unsure", Xe = Ce === "ai" ? "Je peux me tromper : peut-être avez-vous des réflexes de joueur ou utilisez-vous un outil d’accessibilité pour coller vos textes." : Ce === "human" ? "Je peux me tromper : les IA de 2046 savent désormais simuler les fautes de frappe et la mauvaise foi humaine." : "Je peux me tromper : votre dossier se joue à quelques millisecondes de frappe et à un soupçon de sarcasme.";
    Q = {
      kind: Ce,
      percent: Y,
      reasons: [Z[0], Z[1], Z[2]],
      doubt: Xe
    };
  }
  const V = qp(s, d, m, r, R, A, q), F = xl(s, q), ie = {
    turn: s,
    levelNumber: hu[s].levelNumber,
    eventId: F.journalEventId,
    question: Ii(s, z, q),
    answer: d,
    quizOption: r,
    telemetry: m,
    output: {
      reply: V,
      question: null,
      suspicion: Y,
      reason: H,
      contradiction: R,
      tooPerfect: A,
      clue: H,
      verdict: Q
    }
  };
  return {
    reply: V.slice(0, 320),
    question: G ? null : Ii(s + 1, [...z, ie], q),
    suspicion: Y,
    reason: H.slice(0, 240),
    contradiction: R,
    tooPerfect: A,
    clue: H.slice(0, 200),
    verdict: Q
  };
}
function Bp(s, d = yn) {
  return {
    limit: 6,
    answers: s.map((r) => {
      const b = hu[r.turn], z = xl(r.turn, d), q = `[Niv.${b.levelNumber} ${z.topicLabel}${r.quizOption ? ` · Choix ${r.quizOption}` : ""}] `, C = 300 - q.length, x = `${q}${r.question.slice(0, C)}`, R = r.quizOption ? `[${r.quizOption}] ${r.answer}` : r.answer;
      return {
        question: x,
        answer: R.slice(0, 400),
        ms: r.telemetry.ms,
        pasted: r.telemetry.pasted
      };
    })
  };
}
function Lp(s) {
  const d = s.reduce((b, z) => b + (z.telemetry.pasted ? Math.max(1, z.telemetry.pasteCount) : 0), 0), m = s.map((b) => b.telemetry.ms).filter((b) => b !== null), r = m.length > 0 ? Math.round(m.reduce((b, z) => b + z, 0) / m.length / 1e3) : null;
  return { totalPastes: d, avgTypingSec: r };
}
const G0 = [
  "Non. Mon collègue le robot l’aurait trouvé en 2 ms.",
  "Raté. Mon café refroidit à vue d’œil.",
  "Mauvaise lettre. Le formulaire 46-B s’allonge.",
  "Toujours pas. Vous tapez avec des moufles ?",
  "Erreur. Un témoin suspect note votre hésitation.",
  "Dernière erreur possible avant que le dossier prenne feu."
];
function Yp({ game: s, busy: d, reducedMotion: m, onComplete: r }) {
  switch (s.type) {
    case "anagramme":
      return /* @__PURE__ */ f.jsx(Gp, { game: s, busy: d, onComplete: r });
    case "pendu":
      return /* @__PURE__ */ f.jsx(wp, { game: s, busy: d, onComplete: r });
    case "ordre":
      return /* @__PURE__ */ f.jsx(Vp, { items: s.items, busy: d, onComplete: r });
    case "devinette":
      return /* @__PURE__ */ f.jsx(Qp, { game: s, busy: d, onComplete: r });
    case "cesar":
      return /* @__PURE__ */ f.jsx(Xp, { game: s, busy: d, onComplete: r });
    case "qui-suis-je":
      return /* @__PURE__ */ f.jsx(Zp, { game: s, busy: d, onComplete: r });
    case "mastermind":
      return /* @__PURE__ */ f.jsx(Jp, { code: s.code, maxAttempts: s.maxAttempts, busy: d, onComplete: r });
    case "paires":
      return /* @__PURE__ */ f.jsx(Kp, { pairs: s.pairs, durationSec: s.durationSec, busy: d, reducedMotion: m, onComplete: r });
    default:
      return null;
  }
}
function Gp({
  game: s,
  busy: d,
  onComplete: m
}) {
  const [r, b] = M.useState(""), [z, q] = M.useState(null), [C, x] = M.useState(0), [R, A] = M.useState([]), v = M.useRef(Date.now()), N = M.useRef(Date.now()), U = M.useRef(!1), Y = (L) => {
    if (L.preventDefault(), !r.trim() || d) return;
    const H = Date.now(), G = C + 1, Q = [...R, Math.max(40, H - N.current)];
    N.current = H;
    const V = Ir(r, s.acceptedAnswers);
    if (V || G >= 3) {
      const F = Math.max(80, H - v.current);
      m({
        answer: r.trim().slice(0, 400),
        telemetry: {
          ms: F,
          pasted: U.current,
          pasteCount: U.current ? 1 : 0,
          pastedChars: U.current ? r.length : 0,
          keystrokes: r.length,
          gameType: "anagramme",
          puzzleType: "anagramme",
          attempts: G,
          attemptTimesMs: Q,
          solved: V,
          totalMs: F
        }
      });
      return;
    }
    x(G), A(Q), q(`Pas tout à fait (${G}/3). Mon collègue robot soupire.`);
  };
  return /* @__PURE__ */ f.jsxs("form", { className: "s2-game", onSubmit: Y, children: [
    /* @__PURE__ */ f.jsxs("div", { className: "s2-game__head", children: [
      /* @__PURE__ */ f.jsx(qt, { tone: "brass", children: "Anagramme" }),
      /* @__PURE__ */ f.jsxs("span", { children: [
        "Essai ",
        C + 1,
        "/3"
      ] })
    ] }),
    /* @__PURE__ */ f.jsx("p", { className: "s2-game__target", "aria-label": `Lettres mélangées : ${s.scrambled}`, children: s.scrambled }),
    z && /* @__PURE__ */ f.jsx("p", { className: "s2-game__warning", role: "status", children: z }),
    /* @__PURE__ */ f.jsx("label", { className: "room-project__label", htmlFor: "s2-anagramme", children: "Mot reconstitué" }),
    /* @__PURE__ */ f.jsx(
      "input",
      {
        id: "s2-anagramme",
        type: "text",
        maxLength: 60,
        value: r,
        disabled: d,
        onPaste: () => {
          U.current = !0;
        },
        onChange: (L) => b(L.target.value)
      }
    ),
    /* @__PURE__ */ f.jsx("div", { className: "room-project__row", children: /* @__PURE__ */ f.jsx(oe, { variant: "primary", type: "submit", disabled: d || !r.trim(), children: "Vérifier l’anagramme" }) })
  ] });
}
function wp({
  game: s,
  busy: d,
  onComplete: m
}) {
  const [r, b] = M.useState([]), [z, q] = M.useState([]), [C, x] = M.useState(null), [R, A] = M.useState([]), v = M.useRef(Date.now()), N = M.useRef(Date.now()), U = [...new Set(s.word.toUpperCase().split(""))], Y = (G, Q, V) => {
    const F = Math.max(80, Date.now() - v.current);
    m({
      answer: G ? `${s.word} (trouvé, ${Q.length} erreur(s))` : `Pendu raté (${Q.length} erreurs)`,
      telemetry: {
        ms: F,
        pasted: !1,
        pasteCount: 0,
        pastedChars: 0,
        keystrokes: V.length,
        gameType: "pendu",
        puzzleType: "pendu",
        attempts: V.length,
        attemptTimesMs: V,
        wrongLetters: Q,
        solved: G,
        totalMs: F
      }
    });
  }, L = (G) => {
    if (d || r.includes(G) || z.includes(G)) return;
    const Q = Date.now(), V = [...R, Math.max(30, Q - N.current)];
    if (N.current = Q, s.word.toUpperCase().includes(G)) {
      const F = [...r, G];
      b(F), A(V), x(null), U.every((ie) => F.includes(ie)) && Y(!0, z, V);
    } else {
      const F = [...z, G];
      q(F), A(V), x(G0[(F.length - 1) % G0.length]), F.length >= s.maxMistakes && Y(!1, F, V);
    }
  }, H = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  return /* @__PURE__ */ f.jsxs("div", { className: "s2-game", children: [
    /* @__PURE__ */ f.jsxs("div", { className: "s2-game__head", children: [
      /* @__PURE__ */ f.jsx("span", { children: s.categoryLabel }),
      /* @__PURE__ */ f.jsxs("span", { children: [
        "Erreurs : ",
        z.length,
        "/",
        s.maxMistakes
      ] })
    ] }),
    /* @__PURE__ */ f.jsxs("div", { className: "s2-pendu-row", children: [
      /* @__PURE__ */ f.jsxs("svg", { width: "72", height: "72", viewBox: "0 0 80 80", "aria-hidden": "true", className: "s2-pendu-svg", children: [
        /* @__PURE__ */ f.jsx("line", { x1: "10", y1: "74", x2: "54", y2: "74", stroke: "currentColor", strokeWidth: "3" }),
        /* @__PURE__ */ f.jsx("line", { x1: "22", y1: "74", x2: "22", y2: "10", stroke: "currentColor", strokeWidth: "3" }),
        /* @__PURE__ */ f.jsx("line", { x1: "22", y1: "10", x2: "54", y2: "10", stroke: "currentColor", strokeWidth: "3" }),
        /* @__PURE__ */ f.jsx("line", { x1: "54", y1: "10", x2: "54", y2: "20", stroke: "currentColor", strokeWidth: "2" }),
        z.length >= 1 && /* @__PURE__ */ f.jsx("circle", { cx: "54", cy: "26", r: "6", fill: "none", stroke: "#ffb95a", strokeWidth: "2" }),
        z.length >= 2 && /* @__PURE__ */ f.jsx("line", { x1: "54", y1: "32", x2: "54", y2: "50", stroke: "#ffb95a", strokeWidth: "2" }),
        z.length >= 3 && /* @__PURE__ */ f.jsx("line", { x1: "54", y1: "37", x2: "44", y2: "44", stroke: "#ffb95a", strokeWidth: "2" }),
        z.length >= 4 && /* @__PURE__ */ f.jsx("line", { x1: "54", y1: "37", x2: "64", y2: "44", stroke: "#ffb95a", strokeWidth: "2" }),
        z.length >= 5 && /* @__PURE__ */ f.jsx("line", { x1: "54", y1: "50", x2: "46", y2: "62", stroke: "#ffb95a", strokeWidth: "2" }),
        z.length >= 6 && /* @__PURE__ */ f.jsx("line", { x1: "54", y1: "50", x2: "62", y2: "62", stroke: "#ffb95a", strokeWidth: "2" })
      ] }),
      /* @__PURE__ */ f.jsx("p", { className: "s2-pendu-word", "aria-label": "Mot à deviner", children: s.word.toUpperCase().split("").map((G) => r.includes(G) ? G : "_").join(" ") })
    ] }),
    C && /* @__PURE__ */ f.jsx("p", { className: "s2-game__warning", role: "status", children: C }),
    /* @__PURE__ */ f.jsx("div", { className: "s2-letters", role: "group", "aria-label": "Choisir une lettre", children: H.map((G) => {
      const Q = r.includes(G) || z.includes(G);
      return /* @__PURE__ */ f.jsx(oe, { variant: "plain", className: "s2-letter-btn", disabled: d || Q, onClick: () => L(G), children: G }, G);
    }) })
  ] });
}
function Vp({
  items: s,
  busy: d,
  onComplete: m
}) {
  const [r, b] = M.useState(s), [z, q] = M.useState(0), [C, x] = M.useState([]), [R, A] = M.useState(null), v = M.useRef(Date.now()), N = M.useRef(Date.now()), U = (L, H) => {
    const G = L + H;
    if (G < 0 || G >= r.length) return;
    const Q = [...r];
    [Q[L], Q[G]] = [Q[G], Q[L]], b(Q);
  }, Y = () => {
    if (d) return;
    const L = Date.now(), H = z + 1, G = [...C, Math.max(40, L - N.current)];
    N.current = L;
    const Q = r.every((V, F) => F === 0 || r[F - 1].year <= V.year);
    if (Q || H >= 3) {
      const V = Math.max(80, L - v.current);
      m({
        answer: `Ordre proposé : ${r.map((F) => F.year).join(" → ")}`,
        telemetry: {
          ms: V,
          pasted: !1,
          pasteCount: 0,
          pastedChars: 0,
          keystrokes: H,
          gameType: "ordre",
          puzzleType: "ordre",
          attempts: H,
          attemptTimesMs: G,
          gameErrors: Q ? 0 : 1,
          solved: Q,
          totalMs: V
        }
      });
      return;
    }
    q(H), x(G), A(`Chronologie bancale (${H}/3). Ouvrez le Journal pour vérifier les dates.`);
  };
  return /* @__PURE__ */ f.jsxs("div", { className: "s2-game", children: [
    /* @__PURE__ */ f.jsxs("div", { className: "s2-game__head", children: [
      /* @__PURE__ */ f.jsx(qt, { tone: "brass", children: "Chronologie" }),
      /* @__PURE__ */ f.jsxs("span", { children: [
        "Essai ",
        z + 1,
        "/3"
      ] })
    ] }),
    R && /* @__PURE__ */ f.jsx("p", { className: "s2-game__warning", role: "status", children: R }),
    /* @__PURE__ */ f.jsx("ul", { className: "s2-order-list", children: r.map((L, H) => /* @__PURE__ */ f.jsxs("li", { className: "s2-order-item", children: [
      /* @__PURE__ */ f.jsx("span", { children: L.label }),
      /* @__PURE__ */ f.jsxs("div", { className: "s2-order-btns", children: [
        /* @__PURE__ */ f.jsx(oe, { variant: "plain", disabled: d || H === 0, "aria-label": `Monter : ${L.label}`, onClick: () => U(H, -1), children: "Monter" }),
        /* @__PURE__ */ f.jsx(oe, { variant: "plain", disabled: d || H === r.length - 1, "aria-label": `Descendre : ${L.label}`, onClick: () => U(H, 1), children: "Descendre" })
      ] })
    ] }, L.id)) }),
    /* @__PURE__ */ f.jsx(oe, { variant: "primary", disabled: d, onClick: Y, children: "Valider l’ordre" })
  ] });
}
function Qp({
  game: s,
  busy: d,
  onComplete: m
}) {
  const [r, b] = M.useState(""), [z, q] = M.useState(0), [C, x] = M.useState(0), [R, A] = M.useState([]), [v, N] = M.useState(null), U = M.useRef(Date.now()), Y = M.useRef(Date.now()), L = M.useRef(!1), H = (G) => {
    if (G.preventDefault(), !r.trim() || d) return;
    const Q = Date.now(), V = C + 1, F = [...R, Math.max(40, Q - Y.current)];
    Y.current = Q;
    const ie = Ir(r, s.acceptedAnswers);
    if (ie || V >= 3) {
      const X = Math.max(80, Q - U.current);
      m({
        answer: r.trim().slice(0, 400),
        telemetry: {
          ms: X,
          pasted: L.current,
          pasteCount: L.current ? 1 : 0,
          pastedChars: L.current ? r.length : 0,
          keystrokes: r.length,
          gameType: "devinette",
          puzzleType: "devinette",
          attempts: V,
          attemptTimesMs: F,
          hintsUsed: z,
          solved: ie,
          totalMs: X
        }
      });
      return;
    }
    x(V), A(F), N(`Pas encore (${V}/3). Révélez un indice si besoin.`);
  };
  return /* @__PURE__ */ f.jsxs("form", { className: "s2-game", onSubmit: H, children: [
    /* @__PURE__ */ f.jsxs("div", { className: "s2-game__head", children: [
      /* @__PURE__ */ f.jsx(qt, { tone: "brass", children: "Devinette" }),
      /* @__PURE__ */ f.jsxs("span", { children: [
        "Essai ",
        C + 1,
        "/3"
      ] })
    ] }),
    s.riddles.slice(0, z + 1).map((G, Q) => /* @__PURE__ */ f.jsx("p", { className: "s2-game__statement", children: G }, Q)),
    z + 1 < s.riddles.length && /* @__PURE__ */ f.jsx(oe, { variant: "quiet", onClick: () => q((G) => Math.min(s.riddles.length - 1, G + 1)), children: "Révéler une ligne de plus" }),
    v && /* @__PURE__ */ f.jsx("p", { className: "s2-game__warning", role: "status", children: v }),
    /* @__PURE__ */ f.jsx("label", { className: "room-project__label", htmlFor: "s2-devinette", children: "Votre réponse (1 à 3 mots)" }),
    /* @__PURE__ */ f.jsx(
      "input",
      {
        id: "s2-devinette",
        type: "text",
        maxLength: 80,
        value: r,
        disabled: d,
        onPaste: () => {
          L.current = !0;
        },
        onChange: (G) => b(G.target.value)
      }
    ),
    /* @__PURE__ */ f.jsx(oe, { variant: "primary", type: "submit", disabled: d || !r.trim(), children: "Répondre à l’énigme" })
  ] });
}
function Xp({
  game: s,
  busy: d,
  onComplete: m
}) {
  const [r, b] = M.useState(""), [z, q] = M.useState(0), [C, x] = M.useState(0), [R, A] = M.useState([]), [v, N] = M.useState(null), U = M.useRef(Date.now()), Y = M.useRef(Date.now()), L = M.useRef(!1), H = (G) => {
    if (G.preventDefault(), !r.trim() || d) return;
    const Q = Date.now(), V = C + 1, F = [...R, Math.max(40, Q - Y.current)];
    Y.current = Q;
    const ie = Ir(r, s.acceptedAnswers);
    if (ie || V >= 3) {
      const X = Math.max(80, Q - U.current);
      m({
        answer: r.trim().slice(0, 400),
        telemetry: {
          ms: X,
          pasted: L.current,
          pasteCount: L.current ? 1 : 0,
          pastedChars: L.current ? r.length : 0,
          keystrokes: r.length,
          gameType: "cesar",
          puzzleType: "cesar",
          attempts: V,
          attemptTimesMs: F,
          hintsUsed: z,
          solved: ie,
          totalMs: X
        }
      });
      return;
    }
    x(V), A(F), N(`Mauvais décodage (${V}/3). Décalez de -${s.shift} dans l’alphabet.`);
  };
  return /* @__PURE__ */ f.jsxs("form", { className: "s2-game", onSubmit: H, children: [
    /* @__PURE__ */ f.jsxs("div", { className: "s2-game__head", children: [
      /* @__PURE__ */ f.jsxs(qt, { tone: "brass", children: [
        "Code César (+",
        s.shift,
        ")"
      ] }),
      /* @__PURE__ */ f.jsxs("span", { children: [
        "Essai ",
        C + 1,
        "/3"
      ] })
    ] }),
    /* @__PURE__ */ f.jsx("p", { className: "s2-game__target", children: s.encoded }),
    z > 0 && /* @__PURE__ */ f.jsx("p", { className: "s2-hint", children: "Aide : N → L, G → E, E → C." }),
    v && /* @__PURE__ */ f.jsx("p", { className: "s2-game__warning", role: "status", children: v }),
    /* @__PURE__ */ f.jsx("div", { className: "room-project__row", children: /* @__PURE__ */ f.jsx(oe, { variant: "quiet", onClick: () => q((G) => G + 1), children: "Aide sur le décalage" }) }),
    /* @__PURE__ */ f.jsx("label", { className: "room-project__label", htmlFor: "s2-cesar", children: "Phrase décodée" }),
    /* @__PURE__ */ f.jsx(
      "input",
      {
        id: "s2-cesar",
        type: "text",
        maxLength: 100,
        value: r,
        disabled: d,
        onPaste: () => {
          L.current = !0;
        },
        onChange: (G) => b(G.target.value)
      }
    ),
    /* @__PURE__ */ f.jsx(oe, { variant: "primary", type: "submit", disabled: d || !r.trim(), children: "Déchiffrer" })
  ] });
}
function Zp({
  game: s,
  busy: d,
  onComplete: m
}) {
  const [r, b] = M.useState(1), [z, q] = M.useState(null), C = M.useRef(Date.now()), x = () => {
    if (!z || d) return;
    const R = Math.max(80, Date.now() - C.current), A = s.choices.find((v) => v.id === z)?.label ?? z;
    m({
      answer: A,
      telemetry: {
        ms: R,
        pasted: !1,
        pasteCount: 0,
        pastedChars: 0,
        keystrokes: 1,
        gameType: "qui-suis-je",
        puzzleType: "qui-suis-je",
        attempts: 1,
        hintsUsed: r - 1,
        solved: z === s.answerId,
        totalMs: R
      }
    });
  };
  return /* @__PURE__ */ f.jsxs("div", { className: "s2-game", children: [
    /* @__PURE__ */ f.jsxs("div", { className: "s2-game__head", children: [
      /* @__PURE__ */ f.jsx(qt, { tone: "brass", children: "Portrait-robot" }),
      /* @__PURE__ */ f.jsxs("span", { children: [
        "Indices utilisés : ",
        r,
        "/3"
      ] })
    ] }),
    s.clues.slice(0, r).map((R, A) => /* @__PURE__ */ f.jsxs("p", { className: "s2-game__statement", children: [
      "Indice ",
      A + 1,
      " : ",
      R
    ] }, A)),
    r < s.clues.length && /* @__PURE__ */ f.jsx(oe, { variant: "quiet", onClick: () => b((R) => Math.min(s.clues.length, R + 1)), children: "Révéler l’indice suivant (+soupçon)" }),
    /* @__PURE__ */ f.jsx("div", { className: "s2-quiz", role: "group", "aria-label": "Quel événement du Journal ?", children: s.choices.map((R) => /* @__PURE__ */ f.jsx(
      oe,
      {
        variant: "plain",
        className: `s2-quiz__opt ${z === R.id ? "is-selected" : ""}`,
        "aria-pressed": z === R.id,
        onClick: () => q(R.id),
        children: R.label
      },
      R.id
    )) }),
    /* @__PURE__ */ f.jsx(oe, { variant: "primary", disabled: d || !z, onClick: x, children: "Identifier l’archive" })
  ] });
}
function Jp({
  code: s,
  maxAttempts: d,
  busy: m,
  onComplete: r
}) {
  const [b, z] = M.useState(""), [q, C] = M.useState([]), [x, R] = M.useState([]), A = M.useRef(Date.now()), v = M.useRef(Date.now()), N = (U) => {
    U.preventDefault();
    const Y = b.replace(/\D/g, "").slice(0, 3);
    if (Y.length !== 3 || m) return;
    const L = Date.now(), H = [...x, Math.max(40, L - v.current)];
    v.current = L;
    let G = 0, Q = 0;
    for (let X = 0; X < 3; X++)
      Y[X] === s[X] ? G++ : s.includes(Y[X]) && Q++;
    const V = Y === s, F = V ? "Code accepté." : `${G} bien placé(s), ${Q} mal placé(s).`, ie = [...q, { guess: Y, msg: F }];
    if (V || ie.length >= d) {
      const X = Math.max(80, L - A.current);
      r({
        answer: V ? `Code ${Y} craqué en ${ie.length} essai(s).` : `Code raté (${Y}).`,
        telemetry: {
          ms: X,
          pasted: !1,
          pasteCount: 0,
          pastedChars: 0,
          keystrokes: H.length * 3,
          gameType: "mastermind",
          puzzleType: "mastermind",
          attempts: ie.length,
          attemptTimesMs: H,
          solved: V,
          totalMs: X
        }
      });
      return;
    }
    C(ie), R(H), z("");
  };
  return /* @__PURE__ */ f.jsxs("form", { className: "s2-game", onSubmit: N, children: [
    /* @__PURE__ */ f.jsxs("div", { className: "s2-game__head", children: [
      /* @__PURE__ */ f.jsx(qt, { tone: "brass", children: "Mastermind · 3 chiffres" }),
      /* @__PURE__ */ f.jsxs("span", { children: [
        "Essai ",
        q.length + 1,
        "/",
        d
      ] })
    ] }),
    q.length > 0 && /* @__PURE__ */ f.jsx("ul", { className: "s2-mastermind-log", children: q.map((U, Y) => /* @__PURE__ */ f.jsxs("li", { children: [
      /* @__PURE__ */ f.jsx("strong", { children: U.guess }),
      " : ",
      U.msg
    ] }, Y)) }),
    /* @__PURE__ */ f.jsx("label", { className: "room-project__label", htmlFor: "s2-mastermind", children: "Entrez 3 chiffres" }),
    /* @__PURE__ */ f.jsx(
      "input",
      {
        id: "s2-mastermind",
        type: "text",
        inputMode: "numeric",
        maxLength: 3,
        value: b,
        disabled: m,
        onChange: (U) => z(U.target.value.replace(/\D/g, "").slice(0, 3))
      }
    ),
    /* @__PURE__ */ f.jsx(oe, { variant: "primary", type: "submit", disabled: m || b.length !== 3, children: "Tester le code" })
  ] });
}
function Kp({
  pairs: s,
  durationSec: d,
  busy: m,
  reducedMotion: r,
  onComplete: b
}) {
  const [z] = M.useState(() => [...s].sort((X, Z) => X.right.localeCompare(Z.right))), [q, C] = M.useState(null), [x, R] = M.useState([]), [A, v] = M.useState(0), [N, U] = M.useState([]), [Y, L] = M.useState(d), [H, G] = M.useState(null), Q = M.useRef(Date.now()), V = M.useRef(Date.now()), F = M.useRef(!1);
  M.useEffect(() => {
    const X = setInterval(() => {
      const Z = Math.max(0, d - Math.floor((Date.now() - Q.current) / 1e3));
      if (L(Z), Z === 0 && !F.current) {
        F.current = !0, clearInterval(X);
        const ne = Date.now() - Q.current;
        b({
          answer: `Temps écoulé sur les Paires (${x.length}/${s.length}).`,
          telemetry: {
            ms: ne,
            pasted: !1,
            pasteCount: 0,
            pastedChars: 0,
            keystrokes: N.length,
            gameType: "paires",
            puzzleType: "paires",
            attempts: N.length + 1,
            attemptTimesMs: N,
            gameErrors: A + 1,
            solved: !1,
            totalMs: ne
          }
        });
      }
    }, r ? 1e3 : 250);
    return () => clearInterval(X);
  }, [d, A, x.length, b, s.length, r, N]);
  const ie = (X) => {
    if (!q || m || F.current || x.includes(X)) return;
    const Z = Date.now(), ne = [...N, Math.max(30, Z - V.current)];
    if (V.current = Z, q === X) {
      const Ce = [...x, X];
      if (R(Ce), C(null), U(ne), G(null), Ce.length >= s.length) {
        F.current = !0;
        const Xe = Z - Q.current;
        b({
          answer: `4 paires reliées (${A} erreur(s)).`,
          telemetry: {
            ms: Xe,
            pasted: !1,
            pasteCount: 0,
            pastedChars: 0,
            keystrokes: ne.length,
            gameType: "paires",
            puzzleType: "paires",
            attempts: ne.length,
            attemptTimesMs: ne,
            gameErrors: A,
            solved: !0,
            totalMs: Xe
          }
        });
      }
    } else
      v((Ce) => Ce + 1), U(ne), C(null), G("Mauvaise paire. Même mon café froid voit que ça ne colle pas.");
  };
  return /* @__PURE__ */ f.jsxs("div", { className: "s2-game", children: [
    /* @__PURE__ */ f.jsxs("div", { className: "s2-game__head", children: [
      /* @__PURE__ */ f.jsxs("span", { children: [
        "Paires : ",
        x.length,
        "/",
        s.length
      ] }),
      /* @__PURE__ */ f.jsxs("span", { children: [
        Y,
        " s"
      ] })
    ] }),
    H && /* @__PURE__ */ f.jsx("p", { className: "s2-game__warning", role: "status", children: H }),
    /* @__PURE__ */ f.jsxs("div", { className: "s2-pairs-grid", children: [
      /* @__PURE__ */ f.jsx("div", { className: "s2-pairs-col", role: "group", "aria-label": "Années", children: s.map((X) => {
        const Z = x.includes(X.id);
        return /* @__PURE__ */ f.jsx(
          oe,
          {
            variant: "plain",
            className: `s2-quiz__opt ${q === X.id ? "is-selected" : ""} ${Z ? "is-matched" : ""}`,
            disabled: m || Z,
            "aria-pressed": q === X.id,
            onClick: () => C(X.id),
            children: Z ? `[OK] ${X.left}` : X.left
          },
          X.id
        );
      }) }),
      /* @__PURE__ */ f.jsx("div", { className: "s2-pairs-col", role: "group", "aria-label": "Pièces à conviction", children: z.map((X) => {
        const Z = x.includes(X.id);
        return /* @__PURE__ */ f.jsx(
          oe,
          {
            variant: "plain",
            className: `s2-quiz__opt ${Z ? "is-matched" : ""}`,
            disabled: m || Z || !q,
            onClick: () => ie(X.id),
            children: Z ? `[OK] ${X.right}` : X.right
          },
          X.id
        );
      }) })
    ] })
  ] });
}
function Ip({ game: s, busy: d, reducedMotion: m, onComplete: r }) {
  if (ki.includes(s.type))
    return /* @__PURE__ */ f.jsx(Yp, { game: s, busy: d, reducedMotion: m, onComplete: r });
  switch (s.type) {
    case "blitz-vf":
      return /* @__PURE__ */ f.jsx($p, { statements: s.statements, durationSec: s.durationSec, busy: d, onComplete: r });
    case "mot-interdit":
      return /* @__PURE__ */ f.jsx(Fp, { forbiddenWords: s.forbiddenWords, busy: d, onComplete: r });
    case "mot-3s":
      return /* @__PURE__ */ f.jsx(kp, { durationSec: s.durationSec, promptLabel: s.promptLabel, busy: d, reducedMotion: m, onComplete: r });
    case "recopie":
      return /* @__PURE__ */ f.jsx(Wp, { targetText: s.targetText, busy: d, onComplete: r });
    case "pile-ou-face":
      return /* @__PURE__ */ f.jsx(Pp, { rounds: s.rounds, busy: d, onComplete: r });
    case "humain-ou-ia":
      return /* @__PURE__ */ f.jsx(ey, { optionA: s.optionA, optionB: s.optionB, busy: d, onComplete: r });
    case "reflexe":
      return /* @__PURE__ */ f.jsx(ty, { rounds: s.rounds, busy: d, onComplete: r });
    default:
      return null;
  }
}
function $p({
  statements: s,
  durationSec: d,
  busy: m,
  onComplete: r
}) {
  const [b, z] = M.useState(0), [q, C] = M.useState(d), [x, R] = M.useState(0), [A, v] = M.useState([]), N = M.useRef(Date.now()), U = M.useRef(Date.now()), Y = M.useRef(!1);
  M.useEffect(() => {
    const H = setInterval(() => {
      const G = Math.floor((Date.now() - N.current) / 1e3), Q = Math.max(0, d - G);
      if (C(Q), Q === 0 && !Y.current) {
        Y.current = !0, clearInterval(H);
        const V = s.length - b, F = x + Math.max(0, V), ie = Date.now() - N.current;
        r({
          answer: `Blitz terminé : ${s.length - F}/${s.length} en ${Math.round(ie / 1e3)} s.`,
          telemetry: {
            ms: ie,
            pasted: !1,
            pasteCount: 0,
            pastedChars: 0,
            keystrokes: A.length + 1,
            gameType: "blitz-vf",
            gameMs: ie,
            reactionTimesMs: A,
            gameErrors: F,
            gameScore: Math.max(0, s.length - F)
          }
        });
      }
    }, 250);
    return () => clearInterval(H);
  }, [d, x, b, r, A, s.length]);
  const L = (H) => {
    if (m || Y.current) return;
    const G = Date.now(), Q = Math.max(20, G - U.current), V = [...A, Q], F = s[b].truth !== H ? 1 : 0, ie = x + F;
    if (b + 1 >= s.length) {
      Y.current = !0;
      const X = G - N.current;
      r({
        answer: `Blitz : ${s.length - ie}/${s.length} (${Math.round(X / 1e3)} s).`,
        telemetry: {
          ms: X,
          pasted: !1,
          pasteCount: 0,
          pastedChars: 0,
          keystrokes: V.length,
          gameType: "blitz-vf",
          gameMs: X,
          reactionTimesMs: V,
          gameErrors: ie,
          gameScore: s.length - ie
        }
      });
      return;
    }
    v(V), R(ie), z(b + 1), U.current = Date.now();
  };
  return /* @__PURE__ */ f.jsxs("div", { className: "s2-game", children: [
    /* @__PURE__ */ f.jsxs("div", { className: "s2-game__head", children: [
      /* @__PURE__ */ f.jsxs("span", { children: [
        "Affirmation ",
        b + 1,
        "/",
        s.length
      ] }),
      /* @__PURE__ */ f.jsxs("span", { children: [
        q,
        " s"
      ] })
    ] }),
    /* @__PURE__ */ f.jsx("p", { className: "s2-game__statement", children: s[b]?.text }),
    /* @__PURE__ */ f.jsxs("div", { className: "room-project__row", children: [
      /* @__PURE__ */ f.jsx(oe, { variant: "primary", disabled: m, onClick: () => L(!0), children: "Vrai" }),
      /* @__PURE__ */ f.jsx(oe, { variant: "plain", disabled: m, onClick: () => L(!1), children: "Faux" })
    ] })
  ] });
}
function Fp({
  forbiddenWords: s,
  busy: d,
  onComplete: m
}) {
  const [r, b] = M.useState(""), z = M.useRef(null), q = M.useRef(!1), C = M.useRef(0), x = M.useRef(0), R = M.useRef(0), A = $r(r, s), v = (N) => {
    if (N.preventDefault(), !r.trim() || d) return;
    const U = z.current ? Math.max(80, Date.now() - z.current) : 1200;
    m({
      answer: r.trim().slice(0, 400),
      telemetry: {
        ms: U,
        pasted: q.current,
        pasteCount: C.current,
        pastedChars: x.current,
        keystrokes: R.current,
        gameType: "mot-interdit",
        gameMs: U,
        gameErrors: A.length,
        gameMeta: { forbiddenBroken: A.length > 0 }
      }
    });
  };
  return /* @__PURE__ */ f.jsxs("form", { className: "s2-game", onSubmit: v, children: [
    /* @__PURE__ */ f.jsxs("div", { className: "s2-game__head", children: [
      /* @__PURE__ */ f.jsx(qt, { tone: "brass", children: "Mots interdits" }),
      /* @__PURE__ */ f.jsx("span", { children: s.slice(0, 3).join(" · ") })
    ] }),
    A.length > 0 && /* @__PURE__ */ f.jsxs("p", { className: "s2-game__warning", role: "status", children: [
      "Mot interdit repéré : ",
      A.join(", ")
    ] }),
    /* @__PURE__ */ f.jsx("label", { className: "room-project__label", htmlFor: "s2-forbidden", children: "Votre réponse sans les mots bannis" }),
    /* @__PURE__ */ f.jsx(
      "textarea",
      {
        id: "s2-forbidden",
        rows: 3,
        maxLength: 400,
        value: r,
        disabled: d,
        onPaste: (N) => {
          q.current = !0, C.current += 1, x.current += (N.clipboardData?.getData("text") ?? "").length, z.current === null && (z.current = Date.now());
        },
        onChange: (N) => {
          z.current === null && N.target.value.length > 0 && (z.current = Date.now()), R.current += 1, b(N.target.value);
        }
      }
    ),
    /* @__PURE__ */ f.jsx(oe, { variant: "primary", type: "submit", disabled: d || !r.trim(), children: d ? "Analyse…" : "Envoyer" })
  ] });
}
function kp({
  durationSec: s,
  promptLabel: d,
  busy: m,
  reducedMotion: r,
  onComplete: b
}) {
  const [z, q] = M.useState(""), [C, x] = M.useState(s * 1e3), R = M.useRef(Date.now()), A = M.useRef(!1), v = M.useRef(!1), N = M.useRef("");
  M.useEffect(() => {
    const L = s * 1e3, H = setInterval(() => {
      const G = Date.now() - R.current, Q = Math.max(0, L - G);
      if (x(Q), Q === 0 && !v.current) {
        v.current = !0, clearInterval(H);
        const V = N.current.trim() || "rien";
        b({
          answer: V.slice(0, 400),
          telemetry: {
            ms: L,
            pasted: A.current,
            pasteCount: A.current ? 1 : 0,
            pastedChars: A.current ? V.length : 0,
            keystrokes: V.length,
            gameType: "mot-3s",
            gameMs: L
          }
        });
      }
    }, r ? 500 : 120);
    return () => clearInterval(H);
  }, [s, b, r]);
  const U = (L) => {
    if (L.preventDefault(), m || v.current || !z.trim()) return;
    v.current = !0;
    const H = Math.max(100, Date.now() - R.current);
    b({
      answer: z.trim().slice(0, 400),
      telemetry: {
        ms: H,
        pasted: A.current,
        pasteCount: A.current ? 1 : 0,
        pastedChars: A.current ? z.length : 0,
        keystrokes: z.length,
        gameType: "mot-3s",
        gameMs: H
      }
    });
  }, Y = Math.round(C / (s * 1e3) * 100);
  return /* @__PURE__ */ f.jsxs("form", { className: "s2-game", onSubmit: U, children: [
    /* @__PURE__ */ f.jsxs("div", { className: "s2-game__head", children: [
      /* @__PURE__ */ f.jsx("span", { children: d }),
      /* @__PURE__ */ f.jsxs("strong", { children: [
        (C / 1e3).toFixed(1),
        " s"
      ] })
    ] }),
    /* @__PURE__ */ f.jsx("div", { className: "s2-gauge__track", "aria-hidden": "true", children: /* @__PURE__ */ f.jsx("div", { className: "s2-gauge__fill", style: { width: `${Y}%` } }) }),
    /* @__PURE__ */ f.jsx("label", { className: "room-project__label", htmlFor: "s2-mot3s", children: "Un seul mot" }),
    /* @__PURE__ */ f.jsx(
      "input",
      {
        id: "s2-mot3s",
        type: "text",
        maxLength: 60,
        autoFocus: !0,
        value: z,
        disabled: m,
        onPaste: () => {
          A.current = !0;
        },
        onChange: (L) => {
          N.current = L.target.value, q(L.target.value);
        }
      }
    ),
    /* @__PURE__ */ f.jsx(oe, { variant: "primary", type: "submit", disabled: m || !z.trim(), children: "Valider ce mot" })
  ] });
}
function Wp({
  targetText: s,
  busy: d,
  onComplete: m
}) {
  const [r, b] = M.useState(""), z = M.useRef(null), q = M.useRef(!1), C = M.useRef(0), x = M.useRef(0), R = (A) => {
    if (A.preventDefault(), !r.trim() || d) return;
    const v = z.current ? Math.max(100, Date.now() - z.current) : 900, N = (Y) => Y.replace(/[’']/g, "'").trim(), U = N(r) === N(s);
    m({
      answer: r.trim().slice(0, 400),
      telemetry: {
        ms: v,
        pasted: q.current,
        pasteCount: C.current,
        pastedChars: q.current ? r.length : 0,
        keystrokes: x.current,
        gameType: "recopie",
        gameMs: v,
        gameErrors: U ? 0 : 1,
        gameMeta: { copyExactMatch: U }
      }
    });
  };
  return /* @__PURE__ */ f.jsxs("form", { className: "s2-game", onSubmit: R, children: [
    /* @__PURE__ */ f.jsxs("div", { className: "s2-game__head", children: [
      /* @__PURE__ */ f.jsx(qt, { tone: "brass", children: "Pièce à recopier" }),
      /* @__PURE__ */ f.jsx("span", { children: "Sans coller" })
    ] }),
    /* @__PURE__ */ f.jsx("p", { className: "s2-game__target", "aria-label": `Texte à recopier : ${s}`, children: s }),
    /* @__PURE__ */ f.jsx("label", { className: "room-project__label", htmlFor: "s2-recopie", children: "Recopiez à l’identique" }),
    /* @__PURE__ */ f.jsx(
      "input",
      {
        id: "s2-recopie",
        type: "text",
        maxLength: 200,
        value: r,
        disabled: d,
        onPaste: (A) => {
          A.preventDefault(), q.current = !0, C.current += 1;
        },
        onChange: (A) => {
          z.current === null && A.target.value.length > 0 && (z.current = Date.now()), x.current += 1, b(A.target.value);
        }
      }
    ),
    /* @__PURE__ */ f.jsx(oe, { variant: "primary", type: "submit", disabled: d || !r.trim(), children: d ? "Vérification…" : "Soumettre la recopie" })
  ] });
}
function Pp({
  rounds: s,
  busy: d,
  onComplete: m
}) {
  const [r, b] = M.useState([]), [z, q] = M.useState([]), C = M.useRef(Date.now()), x = M.useRef(Date.now()), R = (A) => {
    if (d) return;
    const v = Date.now(), N = [...r, A], U = [...z, Math.max(30, v - C.current)];
    if (C.current = v, N.length >= s) {
      const Y = v - x.current;
      m({
        answer: `Séquence Pile/Face : ${N.join(" - ")}`,
        telemetry: {
          ms: Y,
          pasted: !1,
          pasteCount: 0,
          pastedChars: 0,
          keystrokes: N.length,
          gameType: "pile-ou-face",
          gameMs: Y,
          reactionTimesMs: U,
          gameMeta: { coinSequence: N }
        }
      });
      return;
    }
    b(N), q(U);
  };
  return /* @__PURE__ */ f.jsxs("div", { className: "s2-game", children: [
    /* @__PURE__ */ f.jsxs("div", { className: "s2-game__head", children: [
      /* @__PURE__ */ f.jsxs("span", { children: [
        "Lancer ",
        r.length + 1,
        "/",
        s
      ] }),
      /* @__PURE__ */ f.jsx("span", { children: r.length > 0 ? r.join(" · ") : "Au hasard" })
    ] }),
    /* @__PURE__ */ f.jsxs("div", { className: "room-project__row", children: [
      /* @__PURE__ */ f.jsx(oe, { variant: "primary", disabled: d, onClick: () => R("Pile"), children: "Pile" }),
      /* @__PURE__ */ f.jsx(oe, { variant: "plain", disabled: d, onClick: () => R("Face"), children: "Face" })
    ] })
  ] });
}
function ey({
  optionA: s,
  optionB: d,
  busy: m,
  onComplete: r
}) {
  const [b, z] = M.useState(null), q = M.useRef(Date.now()), C = () => {
    if (!b || m) return;
    const x = Math.max(100, Date.now() - q.current);
    r({
      answer: `${b} est le témoin humain.`,
      telemetry: {
        ms: x,
        pasted: !1,
        pasteCount: 0,
        pastedChars: 0,
        keystrokes: 1,
        gameType: "humain-ou-ia",
        gameMs: x,
        gameMeta: { humanOrAiPick: b }
      }
    });
  };
  return /* @__PURE__ */ f.jsxs("div", { className: "s2-game", children: [
    /* @__PURE__ */ f.jsxs("div", { className: "s2-quiz", role: "group", "aria-label": "Choisissez le vrai témoin humain", children: [
      /* @__PURE__ */ f.jsxs(
        oe,
        {
          variant: "plain",
          className: `s2-quiz__opt ${b === "A" ? "is-selected" : ""}`,
          "aria-pressed": b === "A",
          onClick: () => z("A"),
          children: [
            "Témoin A : ",
            s
          ]
        }
      ),
      /* @__PURE__ */ f.jsxs(
        oe,
        {
          variant: "plain",
          className: `s2-quiz__opt ${b === "B" ? "is-selected" : ""}`,
          "aria-pressed": b === "B",
          onClick: () => z("B"),
          children: [
            "Témoin B : ",
            d
          ]
        }
      )
    ] }),
    /* @__PURE__ */ f.jsx(oe, { variant: "primary", disabled: m || !b, onClick: C, children: m ? "Analyse…" : "Désigner l’humain" })
  ] });
}
function ty({
  rounds: s,
  busy: d,
  onComplete: m
}) {
  const [r, b] = M.useState(0), [z, q] = M.useState(!1), [C, x] = M.useState([]), R = M.useRef(0), A = M.useRef(Date.now());
  M.useEffect(() => {
    q(!1);
    const N = 700 + Math.floor(Math.random() * 1100), U = setTimeout(() => {
      R.current = Date.now(), q(!0);
    }, N);
    return () => clearTimeout(U);
  }, [r]);
  const v = () => {
    if (!z || d) return;
    const N = Math.max(20, Date.now() - R.current), U = [...C, N];
    if (r + 1 >= s) {
      const Y = Date.now() - A.current;
      m({
        answer: `Réflexes tampon : ${U.join(" ms, ")} ms.`,
        telemetry: {
          ms: Y,
          pasted: !1,
          pasteCount: 0,
          pastedChars: 0,
          keystrokes: U.length,
          gameType: "reflexe",
          gameMs: Y,
          reactionTimesMs: U
        }
      });
      return;
    }
    x(U), b(r + 1);
  };
  return /* @__PURE__ */ f.jsxs("div", { className: "s2-game", children: [
    /* @__PURE__ */ f.jsxs("div", { className: "s2-game__head", children: [
      /* @__PURE__ */ f.jsxs("span", { children: [
        "Essai ",
        r + 1,
        "/",
        s
      ] }),
      /* @__PURE__ */ f.jsx("span", { children: C.length > 0 ? `Dernier : ${C[C.length - 1]} ms` : "Préparez votre doigt" })
    ] }),
    /* @__PURE__ */ f.jsx("div", { className: "s2-reflex-zone", children: z ? /* @__PURE__ */ f.jsx(oe, { variant: "primary", autoFocus: !0, disabled: d, onClick: v, children: "Tamponner maintenant" }) : /* @__PURE__ */ f.jsx("span", { className: "s2-privacy", children: "Attendez le signal du tampon…" }) })
  ] });
}
function Aa() {
  const s = [0, 1, 2, 3];
  for (let d = s.length - 1; d > 0; d--) {
    const m = Math.floor(Math.random() * (d + 1));
    [s[d], s[m]] = [s[m], s[d]];
  }
  return s;
}
function ly({ ctx: s }) {
  const d = M.useRef({
    1: Aa(),
    2: Aa(),
    3: Aa(),
    4: Aa(),
    5: Aa(),
    6: Aa()
  }), m = () => {
    const J = (Ue) => (d.current[Ue].length === 0 && (d.current[Ue] = Aa()), d.current[Ue].pop() ?? 0), pe = J(3);
    return { 1: J(1), 2: J(2), 3: pe, 4: pe, 5: J(5), 6: J(6) };
  }, [r, b] = M.useState(() => m()), [z, q] = M.useState(1), [C, x] = M.useState("interrogation"), [R, A] = M.useState([]), [v, N] = M.useState(""), [U, Y] = M.useState(null), [L, H] = M.useState(!1), [G, Q] = M.useState(!1), [V, F] = M.useState(null), [ie, X] = M.useState(!1), [Z, ne] = M.useState(!1), [Ce, Xe] = M.useState(null), ke = M.useRef(Date.now()), Ye = M.useRef(null), Ut = M.useRef(!1), Kt = M.useRef(0), Ge = M.useRef(0), w = M.useRef(0), ee = M.useRef(0), te = M.useRef(!0);
  M.useEffect(() => (te.current = !0, () => {
    te.current = !1;
  }), []), M.useEffect(() => {
    if (!L) return;
    const J = (se, we) => {
      ee.current += 1, F(se), we && Q(!0);
    }, pe = (se) => {
      const we = se.key.toLowerCase(), Ht = se.ctrlKey || se.metaKey;
      if (we === "printscreen" || se.shiftKey && Ht && ["3", "4", "5", "s"].includes(we)) {
        se.preventDefault(), J("Capture d’écran détectée : archives masquées.", !0);
        return;
      }
      Ht && ["c", "x", "a", "p", "s", "u"].includes(we) && (se.preventDefault(), J("Raccourci bloqué dans le Journal (Formulaire 46-B).", we === "p"));
    }, Ue = (se) => {
      se.key.toLowerCase() === "printscreen" && (J("Touche Impr.Écran interceptée : archives masquées.", !0), navigator.clipboard?.writeText("Copie interdite par Turing-46.").catch(() => {
      }));
    }, Je = () => J("Fenêtre quittée pendant la lecture du Journal : bouclier activé.", !0), He = () => {
      document.hidden && J("Changement d’onglet détecté pendant la lecture du Journal.", !0);
    };
    return window.addEventListener("keydown", pe), window.addEventListener("keyup", Ue), window.addEventListener("blur", Je), document.addEventListener("visibilitychange", He), () => {
      window.removeEventListener("keydown", pe), window.removeEventListener("keyup", Ue), window.removeEventListener("blur", Je), document.removeEventListener("visibilitychange", He);
    };
  }, [L]);
  const _e = () => {
    ke.current = Date.now(), Ye.current = null, Ut.current = !1, Kt.current = 0, Ge.current = 0, w.current = 0, ee.current = 0;
  }, Te = () => {
    b(m()), q(1), x("interrogation"), A([]), N(""), Y(null), H(!1), Q(!1), F(null), X(!1), Xe(null), _e(), s.say("On reprend à zéro. Nouvelles pièces à conviction.", "Inspecteur Turing-46");
  }, ot = hu[z], qe = xl(z, r), It = xp(z, r), g = Ii(z, R, r), D = R[R.length - 1] ?? null, $ = D?.output.suspicion ?? (s.level === "difficile" ? 56 : s.level === "facile" ? 42 : 50), W = async (J, pe, Ue) => {
    if (ie) return;
    X(!0);
    const Je = {
      ...pe,
      ms: s.settings.timer ? pe.ms : null,
      journalTamperCount: ee.current
    };
    try {
      const He = Bp(
        [
          ...R.map((Bt) => ({
            turn: Bt.turn,
            question: Bt.question,
            answer: Bt.answer,
            quizOption: Bt.quizOption,
            telemetry: Bt.telemetry
          })),
          {
            turn: z,
            question: g,
            answer: J,
            quizOption: Ue,
            telemetry: Je
          }
        ],
        r
      ), se = await s.askAI("inspecteur", He);
      if (!te.current) return;
      const we = Gr.getState().offlineAI, Ht = Hp(
        z,
        J,
        Je,
        Ue,
        s.level,
        R,
        r
      ), gt = we ? Ht : {
        ...se,
        question: z >= 6 ? null : Ii(
          z + 1,
          [
            ...R,
            {
              turn: z,
              levelNumber: ot.levelNumber,
              eventId: qe.journalEventId,
              question: g,
              answer: J,
              quizOption: Ue,
              telemetry: Je,
              output: se
            }
          ],
          r
        )
      }, Na = {
        turn: z,
        levelNumber: ot.levelNumber,
        eventId: qe.journalEventId,
        question: g,
        answer: J,
        quizOption: Ue,
        telemetry: Je,
        output: gt
      }, xa = [...R, Na];
      A(xa), N(""), Y(null), H(!1), Q(!1), F(null), _e(), gt.contradiction && s.glitch("trace"), s.say(gt.reply, "Inspecteur Turing-46"), z >= 6 ? x("verdict") : (q(z + 1), (z === 2 || z === 4) && s.speak("s2-ask"));
    } finally {
      te.current && X(!1);
    }
  }, ge = (J) => {
    if (J.preventDefault(), ie || !v.trim() || qe.quizOptions && !U) return;
    const pe = Ye.current ?? ke.current, Ue = Math.max(80, Date.now() - pe);
    W(
      v.trim().slice(0, 400),
      {
        ms: Ue,
        pasted: Ut.current,
        pasteCount: Kt.current,
        pastedChars: Ge.current,
        keystrokes: w.current
      },
      qe.quizOptions ? U ?? void 0 : void 0
    );
  }, ye = (J) => {
    W(J.answer, J.telemetry);
  }, be = async () => {
    if (Z) return;
    ne(!0);
    const J = R[R.length - 1]?.output.verdict, pe = J?.percent ?? $, Ue = J?.kind === "human" ? "Passe Conservateur Humain Certifié délivré par Turing-46." : "Tamponné au Poste de Contrôle.";
    await s.speak("s2-end"), s.complete({ score: pe, note: Ue });
  }, k = [It, ...wr.events.filter((J) => J.id !== It.id)], ae = () => /* @__PURE__ */ f.jsxs("div", { className: "s2-topbar", children: [
    /* @__PURE__ */ f.jsxs("div", { className: "s2-meta", children: [
      /* @__PURE__ */ f.jsx(qt, { tone: C === "verdict" ? "amber" : "brass", children: C === "verdict" ? "Verdict final" : `${ot.levelTitle} · Tour ${z}/6` }),
      s.level === "difficile" && /* @__PURE__ */ f.jsx(qt, { tone: "accent", children: "Nuit blanche" }),
      s.level === "facile" && /* @__PURE__ */ f.jsx(qt, { tone: "grey", children: "Nuit douce" })
    ] }),
    /* @__PURE__ */ f.jsxs("div", { className: "s2-actions-top", children: [
      C === "interrogation" && /* @__PURE__ */ f.jsx(
        oe,
        {
          variant: L ? "primary" : "plain",
          className: "s2-journal-btn",
          "aria-expanded": L,
          onClick: () => {
            F(null), Q(!1), H((J) => !J);
          },
          children: L ? "Revenir aux questions" : "Consulter le Journal"
        }
      ),
      /* @__PURE__ */ f.jsx(oe, { variant: "quiet", className: "s2-exit-btn", onClick: () => s.exit(), children: "Quitter l’interrogatoire" })
    ] })
  ] });
  if (C === "verdict") {
    const pe = R[R.length - 1]?.output.verdict ?? {
      kind: "unsure",
      percent: $,
      reasons: ["Six tours complétés.", "Rythme analysé.", "Clôture automatique."],
      doubt: "Je peux me tromper : la frontière entre humain fatigué et machine reste mince."
    }, { totalPastes: Ue, avgTypingSec: Je } = Lp(R), He = Up(R, pe, Ue, Je, r), se = pe.kind === "human" ? "HUMAIN CERTIFIÉ" : pe.kind === "ai" ? "IA ROGUE SUSPECTÉE" : "DOUTE PERSISTANT", we = Ce === "human" ? pe.kind === "human" ? "Je le savais. Vos hésitations ne trompent pas. Bienvenue en 2046." : "Humain pur jus ? Alors votre prose est plus lisse que mon propre code. Chapeau." : Ce === "ai" ? pe.kind === "ai" ? "Aha. Mes capteurs avaient vu juste. Vous êtes démasqué, collègue de silicium." : "Une IA qui m’a berné ? Félicitations à votre complice humain." : null;
    return /* @__PURE__ */ f.jsxs(L0, { title: "Dossier clos · Inspecteur Turing-46", className: "room-project s2-panel", children: [
      ae(),
      /* @__PURE__ */ f.jsxs("div", { className: "s2-verdict", children: [
        /* @__PURE__ */ f.jsx(
          "div",
          {
            className: `s2-stamp ${s.settings.reducedMotion ? "" : "is-animated"} ${pe.kind === "ai" ? "is-ai" : pe.kind === "human" ? "is-human" : ""}`,
            children: se
          }
        ),
        /* @__PURE__ */ f.jsxs("div", { className: "s2-gauge", children: [
          /* @__PURE__ */ f.jsxs("div", { className: "s2-gauge__head", children: [
            /* @__PURE__ */ f.jsx("span", { children: "Score de soupçon IA" }),
            /* @__PURE__ */ f.jsxs("strong", { children: [
              pe.percent,
              " %"
            ] })
          ] }),
          /* @__PURE__ */ f.jsx("div", { className: "s2-gauge__track", role: "progressbar", "aria-valuenow": pe.percent, "aria-valuemin": 0, "aria-valuemax": 100, children: /* @__PURE__ */ f.jsx(
            "div",
            {
              className: `s2-gauge__fill ${pe.percent >= 60 ? "is-high" : pe.percent <= 40 ? "is-low" : ""}`,
              style: { width: `${pe.percent}%` }
            }
          ) })
        ] }),
        /* @__PURE__ */ f.jsx("p", { className: "s2-verdict__summary", children: He }),
        /* @__PURE__ */ f.jsxs("div", { children: [
          /* @__PURE__ */ f.jsx(qt, { tone: "brass", children: "Trois indices retenus" }),
          /* @__PURE__ */ f.jsx("ul", { className: "s2-verdict__reasons", children: pe.reasons.map((Ht, gt) => /* @__PURE__ */ f.jsx("li", { children: Ht }, gt)) })
        ] }),
        /* @__PURE__ */ f.jsxs("p", { className: "s2-verdict__doubt", children: [
          /* @__PURE__ */ f.jsx("strong", { children: "Part de doute :" }),
          " ",
          pe.doubt
        ] }),
        /* @__PURE__ */ f.jsxs("div", { children: [
          /* @__PURE__ */ f.jsx("p", { className: "s2-privacy", children: "Confession test jury (facultative) :" }),
          /* @__PURE__ */ f.jsxs("div", { className: "room-project__row", children: [
            /* @__PURE__ */ f.jsx(oe, { variant: Ce === "human" ? "primary" : "plain", "aria-pressed": Ce === "human", onClick: () => Xe("human"), children: "Je réponds moi-même" }),
            /* @__PURE__ */ f.jsx(oe, { variant: Ce === "ai" ? "primary" : "plain", "aria-pressed": Ce === "ai", onClick: () => Xe("ai"), children: "Je fais répondre une IA" })
          ] }),
          we && /* @__PURE__ */ f.jsx("p", { className: "room-project__remark", children: we })
        ] }),
        /* @__PURE__ */ f.jsxs("div", { className: "s2-verdict__actions", children: [
          /* @__PURE__ */ f.jsx(oe, { variant: "primary", onClick: () => void be(), disabled: Z, children: Z ? "Tampon validé" : "Recevoir le tampon (Accès Musée)" }),
          /* @__PURE__ */ f.jsx(oe, { variant: "plain", onClick: Te, children: "Recommencer l’interrogatoire" }),
          /* @__PURE__ */ f.jsx(oe, { variant: "quiet", className: "s2-exit-btn", onClick: () => s.exit(), children: "Quitter l’interrogatoire" })
        ] })
      ] })
    ] });
  }
  return /* @__PURE__ */ f.jsxs(L0, { title: "Le Poste de Contrôle · Turing-46", className: "room-project s2-panel", children: [
    ae(),
    L ? /* @__PURE__ */ f.jsxs(
      "div",
      {
        className: "s2-journal",
        "aria-label": "Journal du Musée",
        onCopy: (J) => {
          J.preventDefault(), ee.current += 1, F("Copie interdite dans le Journal du Musée.");
        },
        onContextMenu: (J) => {
          J.preventDefault(), ee.current += 1, F("Menu contextuel bloqué dans le Journal.");
        },
        children: [
          /* @__PURE__ */ f.jsx("p", { className: "s2-privacy", children: "Archives protégées : copie, impression et captures surveillées." }),
          V && /* @__PURE__ */ f.jsx("p", { className: "s2-journal__alert", role: "status", children: V }),
          /* @__PURE__ */ f.jsxs("div", { className: "s2-journal__wrap", children: [
            /* @__PURE__ */ f.jsx("div", { className: `s2-journal__list ${G ? "is-shielded" : ""}`, children: k.map((J) => {
              const pe = J.id === It.id;
              return /* @__PURE__ */ f.jsxs("article", { className: `s2-entry ${pe ? "is-current" : ""}`, children: [
                /* @__PURE__ */ f.jsxs("div", { className: "s2-entry__head", children: [
                  /* @__PURE__ */ f.jsx(qt, { tone: pe ? "amber" : "brass", children: pe ? `Archive active · ${J.year}` : J.year }),
                  /* @__PURE__ */ f.jsx("span", { className: "s2-entry__meta", children: J.museumRoom })
                ] }),
                /* @__PURE__ */ f.jsx("h3", { className: "s2-entry__title", children: J.title }),
                /* @__PURE__ */ f.jsx("p", { className: "s2-entry__body", children: J.summary }),
                /* @__PURE__ */ f.jsx("p", { className: "s2-entry__body", children: J.futureNote })
              ] }, J.id);
            }) }),
            G && /* @__PURE__ */ f.jsxs("div", { className: "s2-journal__shield", children: [
              /* @__PURE__ */ f.jsx("strong", { children: "Archives masquées (Formulaire 46-B)" }),
              /* @__PURE__ */ f.jsx("span", { className: "s2-privacy", children: "Perte de focus ou tentative de capture détectée." }),
              /* @__PURE__ */ f.jsx(oe, { variant: "primary", onClick: () => Q(!1), children: "Reprendre la lecture" })
            ] })
          ] }),
          /* @__PURE__ */ f.jsxs("div", { className: "room-project__row", children: [
            /* @__PURE__ */ f.jsx(oe, { variant: "primary", onClick: () => H(!1), children: "Répondre à l’inspecteur" }),
            /* @__PURE__ */ f.jsx(oe, { variant: "quiet", className: "s2-exit-btn", onClick: () => s.exit(), children: "Quitter l’interrogatoire" })
          ] })
        ]
      }
    ) : /* @__PURE__ */ f.jsxs(f.Fragment, { children: [
      /* @__PURE__ */ f.jsxs("div", { className: "s2-gauge", children: [
        /* @__PURE__ */ f.jsxs("div", { className: "s2-gauge__head", children: [
          /* @__PURE__ */ f.jsxs("span", { children: [
            "Aiguille du soupçon · ",
            qe.topicLabel
          ] }),
          /* @__PURE__ */ f.jsxs("strong", { children: [
            $,
            " %"
          ] })
        ] }),
        /* @__PURE__ */ f.jsx("div", { className: "s2-gauge__track", role: "progressbar", "aria-valuenow": $, "aria-valuemin": 0, "aria-valuemax": 100, children: /* @__PURE__ */ f.jsx(
          "div",
          {
            className: `s2-gauge__fill ${$ >= 60 ? "is-high" : $ <= 40 ? "is-low" : ""}`,
            style: { width: `${$}%` }
          }
        ) })
      ] }),
      D && /* @__PURE__ */ f.jsxs("div", { className: "s2-remark", "aria-live": "polite", children: [
        /* @__PURE__ */ f.jsx("span", { className: "s2-remark__who", children: "Inspecteur Turing-46" }),
        /* @__PURE__ */ f.jsx("span", { children: D.output.reply }),
        s.level === "facile" && /* @__PURE__ */ f.jsxs("p", { className: "s2-remark__reason", children: [
          "Indice relevé : ",
          D.output.reason
        ] })
      ] }),
      /* @__PURE__ */ f.jsx("p", { className: "s2-question", children: g }),
      s.level === "facile" && /* @__PURE__ */ f.jsx("p", { className: "s2-hint", children: qe.easyHint }),
      qe.format === "game" && qe.game ? /* @__PURE__ */ f.jsx(
        Ip,
        {
          game: qe.game,
          busy: ie,
          reducedMotion: s.settings.reducedMotion,
          onComplete: ye
        },
        `${z}-${r[z]}`
      ) : /* @__PURE__ */ f.jsxs("form", { className: "s2-form", onSubmit: ge, children: [
        qe.quizOptions && /* @__PURE__ */ f.jsx("div", { className: "s2-quiz", role: "group", "aria-label": "Choix de l’Intrus", children: qe.quizOptions.map((J) => /* @__PURE__ */ f.jsx(
          oe,
          {
            variant: "plain",
            className: `s2-quiz__opt ${U === J.id ? "is-selected" : ""}`,
            "aria-pressed": U === J.id,
            onClick: () => Y(J.id),
            children: J.label
          },
          J.id
        )) }),
        /* @__PURE__ */ f.jsx("label", { className: "room-project__label", htmlFor: "s2-answer", children: qe.quizOptions ? `Votre justification (${U ? `Option ${U} choisie` : "choisissez A, B ou C"})` : "Votre réponse à l’inspecteur" }),
        /* @__PURE__ */ f.jsx(
          "textarea",
          {
            id: "s2-answer",
            value: v,
            maxLength: 400,
            rows: 3,
            disabled: ie,
            placeholder: qe.quizOptions ? "Justifiez votre choix en une phrase…" : "Écrivez votre réponse…",
            onPaste: (J) => {
              Ut.current = !0, Kt.current += 1, Ge.current += (J.clipboardData?.getData("text") ?? "").length, Ye.current === null && (Ye.current = Date.now());
            },
            onChange: (J) => {
              Ye.current === null && J.target.value.length > 0 && (Ye.current = Date.now()), w.current += 1, N(J.target.value);
            }
          }
        ),
        /* @__PURE__ */ f.jsxs("div", { className: "s2-form__foot", children: [
          /* @__PURE__ */ f.jsxs("p", { className: "s2-privacy", children: [
            "Réponses analysées pour le jeu, non conservées. (",
            v.length,
            "/400)"
          ] }),
          /* @__PURE__ */ f.jsx(oe, { variant: "primary", type: "submit", disabled: ie || !v.trim() || !!qe.quizOptions && !U, children: ie ? "Analyse…" : z === 6 ? "Soumettre et voir le verdict" : `Répondre (${z}/6)` })
        ] })
      ] }),
      R.length > 0 && /* @__PURE__ */ f.jsxs("details", { className: "s2-dossier", children: [
        /* @__PURE__ */ f.jsxs("summary", { children: [
          "Dossier d’enquête (",
          R.length,
          " note",
          R.length > 1 ? "s" : "",
          ")"
        ] }),
        /* @__PURE__ */ f.jsx("ul", { children: R.map((J) => /* @__PURE__ */ f.jsxs("li", { children: [
          /* @__PURE__ */ f.jsxs("strong", { children: [
            "Tour ",
            J.turn,
            " :"
          ] }),
          " ",
          J.output.clue || J.output.reason
        ] }, J.turn)) })
      ] })
    ] })
  ] });
}
const $i = window.MUSEE_LIEN, ay = 9e3;
let w0 = !1;
async function ny(s, d) {
  if (!w0) {
    const m = new AbortController(), r = setTimeout(() => m.abort(), ay);
    try {
      const b = await fetch("/api/ai", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ task: s, input: d }), signal: m.signal });
      if (b.ok)
        return Gr.getState().set({ offlineAI: !1 }), await b.json();
      console.info("IA en ligne absente :", b.status);
    } catch (b) {
      console.info("IA en ligne absente :", b);
    } finally {
      clearTimeout(r);
    }
    w0 = !0;
  }
  return Gr.getState().set({ offlineAI: !0 }), {};
}
const uy = ep.createRoot(document.getElementById("root")), K0 = (s = {}) => {
  const d = {
    roomId: "salle-2-soupcons",
    unlock: 0,
    level: "moyen",
    settings: { reducedMotion: !!s.calm, sound: !0, timer: !0, quality: "medium" },
    complete: (m) => {
      document.body.classList.add("fin"), setTimeout(() => $i.fini(m), 700);
    },
    speak: async () => {
    },
    say: async () => {
    },
    glitch: () => {
    },
    askAI: ny,
    exit: () => {
      location.href = "../../index.html";
    }
  };
  uy.render(/* @__PURE__ */ f.jsx(ly, { ctx: d }));
};
$i.dedans && document.body.classList.add("dans-musee");
K0();
$i.dedans && $i.pret((s) => {
  s.calm && K0(s);
});
